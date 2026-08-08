import { useEffect } from 'react'

/**
 * Prevents the page behind a fullscreen view (like Prayer Mode) from
 * scrolling. Restores whatever the overflow value was before mounting.
 */
export function useLockBodyScroll() {
  useEffect(() => {
    const root = document.documentElement
    const previousRootOverflow = root.style.overflow
    const previousBodyOverflow = document.body.style.overflow

    root.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'

    return () => {
      root.style.overflow = previousRootOverflow
      document.body.style.overflow = previousBodyOverflow
    }
  }, [])
}
