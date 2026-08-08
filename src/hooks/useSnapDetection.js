import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DEFAULT_SENSITIVITY, SnapDetector } from '../utils/snapDetector.js'

const DEFAULT_COOLDOWN_MS = 500 // min gap between actual triggered actions (fireSnap calls)
const RAW_ONSET_DEBOUNCE_MS = 150 // min gap between raw onset detections — guards against one snap's decay re-triggering the acoustic edge check
const DOUBLE_SNAP_WINDOW_MS = 700 // max gap between snap #1 and #2 in "double" mode
const SNAP_FLASH_MS = 900 // how long snapDetected stays true, for the UI
const FFT_SIZE = 1024
const DIAGNOSTICS_POLL_MS = 120 // dev-overlay refresh rate — deliberately throttled well below the 60fps analysis loop so the debug readout doesn't itself cause extra render load

const DEFAULT_SNAP_MODE = 'single'

// Vite exposes this; true for `npm run dev`, false for a production build.
// Diagnostics (console logs + the dev overlay's data) only run in dev.
const IS_DEV =
  typeof import.meta !== 'undefined' && Boolean(import.meta.env?.DEV)

function detectSupport() {
  if (typeof window === 'undefined') return false
  const hasGetUserMedia = Boolean(
    window.navigator?.mediaDevices?.getUserMedia,
  )
  const hasAudioContext = Boolean(
    window.AudioContext || window.webkitAudioContext,
  )
  return hasGetUserMedia && hasAudioContext
}

/**
 * Local, on-device finger-snap detector. No audio is ever recorded, stored,
 * or sent anywhere — it's read frame-by-frame from an AnalyserNode and
 * discarded immediately.
 *
 * @param {{
 *   onSnap?: () => void,
 *   cooldownMs?: number,
 *   sensitivity?: 'low'|'medium'|'high',
 *   snapMode?: 'single'|'double',
 *   isPaused?: boolean,
 * }} options
 */
