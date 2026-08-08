import { cn } from '../utils/cn.js'

export default function Divider({ className = '' }) {
  return <div className={cn('h-px w-full bg-line', className)} />
}
