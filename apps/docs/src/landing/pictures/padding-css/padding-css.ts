import type { Padding } from '@/landing/data/button-change'

/**
 * The padding as the story's CSS writes it, such as `8px 20px`, for the pictures that quote the Button's change.
 * @public
 */
export function paddingCss([vertical, horizontal]: Padding): string {
  return `${vertical}px ${horizontal}px`
}
