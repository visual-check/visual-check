/**
 * The element the head script marks: `<html>`.
 */
interface MotionRoot {
  getAttribute(name: string): string | null
  setAttribute(name: string, value: string): void
  removeAttribute(name: string): void
}

/**
 * Lets demo scenes start in their start state: unless the reader asked for reduced motion, marks `<html>` with
 * `data-motion="play"`, under which the app's site.css hides each stage's content until its scene claims it. If the
 * scenes' runtime hasn't said `data-scenes="ready"` within `giveUpAfterMs`, it removes the mark, so the end states
 * show. It runs as a string in the head, so it is self-contained.
 */
function markMotion(
  root: MotionRoot,
  reduceMotion: boolean,
  giveUpAfterMs: number,
  schedule: (callback: () => void, ms: number) => unknown,
) {
  if (reduceMotion) {
    return
  }

  root.setAttribute('data-motion', 'play')
  schedule(() => {
    if (root.getAttribute('data-scenes') !== 'ready') {
      root.removeAttribute('data-motion')
    }
  }, giveUpAfterMs)
}

/**
 * The inline script for the root layout's `<head>`: it runs before the first paint. See `markMotion`.
 * @public
 */
export const motionScript = `(${markMotion.toString()})(document.documentElement, matchMedia('(prefers-reduced-motion: reduce)').matches, 5000, setTimeout)`
