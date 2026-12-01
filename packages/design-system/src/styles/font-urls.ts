/**
 * The faces of the first screen's heading, text and code, for the page to preload. The bundler gives these the same
 * URLs as the `@font-face` rules in tokens.css, which load the same files. A deployment ID (`?dpl=` on asset URLs)
 * would make them differ, which the docs site's prerendered-pages test catches.
 *
 * @public
 */
export const firstScreenFonts: readonly URL[] = [
  new URL('./fonts/BricolageGrotesque-Variable.woff2', import.meta.url),
  new URL('./fonts/AtkinsonHyperlegibleNext-Variable.woff2', import.meta.url),
  new URL('./fonts/AtkinsonHyperlegibleMono-Variable.woff2', import.meta.url),
]