export function useSnapDetection({
  onSnap,
  cooldownMs = DEFAULT_COOLDOWN_MS,
  sensitivity: sensitivityProp = DEFAULT_SENSITIVITY,
  snapMode: snapModeProp = DEFAULT_SNAP_MODE,
  isPaused: isPausedProp = false,
} = {}) {
  const isSupported = useMemo(detectSupport, [])

  const [isListening, setIsListening] = useState(false)
  // 'idle' | 'granted' | 'denied' | 'unsupported'
  const [microphonePermission, setMicrophonePermission] = useState(
    isSupported ? 'idle' : 'unsupported',
  )
  const [snapDetected, setSnapDetected] = useState(false)
  const [sensitivity, setSensitivityState] = useState(sensitivityProp)
  const [snapMode, setSnapModeState] = useState(snapModeProp)
  // Dev-only diagnostics snapshot, throttled — see DIAGNOSTICS_POLL_MS.
  const [diagnostics, setDiagnostics] = useState({
    level: 0,
    threshold: 0,
    lastSnapAgoMs: null,
  })

  // Keep the latest onSnap without re-running the analysis loop every render.
  const onSnapRef = useRef(onSnap)
  useEffect(() => {
    onSnapRef.current = onSnap
  }, [onSnap])

  const detectorRef = useRef(null)
  if (!detectorRef.current) {
    detectorRef.current = new SnapDetector({ sensitivity: sensitivityProp })
  }

  const audioContextRef = useRef(null)
  const streamRef = useRef(null)
  const analyserRef = useRef(null)
  const sourceRef = useRef(null)
  const rafIdRef = useRef(null)
  const lastRawOnsetAtRef = useRef(0)
  const lastFiredAtRef = useRef(0)
  const lastFiredAtWallClockRef = useRef(null)
  const pendingFirstSnapAtRef = useRef(null)
  const flashTimeoutRef = useRef(null)
  const diagnosticsIntervalRef = useRef(null)
  const timeDomainBufferRef = useRef(null)
  const frequencyBufferRef = useRef(null)
  const snapModeRef = useRef(snapModeProp)
  const isPausedRef = useRef(isPausedProp)

  const setSensitivity = useCallback((level) => {
    setSensitivityState(level)
    detectorRef.current.setSensitivity(level)
  }, [])

  const setSnapMode = useCallback((mode) => {
    setSnapModeState(mode)
    snapModeRef.current = mode
    // Switching modes mid-listen shouldn't combine a stray pending snap
    // from the old mode with a fresh one in the new mode.
    pendingFirstSnapAtRef.current = null
  }, [])

  // Let a parent's `sensitivity`/`snapMode` props (e.g. read from
  // SettingsContext) drive this hook reactively, in case they change while
  // already listening — without this, only the value present at the first
  // startListening() call would ever take effect.
  useEffect(() => {
    if (sensitivityProp && sensitivityProp !== sensitivity) {
      setSensitivity(sensitivityProp)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sensitivityProp])

  useEffect(() => {
    if (snapModeProp && snapModeProp !== snapMode) {
      setSnapMode(snapModeProp)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapModeProp])

  const teardownAudio = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current)
      rafIdRef.current = null
    }

    if (diagnosticsIntervalRef.current !== null) {
      clearInterval(diagnosticsIntervalRef.current)
      diagnosticsIntervalRef.current = null
    }

    if (sourceRef.current) {
      try {
        sourceRef.current.disconnect()
      } catch {
        // already disconnected — nothing to do
      }
      sourceRef.current = null
    }

    analyserRef.current = null

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }

    if (audioContextRef.current) {
      const context = audioContextRef.current
      audioContextRef.current = null
      if (context.state !== 'closed') {
        context.close().catch(() => {
          // ignore — context may already be closing/closed
        })
      }
    }

    timeDomainBufferRef.current = null
    frequencyBufferRef.current = null
  }, [])

  const stopListening = useCallback(() => {
    teardownAudio()
    setIsListening(false)
  }, [teardownAudio])

  // Fires onSnap exactly once and flashes the UI indicator — gated by
  // cooldownMs so two *triggered* actions can never happen closer together
  // than that, regardless of mode. Called either immediately (single-snap
  // mode) or once the second snap of a pair arrives (double-snap mode).
  const fireSnap = useCallback(
    (now) => {
      if (now - lastFiredAtRef.current < cooldownMs) return
      lastFiredAtRef.current = now
      lastFiredAtWallClockRef.current = Date.now()

      if (IS_DEV) {
        // eslint-disable-next-line no-console
        console.log('[SalahFlow] SNAP DETECTED — calling onSnap()')
      }

      onSnapRef.current?.()

      setSnapDetected(true)
      if (flashTimeoutRef.current) clearTimeout(flashTimeoutRef.current)
      flashTimeoutRef.current = setTimeout(() => {
        setSnapDetected(false)
      }, SNAP_FLASH_MS)
    },
    [cooldownMs],
  )

  const tick = useCallback(() => {
    const analyser = analyserRef.current
    const audioContext = audioContextRef.current
    if (!analyser || !audioContext) return

    const timeDomainBuffer = timeDomainBufferRef.current
    const frequencyBuffer = frequencyBufferRef.current
    analyser.getFloatTimeDomainData(timeDomainBuffer)
    analyser.getByteFrequencyData(frequencyBuffer)

    const isSnapOnset = detectorRef.current.analyze(
      timeDomainBuffer,
      frequencyBuffer,
      audioContext.sampleRate,
      analyser.fftSize,
    )

    const now = performance.now()

    if (isSnapOnset) {
      // Debounce guard: a second layer on top of the detector's own
      // rising-edge check, so one physical snap's decay can't be read as
      // several raw onsets. Deliberately short — it must stay well under
      // DOUBLE_SNAP_WINDOW_MS so two real snaps can still both register.
      if (now - lastRawOnsetAtRef.current >= RAW_ONSET_DEBOUNCE_MS) {
        lastRawOnsetAtRef.current = now

        if (snapModeRef.current === 'double') {
          const pendingAt = pendingFirstSnapAtRef.current
          if (pendingAt !== null && now - pendingAt <= DOUBLE_SNAP_WINDOW_MS) {
            // Second snap arrived in time — confirmed double snap.
            pendingFirstSnapAtRef.current = null
            fireSnap(now)
          } else {
            // First snap of a potential pair — wait for the second.
            pendingFirstSnapAtRef.current = now
          }
        } else {
          fireSnap(now)
        }
      }
    } else if (
      snapModeRef.current === 'double' &&
      pendingFirstSnapAtRef.current !== null &&
      now - pendingFirstSnapAtRef.current > DOUBLE_SNAP_WINDOW_MS
    ) {
      // The window for a second snap expired without one — clear it so a
      // later, unrelated snap starts a fresh pair instead of instantly
      // "completing" a stale one.
      pendingFirstSnapAtRef.current = null
    }

    rafIdRef.current = requestAnimationFrame(tick)
  }, [fireSnap])

  // Pausing stops snap *processing* (the analysis loop), not just the
  // downstream nextStep() call — no audio frames are analyzed at all while
  // paused. The microphone stream and AudioContext stay open so Resume is
  // instant and never re-prompts for permission.
  useEffect(() => {
    isPausedRef.current = isPausedProp

    // Not actively listening — just remember the flag for when
    // startListening() runs next.
    if (!audioContextRef.current) return

    if (isPausedProp) {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current)
        rafIdRef.current = null
      }
    } else if (rafIdRef.current === null) {
      rafIdRef.current = requestAnimationFrame(tick)
    }
  }, [isPausedProp, tick])

  const startListening = useCallback(async () => {
    if (!isSupported) {
      setMicrophonePermission('unsupported')
      return
    }

    // Already listening — nothing to do.
    if (audioContextRef.current) return

    // Create the AudioContext synchronously, in this same click handler —
    // BEFORE the `await` below. Some browsers' autoplay/gesture policy only
    // treats an AudioContext as "user-initiated" if it's created in the
    // same call stack as the click. Creating it after an awaited
    // getUserMedia() prompt can leave it stuck in a 'suspended' state,
    // where the analyser silently receives all-zero data forever with no
    // error anywhere — the exact "looks wired up, nothing happens" bug.
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    const audioContext = new AudioContextClass()
    // Assigned immediately so a later failure still lets teardownAudio()
    // (in the catch block) close this context instead of leaking it.
    audioContextRef.current = audioContext

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          // Noise suppression algorithms often specifically target and
          // suppress short broadband clicks — exactly what a snap sounds
          // like — so this stays off to protect the transient.
          noiseSuppression: false,
          // AGC's gain adjustments operate on timescales of tens to
          // hundreds of ms, far slower than a snap's ~5-20ms transient, so
          // it won't meaningfully smear it — but it DOES boost overall
          // input sensitivity, which matters a lot on a physically quiet
          // laptop mic. Leaving this off (as an earlier version of this
          // hook did) was overly cautious and likely made real snaps too
          // quiet to ever cross the detection threshold.
          autoGainControl: true,
        },
      })
      streamRef.current = stream

      // Belt-and-suspenders: explicitly resume if the browser still left
      // it suspended (e.g. Safari, or a slow/blocked permission prompt).
      if (audioContext.state === 'suspended') {
        await audioContext.resume()
      }

      if (IS_DEV) {
        // eslint-disable-next-line no-console
        console.log(
          '[SalahFlow] AudioContext state after resume attempt:',
          audioContext.state,
        )
        console.log(
          '[SalahFlow] MediaStream active:',
          stream.active,
          '— audio tracks:',
          stream.getAudioTracks().map((t) => ({
            label: t.label,
            enabled: t.enabled,
            muted: t.muted,
            readyState: t.readyState,
          })),
        )
      }

      const source = audioContext.createMediaStreamSource(stream)
      sourceRef.current = source

      const analyser = audioContext.createAnalyser()
      analyser.fftSize = FFT_SIZE
      analyser.smoothingTimeConstant = 0
      analyserRef.current = analyser

      // Analysis only — never connect to destination, so nothing is ever
      // played back or output.
      source.connect(analyser)

      timeDomainBufferRef.current = new Float32Array(analyser.fftSize)
      frequencyBufferRef.current = new Uint8Array(analyser.frequencyBinCount)

      detectorRef.current.reset()
      lastRawOnsetAtRef.current = 0
      lastFiredAtRef.current = 0
      lastFiredAtWallClockRef.current = null
      pendingFirstSnapAtRef.current = null

      setMicrophonePermission('granted')
      setIsListening(true)
      if (!isPausedRef.current) {
        rafIdRef.current = requestAnimationFrame(tick)
      }

      // Dev-only: throttled snapshot of live level/threshold for the debug
      // overlay. Never runs in a production build.
      if (IS_DEV) {
        diagnosticsIntervalRef.current = setInterval(() => {
          const { level, threshold } = detectorRef.current.getDiagnostics()
          setDiagnostics({
            level,
            threshold,
            lastSnapAgoMs: lastFiredAtWallClockRef.current
              ? Date.now() - lastFiredAtWallClockRef.current
              : null,
          })
        }, DIAGNOSTICS_POLL_MS)
      }
    } catch (error) {
      if (IS_DEV) {
        // eslint-disable-next-line no-console
        console.log('[SalahFlow] startListening() failed:', error)
      }
      teardownAudio()
      if (
        error?.name === 'NotAllowedError' ||
        error?.name === 'PermissionDeniedError' ||
        error?.name === 'SecurityError'
      ) {
        setMicrophonePermission('denied')
      } else {
        // No microphone hardware, or some other unexpected failure — fall
        // back to keyboard control rather than surfacing a crash.
        setMicrophonePermission('unsupported')
      }
      setIsListening(false)
    }
  }, [isSupported, tick, teardownAudio])

  // Always release the microphone and close the AudioContext when the
  // component using this hook unmounts (e.g. leaving Prayer Mode).
  useEffect(() => {
    return () => {
      teardownAudio()
      if (flashTimeoutRef.current) clearTimeout(flashTimeoutRef.current)
    }
  }, [teardownAudio])

  return {
    isListening,
    microphonePermission,
    snapDetected,
    sensitivity,
    setSensitivity,
    snapMode,
    setSnapMode,
    startListening,
    stopListening,
    isSupported,
    diagnostics,
  }
}
