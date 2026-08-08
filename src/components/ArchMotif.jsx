import { cn } from '../utils/cn.js'

/**
 * A restrained, single-line pointed-arch silhouette (mihrab-inspired).
 * This is SalahFlow's one recurring signature shape — used sparingly.
 */
export default function ArchMotif({ className = '' }) {
  return (
    <svg
      viewBox="0 0 200 240"
      fill="none"
      className={cn('text-gold', className)}
      aria-hidden="true"
    >
      <path
        d="M20 238 V118 A80 80 0 0 1 100 38 A80 80 0 0 1 180 118 V238"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M46 238 V128 A54 54 0 0 1 100 74 A54 54 0 0 1 154 128 V238"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
