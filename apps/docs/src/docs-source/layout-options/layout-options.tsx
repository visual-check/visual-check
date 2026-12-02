import type { BaseLayoutProps } from '@fumadocs/base-ui/layouts/shared'
import { GitHubIcon } from '@visual-check/design-system/icons'
import { Logo } from '@visual-check/design-system/logo'
import { SidebarSiteLinks } from '@/docs-source/sidebar-site-links/sidebar-site-links'
import { githubUrl } from '@/site-metadata/site/site'

/**
 * What the docs chrome shows besides the page tree: the logo, linking home, GitHub, and at the end of the sidebar the
 * privacy page and the cookie settings. Fumadocs adds search and the theme switch, which sets the theme through
 * next-themes like the rest of the site. Both links are named: the logo's alt text and GitHub's label say where they
 * go.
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
    // In the sidebar only, not the header: the privacy page and the cookie settings.
    { type: 'custom', on: 'menu', children: <SidebarSiteLinks /> },
  ],
}
