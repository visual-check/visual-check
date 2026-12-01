import type { BaseLayoutProps } from '@fumadocs/base-ui/layouts/shared'
import { GitHubIcon } from '@visual-check/design-system/icons'
import { Logo } from '@visual-check/design-system/logo'
import { githubUrl } from '@/site-metadata/site/site'

/**
 * What the docs chrome shows besides the page tree: the logo, linking home, and GitHub. Fumadocs adds search and the
 * theme switch, which sets the theme through next-themes like the rest of the site. Both links are named: the logo's
 * alt text and GitHub's label say where they go.
 * @public
 */
export const layoutOptions: BaseLayoutProps = {
  nav: { title: <Logo size="sm" alt="visual-check home" />, url: '/' },
  links: [
    {
      type: 'icon',
      url: githubUrl,
      text: 'GitHub',
      label: 'visual-check on GitHub',
      icon: <GitHubIcon />,
      external: true,
    },
  ],
}
