/**
 * The `innerHTML` accessor of the test DOM's elements, found up the element's prototypes.
 */
function innerHtmlOf(element: Element): PropertyDescriptor {
  for (
    let prototype = Object.getPrototypeOf(element);
    prototype !== null;
    prototype = Object.getPrototypeOf(prototype)
  ) {
    const descriptor = Object.getOwnPropertyDescriptor(prototype, 'innerHTML')

    if (descriptor !== undefined) {
      return descriptor
    }
  }

  throw new Error('The test DOM has no innerHTML')
}

/**
 * A stage in the test's DOM (happy-dom) that holds `markup`, the server's end state, with every markup written to its
 * `innerHTML` after that, in order: the scene runtime writes it to put the end state back.
 */
export function stageWith(markup: string): { stage: HTMLElement; markupWrites: string[] } {
  const stage = document.createElement('figure')
  const markupWrites: string[] = []

  stage.innerHTML = markup

  const { get, set } = innerHtmlOf(stage)

  Object.defineProperty(stage, 'innerHTML', {
    configurable: true,
    get() {
      return get?.call(stage)
    },
    set(next: string) {
      markupWrites.push(next)
      set?.call(stage, next)
    },
  })

  document.body.replaceChildren(stage)

  return { stage, markupWrites }
}
