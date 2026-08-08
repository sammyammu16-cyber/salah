import { cn } from '../utils/cn.js'

export default function MicrophoneStatus({
  microphonePermission,
  isListening,
  snapDetected,
  isPaused = false,
  onUseKeyboard,
  className = '',
}) {
  if (snapDetected) {
    return (
      <p
        className={cn(
          'flex items-center gap-2 text-xs uppercase tracking-widest2 text-gold',
          className,
        )}
        role="status"
      >
        <span aria-hidden="true">✓</span>
        Snap detected
      </p>
    )
  }

  if (
    microphonePermission === 'denied' ||
    microphonePermission === 'unsupported'
  ) {
    const message =
      microphonePermission === 'denied'
        ? 'Microphone access is required for snap control.'
        : "Snap control isn't supported in this browser."

    return (
      <div className={cn('flex flex-col items-center gap-2', className)}>
        <p className="max-w-xs text-balance text-xs leading-relaxed text-sageDim">
          {message}
        </p>
        <button
          type="button"
          onClick={onUseKeyboard}
          className="text-xs uppercase tracking-widest2 text-sage transition-colors hover:text-gold"
        >
          Use keyboard control
        </button>
      </div>
    )
  }

  if (isListening) {
    // The microphone stays open while paused (so Resume is instant), but
    // no audio is actually being analyzed — say so, rather than showing
    // "Listening" right next to a "Paused" label above it.
    return (
      <p
        className={cn(
          'flex items-center gap-2 text-xs uppercase tracking-widest2 text-sage',
          className,
        )}
        role="status"
      >
        <span
          aria-hidden="true"
          className={isPaused ? undefined : 'motion-safe:animate-pulseSoft'}
        >
          ●
        </span>
        {isPaused ? 'Snap control paused' : 'Listening for snap'}
      </p>
    )
  }

  return (
    <p
      className={cn(
        'flex items-center gap-2 text-xs uppercase tracking-widest2 text-sageDim',
        className,
      )}
    >
      <Dot className="bg-sageDim" />
      Microphone off
    </p>
  )
}

function Dot({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={cn('h-1.5 w-1.5 shrink-0 rounded-full', className)}
    />
  )
}
