import { Link, useLocation } from 'react-router-dom'
import { cn } from '../utils/cn.js'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/setup', label: 'Setup' },
  { to: '/dua', label: 'Dua' },
  { to: '/settings', label: 'Settings' },
]

export default function NavBar() {
  const { pathname } = useLocation()

  return (
    <header className="w-full">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6 sm:px-10">
        <Link
          to="/"
          className="font-display text-xl tracking-wide text-cream"
        >
          Salah<span className="text-gold">Flow</span>
        </Link>

        <ul className="hidden items-center gap-8 sm:flex">
          {LINKS.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                className={cn(
                  'text-xs uppercase tracking-widest2 transition-colors',
                  pathname === link.to
                    ? 'text-gold'
                    : 'text-sage hover:text-cream',
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <Link
          to="/settings"
          className="text-xs uppercase tracking-widest2 text-sage hover:text-cream sm:hidden"
        >
          Menu
        </Link>
      </nav>
    </header>
  )
}
