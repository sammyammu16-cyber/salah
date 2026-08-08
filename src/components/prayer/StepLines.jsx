import { cn } from '../../utils/cn.js'

// Longer passages (Al-Fatiha, Attahiyyat, Durood Ibrahim) need smaller,
// tighter type to stay fully on screen without scrolling. Short single-line
// steps get the large, distance-readable display treatment. clamp() keeps
// sizing fluid between mobile and desktop instead of jumping at fixed
// breakpoints.
function styleForLineCount(count) {
  if (count <= 1) {
    return { fontSize: 'clamp(2.5rem, 4vw + 1.75rem, 6rem)' }
  }
  if (count <= 2) {
    return { fontSize: 'clamp(1.75rem, 2.6vw + 1.2rem, 3.75rem)' }
  }
  if (count <= 4) {
    return { fontSize: 'clamp(1.25rem, 1.8vw + 0.9rem, 2.5rem)' }
  }
  return { fontSize: 'clamp(1rem, 1.1vw + 0.75rem, 1.65rem)' }
}

function leadingForLineCount(count) {
  if (count <= 1) return 'leading-tight'
  if (count <= 2) return 'leading-snug'
  return 'leading-relaxed'
}

export default function StepLines({ lines }) {
  const style = styleForLineCount(lines.length)
  const leadingClass = leadingForLineCount(lines.length)

  return (
    <div className="w-full max-w-4xl px-2">
      <div
        className={cn('font-display font-medium text-cream', leadingClass)}
        style={style}
      >
        {lines.map((line, index) => (
          <p key={`${line.text}-${index}`} className="text-balance">
            {line.text}
            {line.repetition ? (
              <span
                className="ml-2 align-middle text-gold"
                style={{ fontSize: '0.45em' }}
                aria-label={`repeat ${line.repetition} times`}
              >
                × {line.repetition}
              </span>
            ) : null}
          </p>
        ))}
      </div>
    </div>
  )
}
