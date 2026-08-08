/**
 * Joins truthy class name fragments together.
 * Small local replacement for the `clsx` package so we don't add a dependency
 * just for conditional class names.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}
