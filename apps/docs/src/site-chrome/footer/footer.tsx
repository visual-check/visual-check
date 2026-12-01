import { cn } from '@visual-check/design-system/class-names'
import { container } from '@visual-check/design-system/container'
import { Logo } from '@visual-check/design-system/logo'
import { ThemeToggle } from '@visual-check/design-system/theme-toggle'
import { githubUrl, npmUrl } from '@/site-metadata/site/site'

const links = [
  { label: 'Docs', href: '/docs' },
  { label: 'GitHub', href: githubUrl },
  { label: 'npm', href: npmUrl },
]

/**
 * The site's footer, as prototype F's, on the `surface` ground so the grounds keep alternating after the last call:
 * the logo, the licence, links to the docs, GitHub and npm, and the theme toggle, which a keyboard reaches here as well
 * as in the header bar. On phones the licence takes the room beside the logo, and the links and the toggle wrap under
 * it.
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
                <a
                  href={link.href}
                  className="rounded-sm text-muted underline transition-fade hover-state:text-primary"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeToggle className="ml-auto" />
      </div>
    </footer>
  )
}
