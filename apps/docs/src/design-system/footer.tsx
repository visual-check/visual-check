import { githubUrl, npmUrl } from '../site-metadata/site'
import { cn } from './class-names'
import { container } from './container'
import { Logo } from './logo'
import { ThemeToggle } from './theme-toggle'

const links = [
  { label: 'Docs', href: '/docs' },
  { label: 'GitHub', href: githubUrl },
  { label: 'npm', href: npmUrl },
]

/**
 * The site's footer: the logo, links to the docs, GitHub and npm, the licence and the theme toggle, which a keyboard
 * reaches here as well as in the header bar.
 * @public
 */
export function Footer() {
  return (
    <footer className="border-subtle border-t bg-page">
      <div className={cn(container, 'flex flex-wrap items-center gap-x-8 gap-y-4 py-8')}>
        <a href="/" aria-label="visual-check home" className="flex rounded-sm">
          <Logo size="sm" />
        </a>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 type-ui">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="rounded-sm text-muted no-underline transition-fade hover-state:text-primary hover-state:underline"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-4 md:ml-auto">
          <p className="text-muted type-small">MIT licence</p>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  )
}
