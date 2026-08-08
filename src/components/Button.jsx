import { Link } from 'react-router-dom'
import { cn } from '../utils/cn.js'

const VARIANTS = {
  primary:
    'bg-gold text-ink hover:bg-cream border border-gold hover:border-cream',
  secondary:
    'bg-transparent text-cream border border-line hover:border-gold hover:text-gold',
  ghost: 'bg-transparent text-sage hover:text-gold border border-transparent',
}

export default function Button({
  to,
  variant = 'primary',
  className = '',
  children,
  ...props
}) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5',
    'text-sm font-medium uppercase tracking-[0.16em]',
    'transition-colors duration-200',
    VARIANTS[variant],
    className,
  )

  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    )
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  )
}
