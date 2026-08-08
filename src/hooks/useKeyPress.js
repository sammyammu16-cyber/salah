import { useEffect } from 'react'

/**
 * Calls `callback` whenever `key` is pressed. Matching is case-insensitive
 * on event.key (so 'p' also catches Shift+P) and also checks event.code,
 * so both letter keys (e.g. 'p') and named keys (e.g. 'ArrowRight',
 * 'Escape', ' ') work as expected.
 * Example: useKeyPress(' ', () => advanceStep())
 */
export function useKeyPress(key, callback) {
  useEffect(() => {
    function handleKeyDown(event) {
      const matches =
        event.key.toLowerCase() === key.toLowerCase() || event.code === key
      if (matches) {
        event.preventDefault()
        callback(event)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [key, callback])
}
