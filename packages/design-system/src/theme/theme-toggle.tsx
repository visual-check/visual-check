import { IconButton } from '../button/button'
import { ThemeIcon } from '../icons/icons'
import { ThemeSwitch } from './theme-switch'

/**
 * The theme toggle: an icon button that switches between light and dark. Rendered on the server; only
 * `ThemeSwitch`'s few lines run in the browser.
 * @public
 */
export function ThemeToggle({
  className,
}: {
  /**
   * Extra classes, such as a margin.
   */
  className?: string
}) {
  return (
    <IconButton asChild aria-label="Switch theme" className={className}>
      <ThemeSwitch>
        <ThemeIcon />
      </ThemeSwitch>
    </IconButton>
  )
}
