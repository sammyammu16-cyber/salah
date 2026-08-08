import { cn } from '../utils/cn.js'

export default function Eyebrow({ children, className = '' }) {
  return (
    <p
      className={cn(
        'text-xs font-medium uppercase tracking-widest2 text-sage',
        className,
      )}
    >
      {children}
    </p>
  )
}
