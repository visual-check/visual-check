import type { BaseLayoutProps } from '@fumadocs/base-ui/layouts/shared'
import { Logo } from '../design-system/logo'
import { githubUrl } from '../site-metadata/site'

/**
 * What the docs chrome shows besides the page tree: the logo, linking home, and GitHub. Fumadocs adds search and the
 * theme switch, which sets the theme through next-themes like the rest of the site.
 * @public
 */
export const layoutOptions: BaseLayoutProps = {
  nav: { title: <Logo size="sm" />, url: '/' },
  githubUrl,
}
