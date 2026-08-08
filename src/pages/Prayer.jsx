import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useKeyPress } from '../hooks/useKeyPress.js'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll.js'
import { usePrayerSession } from '../hooks/usePrayerSession.js'
import { useSnapDetection } from '../hooks/useSnapDetection.js'
import { useSettings } from '../context/SettingsContext.jsx'
import { tahajjudHanafiMale } from '../data/prayers/tahajjudHanafiMale.js'
import ArchMotif from '../components/ArchMotif.jsx'
import StepLines from '../components/prayer/StepLines.jsx'
import Button from '../components/Button.jsx'
import MicrophoneStatus from '../components/MicrophoneStatus.jsx'
import SnapDiagnostics from '../components/prayer/SnapDiagnostics.jsx'

const IS_DEV =
  typeof import.meta !== 'undefined' && Boolean(import.meta.env?.DEV)

export default function Prayer() {
  const navigate = useNavigate()
  const { settings } = useSettings()
  const {
    prayer,
    totalSteps,
    stepNumber,
    currentStep,
    isComplete,
    canGoBack,
    nextStep,
    previousStep,
  } = usePrayerSession(tahajjudHanafiMale)

  const [isPaused, setIsPaused] = useState(false)

  // Fullscreen, hands-free view: the page behind Prayer Mode must not
  // scroll while this is open, on desktop or mobile.
  useLockBodyScroll()

  const exitPrayer = useCallback(() => navigate('/'), [navigate])
  const togglePause = useCallback(() => setIsPaused((paused) => !paused), [])

  const handleNext = useCallback(() => {
    if (isPaused) return
    nextStep()
  }, [isPaused, nextStep])

  const handlePrevious = useCallback(() => {
    if (isPaused) return
    previousStep()
  }, [isPaused, previousStep])

  // Space = advance one step. This is the only *keyboard* input method; a
  // finger-snap calls this exact same handler, so the prayer always works
  // by keyboard even if snap control is off, denied, or unsupported.
  useKeyPress(' ', handleNext)
  useKeyPress('ArrowRight', handleNext)
  useKeyPress('ArrowLeft', handlePrevious)
  useKeyPress('p', togglePause)
  useKeyPress('Escape', exitPrayer)

  const {
    isListening,
    microphonePermission,
    snapDetected,
    startListening,
    stopListening,
    isSupported,
    diagnostics,
  } = useSnapDetection({
    onSnap: handleNext,
    sensitivity: settings.snapSensitivity,
    snapMode: settings.snapMode,
    isPaused,
  })

  const toggleSnapControl = useCallback(() => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }, [isListening, startListening, stopListening])

  // The prayer ends the moment the final Salam is reached (isComplete
  // flips true) — this component doesn't unmount at that point (still the
  // same route/instance), so the microphone has to be stopped explicitly
  // here. Without this, snap control would keep listening straight through
  // the completion screen.
  useEffect(() => {
    if (isComplete) {
      stopListening()
    }
  }, [isComplete, stopListening])

  if (isComplete) {
    return (
      <div className="fixed inset-0 flex h-dvh min-h-dvh w-screen flex-col items-center justify-center overflow-hidden overscroll-none bg-ink px-6 py-10 text-center sm:px-10">
        <ArchMotif className="pointer-events-none absolute left-1/2 top-0 h-[560px] w-[460px] -translate-x-1/2 opacity-[0.08]" />

        <div className="relative flex flex-col items-center" role="status">
          <p className="text-xs font-medium uppercase tracking-widest2 text-gold">
            {prayer.prayerName}
          </p>
          <h1 className="mt-8 font-display text-5xl font-medium text-cream sm:text-6xl">
            Alhamdulillah
          </h1>
          <p className="mt-4 text-base text-sage sm:text-lg">
            {prayer.prayerName} complete.
          </p>

          <Button to="/dua" className="mt-12">
            Continue to Dua
          </Button>
        </div>
        {IS_DEV ? (
          <SnapDiagnostics
            isSupported={isSupported}
            microphonePermission={microphonePermission}
            isListening={isListening}
            isPaused={isPaused}
            diagnostics={diagnostics}
          />
        ) : null}
      </div>
    )
  }

  return (
    <div className="fixed inset-0 flex h-dvh min-h-dvh w-screen flex-col overflow-hidden overscroll-none bg-ink">
      <ArchMotif className="pointer-events-none absolute left-1/2 top-0 h-[70dvh] w-[70vw] max-w-[520px] -translate-x-1/2 opacity-[0.06]" />

      {/* Top: orientation only, no interactive navigation */}
      <header className="relative flex shrink-0 flex-col items-center gap-1 px-6 pt-6 text-center sm:pt-8">
        <span className="font-display text-base tracking-wide text-sageDim">
          SalahFlow
        </span>
        <span className="text-[0.65rem] font-medium uppercase tracking-widest2 text-gold">
          {prayer.prayerName} • {prayer.rakahCount} Rak&apos;ah
        </span>
      </header>

      {/* Middle: the current step, vertically centered and dominant.
          overflow-y-auto here (not on the page) is only a safety net for
          very short viewports (e.g. a phone in landscape) so long content
          never gets clipped — the page itself still never scrolls. */}
      <div
        className="relative flex flex-1 flex-col items-center justify-center gap-5 overflow-y-auto px-6 py-4 text-center sm:gap-6 sm:px-10"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="flex flex-col items-center gap-2">
          <p className="text-xs uppercase tracking-widest2 text-sageDim">
            Rak&apos;ah {currentStep.rakah}
          </p>
          <p className="text-xs uppercase tracking-widest2 text-sageDim">
            Step {stepNumber} of {totalSteps}
          </p>
        </div>

        <h1
          className="text-balance font-display font-medium uppercase tracking-wide text-cream"
          style={{ fontSize: 'clamp(1.5rem, 2.2vw + 1.2rem, 3rem)' }}
        >
          {currentStep.title}
        </h1>

        {currentStep.instruction ? (
          <p className="max-w-md text-balance text-sm leading-relaxed text-sage sm:text-base">
            {currentStep.instruction}
          </p>
        ) : null}

        <StepLines lines={currentStep.lines} />

        {currentStep.note ? (
          <p className="max-w-md text-balance text-xs italic leading-relaxed text-sageDim">
            {currentStep.note}
          </p>
        ) : null}
      </div>

      {/* Bottom: primary continue affordance + subtle emergency controls */}
      <footer className="relative flex shrink-0 flex-col items-center gap-4 px-6 pb-6 sm:pb-8">
        <div className="flex flex-col items-center gap-2">
          <span className="h-px w-10 bg-line" aria-hidden="true" />
          <p
            className={
              isPaused
                ? 'text-xs uppercase tracking-widest2 text-sage motion-safe:animate-pulseSoft'
                : 'text-xs uppercase tracking-widest2 text-sageDim motion-safe:animate-pulseSoft'
            }
            role="status"
          >
            {isPaused
              ? 'Paused'
              : isListening
                ? settings.snapMode === 'double'
                  ? 'Double snap or space to continue'
                  : 'Snap or space to continue'
                : 'Space to continue'}
          </p>
        </div>

        <MicrophoneStatus
          microphonePermission={microphonePermission}
          isListening={isListening}
          snapDetected={snapDetected}
          isPaused={isPaused}
          onUseKeyboard={stopListening}
        />

        <div className="flex flex-wrap items-center justify-center gap-4 opacity-60 transition-opacity hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={handlePrevious}
            disabled={!canGoBack || isPaused}
            aria-label="Previous step"
            className="text-[0.65rem] uppercase tracking-widest2 text-sageDim transition-colors hover:text-sage disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <span className="h-3 w-px bg-line" aria-hidden="true" />
          <button
            type="button"
            onClick={togglePause}
            aria-label={isPaused ? 'Resume prayer' : 'Pause prayer'}
            aria-pressed={isPaused}
            className="text-[0.65rem] uppercase tracking-widest2 text-sageDim transition-colors hover:text-sage"
          >
            {isPaused ? 'Resume' : 'Pause'}
          </button>
          <span className="h-3 w-px bg-line" aria-hidden="true" />
          <button
            type="button"
            onClick={toggleSnapControl}
            disabled={!isSupported}
            aria-label={
              !isSupported
                ? 'Snap control is not supported in this browser'
                : isListening
                  ? 'Disable snap control'
                  : 'Enable snap control'
            }
            aria-pressed={isListening}
            className="text-[0.65rem] uppercase tracking-widest2 text-sageDim transition-colors hover:text-sage disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isListening ? 'Disable Snap Control' : 'Enable Snap Control'}
          </button>
          <span className="h-3 w-px bg-line" aria-hidden="true" />
          <button
            type="button"
            onClick={exitPrayer}
            aria-label="Exit prayer mode"
            className="text-[0.65rem] uppercase tracking-widest2 text-sageDim transition-colors hover:text-sage"
          >
            Exit
          </button>
        </div>
      </footer>

      {IS_DEV ? (
        <SnapDiagnostics
          isSupported={isSupported}
          microphonePermission={microphonePermission}
          isListening={isListening}
          isPaused={isPaused}
          diagnostics={diagnostics}
        />
      ) : null}
    </div>
  )
}
