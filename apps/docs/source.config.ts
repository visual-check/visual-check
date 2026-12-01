import { pageSchema } from 'fumadocs-core/source/schema'
import { defineConfig, defineDocs } from 'fumadocs-mdx/config'

// The docs pages: an MDX file per page in content/docs, ordered by content/docs/meta.json. Every page has a
// description, short enough for search results to show it whole.
export const docs = defineDocs({
  dir: 'content/docs',
  docs: { schema: pageSchema.extend({ description: pageSchema.shape.description.unwrap().max(155) }) },
})

// Code colours are the design system's code tokens, so a block reads the same on the ink ground in both themes:
// comments muted, strings cyan, keywords magenta, the rest `code-fg`, a shell command's arguments included, as on the
// landing page. Shiki keeps each `var()` as it is.
const codeTheme = {
  name: 'visual-check-code',
  type: 'dark' as const,
  colors: { 'editor.foreground': 'var(--code-fg)', 'editor.background': 'var(--code-bg)' },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: 'var(--code-muted)' } },
    { scope: ['string', 'punctuation.definition.string'], settings: { foreground: 'var(--code-cyan)' } },
    { scope: ['keyword', 'storage'], settings: { foreground: 'var(--code-magenta)' } },
    {
      scope: ['keyword.operator', 'punctuation', 'string.unquoted.argument'],
      settings: { foreground: 'var(--code-fg)' },
    },
  ],
}

export default defineConfig({
  mdxOptions: {
    rehypeCodeOptions: { themes: { light: codeTheme, dark: codeTheme } },
  },
})
