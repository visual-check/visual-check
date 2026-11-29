/**
 * How long each of a frame's two tasks lasts in a page without `requestAnimationFrame`, in ms.
 */
export const taskFrameMs = 16

/**
 * The source of a function, evaluated in the page as part of the page script, that gives `framesPassedBefore(count,
 * deadline)`. It takes what the page script kept at document start: the browser's own `setTimer` and `requestFrame`
 * (`undefined` in a page without `requestAnimationFrame`). `framesPassedBefore` lets `count` frames pass, one after
 * the other, and resolves true, or false as soon as `deadline`, a promise, settles first.
 *
 * A frame is two `requestFrame` callbacks, then a task, so a rendering update runs and the page logic it queues, such as
 * an `IntersectionObserver`'s callback, runs after it. In a page without `requestFrame`, or when asking for the first
 * callback throws, it's two tasks of 16 ms, and when only asking for the second throws, it's one callback, then two
 * tasks of 16 ms. A task that can't be scheduled ends the frame at once, so a frame never throws, in its callbacks
 * either, and never stays pending.
 */
export const framesFunction = `(context) => {
  const { setTimer, requestFrame } = context
  const passed = Symbol('passed')

  const frame = () =>
    new Promise((resolve) => {
      const task = (callback, ms) => {
        try {
          setTimer(callback, ms)
        } catch {
          resolve()
        }
      }
      const tasks = () => task(() => task(resolve, ${taskFrameMs}), ${taskFrameMs})
      const animationFrame = (callback) => {
        if (requestFrame === undefined) {
          tasks()
          return
        }
        try {
          requestFrame(callback)
        } catch {
          tasks()
        }
      }
      animationFrame(() => animationFrame(() => task(resolve, 0)))
    })

  return async (count, deadline) => {
    for (let frames = 0; frames < count; frames += 1) {
      if ((await Promise.race([frame().then(() => passed), deadline])) !== passed) {
        return false
      }
    }
    return true
  }
}`

/**
 * How long, in ms, the page's height must stay the same once the viewport was set again after the wait hook before
 * it's measured: longer than a typical debounced `resize` handler takes to answer, so the page's reaction lands first.
 */
const settleQuietMs = 200

/**
 * How long, in ms, the page's height is watched at most once the viewport was set again after the wait hook. A page
 * whose height still changes then is measured as it is.
 */
const settleCapMs = 1000

/**
 * The source of a function, evaluated in the page as part of the page script, that gives `heightSettledBefore(deadline)`.
 * It takes what the page script kept at document start: the browser's own `setTimer` and `clearTimer`, and the
 * `framesPassedBefore` that `framesFunction` gives. `heightSettledBefore` lets two frames pass, so the page's observers
 * and undebounced `resize` listeners react to the viewport, then reads the height of the document's scrolling element
 * after each frame until it has stayed the same for 200 ms, or for at most 1 s, and resolves true. It resolves false as
 * soon as `deadline`, a promise, settles first. A document it can't read counts as 0 px tall. It leaves no timer
 * behind.
 */
export const heightSettleFunction = `(context) => {
  const { setTimer, clearTimer, framesPassedBefore } = context

  const heightOf = () => {
    try {
      const root = document.scrollingElement ?? document.documentElement
      return root ? root.scrollHeight : 0
    } catch {
      return 0
    }
  }

  return async (deadline) => {
    if (!(await framesPassedBefore(2, deadline))) {
      return false
    }
    let quiet = false
    let capped = false
    let quietTimer
    const restartQuiet = () => {
      clearTimer(quietTimer)
      quietTimer = setTimer(() => {
        quiet = true
      }, ${settleQuietMs})
    }
    const capTimer = setTimer(() => {
      capped = true
    }, ${settleCapMs})
    try {
      let height = heightOf()
      restartQuiet()
      while (!quiet && !capped) {
        if (!(await framesPassedBefore(1, deadline))) {
          return false
        }
        const next = heightOf()
        if (next !== height) {
          height = next
          restartQuiet()
        }
      }
      return true
    } finally {
      clearTimer(quietTimer)
      clearTimer(capTimer)
    }
  }
}`
