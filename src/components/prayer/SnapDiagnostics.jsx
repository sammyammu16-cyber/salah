function formatMs(ms) {
  if (ms === null || ms === undefined) return 'never'
  if (ms < 1000) return `${Math.round(ms)}ms ago`
  return `${(ms / 1000).toFixed(1)}s ago`
}

function detectorLabel({ isSupported, microphonePermission, isListening, isPaused }) {
  if (!isSupported) return 'UNSUPPORTED'
  if (microphonePermission === 'denied') return 'PERMISSION DENIED'
  if (!isListening) return 'OFF'
  if (isPaused) return 'PAUSED'
  return 'LISTENING'
}

/**
 * DEV ONLY. Renders a small live readout of mic/detector state so you can
 * tell exactly where the snap → nextStep() chain is breaking:
 *   - "Audio level" pinned at 0.00 the whole time snapping → mic/AudioContext
 *     problem (permission, wrong device, or a still-suspended AudioContext).
 *   - Level moves but never crosses "Threshold" → detector is too strict for
 *     your mic/room; try Settings → Snap Sensitivity → High.
 *   - Level crosses the threshold but "Last snap" never updates → open the
 *     console, snap detection logs `[SalahFlow] SNAP DETECTED` when it fires.
 */
export default function SnapDiagnostics({
  isSupported,
  microphonePermission,
  isListening,
  isPaused,
  diagnostics,
}) {
  const { level, threshold, lastSnapAgoMs } = diagnostics
  // Scale the meter so a typical snap peak (well above threshold) still
  // fits on screen instead of instantly pegging at 100%.
  const meterMax = Math.max(threshold * 2.5, 0.2)
  const levelPercent = Math.min(100, (level / meterMax) * 100)
  const thresholdPercent = Math.min(100, (threshold / meterMax) * 100)

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 z-50 w-64 rounded-md border border-amber-400/40 bg-black/85 p-3 font-mono text-[10px] leading-relaxed text-amber-300 shadow-lg">
      <p className="mb-1 text-amber-400">DEV — snap diagnostics</p>
      <p>
        Microphone:{' '}
        <span className="text-white">
          {isListening ? 'ACTIVE' : 'INACTIVE'}
        </span>
      </p>
      <p>
        Audio level: <span className="text-white">{level.toFixed(3)}</span>
      </p>
      <p>
        Threshold: <span className="text-white">{threshold.toFixed(3)}</span>
      </p>
      <div className="relative my-1.5 h-2 w-full overflow-hidden rounded-sm bg-white/10">
        <div
          className="h-full bg-amber-400"
          style={{ width: `${levelPercent}%` }}
        />
        <div
          className="absolute top-0 h-full w-px bg-red-400"
          style={{ left: `${thresholdPercent}%` }}
        />
      </div>
      <p>
        Detector:{' '}
        <span className="text-white">
          {detectorLabel({
            isSupported,
            microphonePermission,
            isListening,
            isPaused,
          })}
        </span>
      </p>
      <p>
        Last snap: <span className="text-white">{formatMs(lastSnapAgoMs)}</span>
      </p>
    </div>
  )
}
