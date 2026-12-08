/**
 * Lets a run's captures share the browser, and lets one capture have it to itself. A capture that asks to run alone
 * waits for the captures in flight to finish and holds back the ones that haven't started, then runs with no other
 * capture beside it. Captures that ask to run alone run one at a time, in the order they asked, before any held-back
 * capture starts again.
 *
 * @public
 */
export interface CaptureGate {
  /**
   * Runs `capture` beside the other shared captures, once no capture that asked to run alone is waiting or running.
   */
  shared: <T>(capture: () => Promise<T>) => Promise<T>
  /**
   * Runs `capture` with no other capture beside it, once the captures in flight have finished.
   */
  alone: <T>(capture: () => Promise<T>) => Promise<T>
}

/**
 * Makes a gate with no capture in flight.
 *
 * @public
 */
export function createCaptureGate(): CaptureGate {
  let sharedRunning = 0
  let aloneRunning = false
  const aloneWaiting: (() => void)[] = []
  const sharedWaiting: (() => void)[] = []

  const letNextIn = (): void => {
    if (aloneRunning) {
      return
    }

    if (aloneWaiting.length > 0) {
      if (sharedRunning === 0) {
        aloneRunning = true
        aloneWaiting.shift()?.()
      }

      return
    }

    sharedRunning += sharedWaiting.length

    for (const enter of sharedWaiting.splice(0)) {
      enter()
    }
  }

  return {
    async shared(capture) {
      if (aloneRunning || aloneWaiting.length > 0) {
        await new Promise<void>((enter) => {
          sharedWaiting.push(enter)
        })
      } else {
        sharedRunning += 1
      }

      try {
        return await capture()
      } finally {
        sharedRunning -= 1
        letNextIn()
      }
    },
    async alone(capture) {
      await new Promise<void>((enter) => {
        aloneWaiting.push(enter)
        letNextIn()
      })

      try {
        return await capture()
      } finally {
        aloneRunning = false
        letNextIn()
      }
    },
  }
}
