// Frame-by-frame finger-snap classifier.
//
// A finger snap is a short, sharp, broadband ("clicky") transient: it jumps
// well above the ambient noise floor almost instantly and carries a lot of
// high-frequency energy. This module has no idea about microphones or
// AudioContext — it just takes analyser frames and says whether *this*
// frame looks like the onset of a snap. All the getUserMedia/AudioContext
// wiring lives in the useSnapDetection hook.
//
// IMPORTANT: loudness is measured as PEAK amplitude within the analysis
// window, not RMS (root-mean-square) across it. RMS averages energy over
// the whole ~23ms buffer (at fftSize=1024 / 44.1kHz), and a snap's actual
// transient burst is only a few milliseconds — averaged together with the
// quieter samples on either side of it in the same buffer, RMS can end up
// well below any reasonable threshold even for a snap that's clearly
// audible. Peak amplitude (the loudest single sample in the window) is the
// standard metric for detecting short percussive transients and isn't
// diluted this way.
//
// This is a heuristic, not a machine-learned classifier — it won't be
// perfect. Sibilant speech sounds ("s", "t", "ch") share some of the same
// broadband/short-transient character as a snap and can occasionally slip
// through. The goal is "reasonably resistant to normal speech and
// background noise", not 100% accuracy.

export const SENSITIVITY_LEVELS = ['low', 'medium', 'high']

export const DEFAULT_SENSITIVITY = 'medium'

// thresholdMultiplier: how many times louder than the adaptive noise floor
//   a frame's peak must be to be considered "loud" (lower = easier to trigger).
// minPeak: absolute floor (0..1, peak sample amplitude) below which we
//   never trigger, regardless of the noise floor — guards against
//   triggering on near-silence.
// minHighFreqRatio: minimum fraction of spectral energy that must sit above
//   ~2kHz for a loud transient to count as "sharp/broadband" rather than a
//   dull thud, low voice, or rumble.
const SENSITIVITY_PRESETS = {
  low: { thresholdMultiplier: 3.5, minPeak: 0.16, minHighFreqRatio: 0.38 },
  medium: { thresholdMultiplier: 2.4, minPeak: 0.09, minHighFreqRatio: 0.3 },
  high: { thresholdMultiplier: 1.7, minPeak: 0.055, minHighFreqRatio: 0.22 },
}

const HIGH_FREQUENCY_HZ = 2000
// Noise floor tracks ambient level slowly, and only while the signal is
// calm — this stops a snap from dragging its own baseline upward.
const NOISE_FLOOR_EMA_ALPHA = 0.03
const NOISE_FLOOR_CALM_MULTIPLIER = 1.5
const INITIAL_NOISE_FLOOR = 0.01

function computePeakAmplitude(timeDomainData) {
  let peak = 0
  for (let i = 0; i < timeDomainData.length; i += 1) {
    const abs = Math.abs(timeDomainData[i])
    if (abs > peak) peak = abs
  }
  return peak
}

function computeHighFrequencyRatio(frequencyData, sampleRate, fftSize) {
  const binWidth = sampleRate / fftSize
  const highStartBin = Math.max(1, Math.ceil(HIGH_FREQUENCY_HZ / binWidth))

  let totalEnergy = 0
  let highEnergy = 0

  for (let i = 0; i < frequencyData.length; i += 1) {
    // frequencyData is 0-255 (byte). Square it to weight louder bins more.
    const magnitude = frequencyData[i]
    const energy = magnitude * magnitude
    totalEnergy += energy
    if (i >= highStartBin) {
      highEnergy += energy
    }
  }

  if (totalEnergy <= 0) return 0
  return highEnergy / totalEnergy
}

export class SnapDetector {
  constructor({ sensitivity = DEFAULT_SENSITIVITY } = {}) {
    this.setSensitivity(sensitivity)
    this.reset()
    // Diagnostics only — last frame's numbers, for the dev overlay. Never
    // read by the detection logic itself.
    this.lastPeak = 0
    this.lastThreshold = 0
  }

  setSensitivity(level) {
    this.sensitivity = SENSITIVITY_PRESETS[level] ? level : DEFAULT_SENSITIVITY
    this.preset = SENSITIVITY_PRESETS[this.sensitivity]
  }

  // Clears adaptive state. Call this when (re)starting listening so a
  // previous session's noise floor doesn't linger.
  reset() {
    this.noiseFloor = INITIAL_NOISE_FLOOR
    this.wasAboveThreshold = false
  }

  /**
   * Analyze one analyser frame.
   * @param {Float32Array} timeDomainData - from analyser.getFloatTimeDomainData
   * @param {Uint8Array} frequencyData - from analyser.getByteFrequencyData
   * @param {number} sampleRate - audioContext.sampleRate
   * @param {number} fftSize - analyser.fftSize
   * @returns {boolean} true if this frame is the onset of a snap-like transient
   */
  analyze(timeDomainData, frequencyData, sampleRate, fftSize) {
    const peak = computePeakAmplitude(timeDomainData)
    const { thresholdMultiplier, minPeak, minHighFreqRatio } = this.preset
    const threshold = Math.max(minPeak, this.noiseFloor * thresholdMultiplier)

    const isLoud = peak >= threshold

    // Only let calm frames influence the ambient noise floor.
    if (peak < this.noiseFloor * NOISE_FLOOR_CALM_MULTIPLIER) {
      this.noiseFloor =
        this.noiseFloor * (1 - NOISE_FLOOR_EMA_ALPHA) +
        peak * NOISE_FLOOR_EMA_ALPHA
    }

    let isSnapOnset = false

    if (isLoud && !this.wasAboveThreshold) {
      // Rising edge — only check spectral shape right at the onset, once
      // per loud event, so a single snap can't retrigger while it decays.
      const highFreqRatio = computeHighFrequencyRatio(
        frequencyData,
        sampleRate,
        fftSize,
      )
      isSnapOnset = highFreqRatio >= minHighFreqRatio
    }

    this.wasAboveThreshold = isLoud
    this.lastPeak = peak
    this.lastThreshold = threshold

    return isSnapOnset
  }

  // Snapshot of the most recent frame's numbers, for the dev diagnostic
  // overlay. Purely introspective — never used by analyze() itself.
  getDiagnostics() {
    return {
      level: this.lastPeak,
      threshold: this.lastThreshold,
      noiseFloor: this.noiseFloor,
    }
  }
}
