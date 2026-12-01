import { cn } from './class-names'

/**
 * One version of the horizontal logo. The width and height attributes are its viewBox, rounded: with the CSS height
 * and `w-auto`, they reserve its box before it loads. It loads lazily, so the browser fetches only the version the
 * theme shows, and React adds no preload for either ahead of the stylesheets: the logo is never the largest paint.
 */
function LogoImage({
  src,
  alt,
  className,
}: {
  /**
   * The SVG's path in `public/`.
   */
  src: string
  /**
   * The text alternative.
   */
  alt: string
  /**
   * The height and the theme it shows in.
   */
  className: string
}) {
  return (
    // biome-ignore lint/performance/noImgElement: an SVG needs no resizing, and next/image would ship client code.
    <img src={src} alt={alt} width={374} height={64} loading="lazy" className={cn('w-auto', className)} />
  )
}

/**
 * The horizontal logo, in the light or the dark version to match the theme. Both images have the alt text: the
 * hidden one is out of the accessibility tree, so screen readers announce the logo once.
 * @public
 */
export function Logo({
  size = 'default',
  alt = 'visual-check',
  className,
}: {
  /**
   * `default` is `h-logo`, for the header's top row. `sm` is `h-logo-sm`, the smallest, for the header bar and the
   * docs sidebar.
   */
  size?: 'default' | 'sm'
  /**
   * The text alternative, for a logo that is a link's only content: it names the link.
   */
  alt?: string
  /**
   * Extra classes, such as a margin.
   */
  className?: string
}) {
  const height = size === 'sm' ? 'h-logo-sm' : 'h-logo'

  // Each image hides in the other theme. No plain `hidden` for `dark:` to undo: on docs pages, fumadocs.css repeats
  // `hidden` after site.css, and it would win.
  return (
    <span className={cn('inline-flex', className)}>
      <LogoImage src="/logo-horizontal.svg" alt={alt} className={cn(height, 'dark:hidden')} />
      <LogoImage src="/logo-horizontal-dark.svg" alt={alt} className={cn(height, 'not-dark:hidden')} />
    </span>
  )
}
