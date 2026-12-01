/**
 * The element the head script marks: `<html>`.
 */
interface TabsRoot {
  getAttribute(name: string): string | null
  setAttribute(name: string, value: string): void
  removeAttribute(name: string): void
}

/**
 * Lets the landing page's tabs (`TabsIsland`) show one panel at a time from the first paint: marks `<html>` with
 * `data-tabs="wait"`, under which the app's site.css shows the tabs and keeps the panels' `hidden`. Without the mark,
 * every panel shows and the tabs hide, as without JavaScript. The island says `data-tabs="ready"` once it runs; if it
 * hasn't within `giveUpAfterMs`, the script removes the mark, so a page whose island never runs still shows every
 * panel. It runs as a string in the head, so it is self-contained.
 */
function markTabs(root: TabsRoot, giveUpAfterMs: number, schedule: (callback: () => void, ms: number) => unknown) {
  root.setAttribute('data-tabs', 'wait')
  schedule(() => {
    if (root.getAttribute('data-tabs') === 'wait') {
      root.removeAttribute('data-tabs')
    }
  }, giveUpAfterMs)
}

/**
 * The inline script for the root layout's `<head>`: it runs before the first paint. See `markTabs`.
 * @public
 */
export const tabsScript = `(${markTabs.toString()})(document.documentElement, 5000, setTimeout)`
