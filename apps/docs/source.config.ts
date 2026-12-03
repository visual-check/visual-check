import { pageSchema } from 'fumadocs-core/source/schema'
import { defineConfig, defineDocs } from 'fumadocs-mdx/config'
import { packageManagerTabs } from './src/docs-source/package-manager-command/package-manager-command'
import { remarkPackageVersions } from './src/docs-source/package-versions/package-versions'

// The docs pages: an MDX file per page in content/docs, ordered by the meta.json files there. Every page has a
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
    // A page writes package versions as placeholders, such as `%browserVersion%`, filled before Fumadocs' plugins run.
    remarkPlugins: (plugins) => [remarkPackageVersions, ...plugins],
    rehypeCodeOptions: { themes: { light: codeTheme, dark: codeTheme } },
    // A code block in `npm` shows its command in tabs, one per package manager, in the forms the landing page uses.
    // The tabs don't share or keep a choice: Fumadocs' grouped tabs read storage without a guard.
    remarkNpmOptions: { packageManagers: packageManagerTabs },
  },
})
