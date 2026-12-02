import { CookieSettingsButton } from '@/site-chrome/cookie-settings/cookie-settings'
import { privacyPath } from '@/site-metadata/site/site'

/**
 * The site's links at the end of the docs sidebar, on phones in its drawer too: the privacy page and the "Cookie
 * settings" button, which the consent island wires up and shows only while PostHog runs. Fumadocs renders layout links
 * above the page tree; fumadocs.css moves them after it and gives them its sidebar items' look, by
 * `data-sidebar-site-links`. The privacy link is a plain `<a>`, so it loads the page in full (DESIGN.md › Docs pages).
 * @public
 */
export function SidebarSiteLinks() {
  return (
    <ul data-sidebar-site-links="">
      <li>
        <a href={privacyPath}>Privacy</a>
      </li>
      <li className="not-in-data-analytics:hidden">
        <CookieSettingsButton />
      </li>
    </ul>
  )
}
