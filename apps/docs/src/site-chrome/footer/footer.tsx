import { cn } from '@visual-check/design-system/class-names'
import { container } from '@visual-check/design-system/container'
import { Logo } from '@visual-check/design-system/logo'
import { ThemeToggle } from '@visual-check/design-system/theme-toggle'
import { CookieSettingsButton } from '@/site-chrome/cookie-settings/cookie-settings'
import { githubUrl, npmUrl, privacyPath } from '@/site-metadata/site/site'

const links = [
  { label: 'Docs', href: '/docs/getting-started' },
  { label: 'GitHub', href: githubUrl },
  { label: 'npm', href: npmUrl },
  { label: 'Privacy', href: privacyPath },
]

/**
 * The look of the footer's links, which the "Cookie settings" button shares.
 */
const footerLink = 'cursor-pointer rounded-sm text-muted underline transition-fade hover-state:text-primary'

/**
 * The site's footer, as prototype F's, on the `surface` ground so the grounds keep alternating after the last call:
 * the logo, the licence, links to the docs, GitHub, npm and the privacy page, a "Cookie settings" button that looks like
 * them, and the theme toggle, which a keyboard reaches here as well as in the header bar. The button shows only while
 * PostHog runs, which the consent island marks with `<html data-analytics>`: without PostHog there's nothing to set. On
 * phones the licence takes the room beside the logo, and the links and the toggle wrap under it.
 * @public
 */
export function Footer() {
  return (
    <footer className="border-subtle border-t bg-surface">
      <div className={cn(container, 'flex flex-wrap items-center gap-4 py-8')}>
        <a href="/" aria-label="visual-check home" className="flex rounded-sm">
          <Logo size="sm" />
        </a>
        <p className="grow basis-1/3 text-muted type-small">visual-check is open source under the MIT licence.</p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-4 type-small">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={footerLink}>
                  {link.label}
                </a>
              </li>
            ))}
            <li className="not-in-data-analytics:hidden">
              <CookieSettingsButton className={footerLink} />
            </li>
          </ul>
        </nav>
        <ThemeToggle className="ml-auto" />
      </div>
    </footer>
  )
}
