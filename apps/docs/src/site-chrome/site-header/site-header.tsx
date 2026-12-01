import { Button, IconButton } from '@visual-check/design-system/button'
import { cn } from '@visual-check/design-system/class-names'
import { container } from '@visual-check/design-system/container'
import { GitHubIcon } from '@visual-check/design-system/icons'
import { Logo } from '@visual-check/design-system/logo'
import { ThemeToggle } from '@visual-check/design-system/theme-toggle'
import { githubUrl } from '@/site-metadata/site/site'
import { type PageSection, SiteHeaderBar } from './site-header-bar'

/**
 * The logo as a link: to the home page from the top row, back to the top from the bar.
 */
function LogoLink({
  id,
  size,
  href,
  label,
}: {
  /**
   * The link's id, for the top row's.
   */
  id?: string
  /**
   * The logo's size: `default` in the top row, `sm` in the bar.
   */
  size: 'default' | 'sm'
  /**
   * Where the link goes.
   */
  href: string
  /**
   * The link's name.
   */
  label: string
}) {
  return (
    <a id={id} href={href} aria-label={label} className="flex flex-none rounded-sm">
      <Logo size={size} />
    </a>
  )
}

/**
 * The top row's logo link, which takes the focus when the bar hides with it.
 */
const homeLinkId = 'home-link'

/**
 * The landing page's header (bundle.css › .vc-header): the logo alone in the top row, which scrolls away with the page.
 * Once `revealAfter`, the hero's install command, has scrolled past, a `size-header` bar slides down with links to the
 * page's sections, GitHub, the theme toggle and Get started. While it is on the page, anchors and focused elements
 * scroll to below the bar (the app's site.css). Below `lg` the bar drops the section links, and below `md` GitHub,
 * which the footer links. The docs don't use it.
 * @public
 */
export function SiteHeader({
  revealAfter,
  sections,
}: {
  /**
   * The id of the hero's install command.
   */
  revealAfter: string
  /**
   * The sections the bar links to, in page order.
   */
  sections: readonly PageSection[]
}) {
  return (
    <header id="top">
      <div className={cn(container, 'flex items-center py-6')}>
        <LogoLink id={homeLinkId} size="default" href="/" label="visual-check home" />
      </div>
      <SiteHeaderBar
        revealAfter={revealAfter}
        sections={sections}
        focusOnHide={homeLinkId}
        logo={<LogoLink size="sm" href="#top" label="Back to the top" />}
        actions={
          <>
            {/* Below `md` the bar leaves GitHub to the footer, so Get started fits at 320 pixels. */}
            <IconButton asChild aria-label="visual-check on GitHub" className="hidden md:inline-grid">
              <a href={githubUrl}>
                <GitHubIcon />
              </a>
            </IconButton>
            <ThemeToggle />
            <Button asChild size="sm" className="ml-2">
              <a href="/docs/getting-started">Get started</a>
            </Button>
          </>
        }
      />
    </header>
  )
}
