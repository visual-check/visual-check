import { githubUrl } from '../site-metadata/site'
import { Button, IconButton } from './button'
import { cn } from './class-names'
import { container } from './container'
import { GitHubIcon } from './icons'
import { Logo } from './logo'
import { type PageSection, SiteHeaderBar } from './site-header-bar'
import { ThemeToggle } from './theme-toggle'

/**
 * The logo as a link: to the home page from the top row, back to the top from the bar.
 */
function LogoLink({
  size,
  href,
  label,
}: {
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
    <a href={href} aria-label={label} className="flex flex-none rounded-sm">
      <Logo size={size} />
    </a>
  )
}

/**
 * The landing page's header (bundle.css › .vc-header): the logo alone in the top row, which scrolls away with the
 * page. Once `revealAfter`, the hero's install command, has scrolled past, a `size-header` bar slides down with
 * links to the page's sections, GitHub, the theme toggle and Get started. While it is on the page, anchors and focused
 * elements scroll to below the bar (site.css). Below `md` the bar drops the section links. The docs don't use it.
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
        <LogoLink size="default" href="/" label="visual-check home" />
      </div>
      <SiteHeaderBar
        revealAfter={revealAfter}
        sections={sections}
        logo={<LogoLink size="sm" href="#top" label="Back to the top" />}
        actions={
          <>
            <IconButton asChild aria-label="visual-check on GitHub">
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
