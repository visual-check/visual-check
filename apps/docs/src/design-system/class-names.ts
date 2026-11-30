import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Joins class names, and of two Tailwind utilities that set the same thing keeps the last, so a `className`
 * prop overrides a component's own.
 * @public
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
