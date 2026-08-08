import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'
import { cn } from '../utils/cn.js'

export default function PageShell({ children, className = '' }) {
  return (
    <div className="flex min-h-screen flex-col">
      <NavBar />
      <main className={cn('flex-1', className)}>{children}</main>
      <Footer />
    </div>
  )
}
