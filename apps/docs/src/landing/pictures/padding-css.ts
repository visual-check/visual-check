/**
 * A padding in pixels: vertical, then horizontal. Only the pictures write it out as CSS: no length renders as text
 * anywhere else on the site.
 * @public
 */
export type Padding = readonly [vertical: number, horizontal: number]

/**
 * The padding as the story's CSS writes it, such as `8px 20px`, for the pictures that quote the Button's change.
 */
export function paddingCss([vertical, horizontal]: Padding): string {
  return `${vertical}px ${horizontal}px`
}
