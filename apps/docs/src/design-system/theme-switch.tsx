'use client'

import { useTheme } from 'next-themes'
import { type ComponentProps, useSyncExternalStore } from 'react'

const subscribeToNothing = () => () => {}

/**
 * The theme toggle's behaviour: a `<button>` that switches between light and dark, named for the theme it
 * switches to. Its look comes from `ThemeToggle`. It stays hidden, in place, until the page hydrates: before that it
 * would look operable and do nothing.
 */
export function ThemeSwitch({ 'aria-label': labelBeforeHydration, className, ...props }: ComponentProps<'button'>) {
  const { resolvedTheme, setTheme } = useTheme()
  // False on the server and while the page hydrates, when the theme isn't known yet, so the first render
  // matches the HTML. True from then on.
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  )
  const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      {...props}
      className={hydrated ? className : [className, 'invisible'].join(' ')}
      aria-label={hydrated ? `Switch to ${nextTheme} theme` : labelBeforeHydration}
      onClick={() => setTheme(nextTheme)}
    />
  )
}
