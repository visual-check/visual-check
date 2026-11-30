/**
 * A stand-in for a Text node.
 */
export interface FakeText {
  readonly nodeType: 3
  data: string
  appendData(text: string): void
}

/**
 * A stand-in for an element on a stage: just what the scene controller, its timeline and the runtime touch.
 */
export interface FakeElement {
  readonly nodeType: 1
  innerHTML: string
  /**
   * The text of the element's Text nodes, in order.
   */
  readonly textContent: string
  readonly lastChild: FakeText | FakeElement | null
  lastElementChild: FakeElement | null
  /**
   * The element's child nodes that `append` added.
   */
  readonly childNodes: (FakeText | FakeElement)[]
  /**
   * The markup `insertAdjacentHTML` appended, in order.
   */
  readonly added: string[]
  /**
   * The element's attributes.
   */
  readonly attributes: Map<string, string>
  /**
   * What `querySelector` finds, by selector.
   */
  readonly found: Map<string, FakeElement>
  /**
   * Every markup written to `innerHTML`, in order.
   */
  readonly markupWrites: string[]
  /**
   * The element's box. Asking for it makes a browser compute the styles.
   */
  getBoundingClientRect(): { top: number }
  querySelector(selector: string): FakeElement | null
  querySelectorAll(selector: string): FakeElement[]
  insertAdjacentHTML(position: string, html: string): void
  append(node: string | FakeText | FakeElement): void
  getAttribute(name: string): string | null
  setAttribute(name: string, value: string): void
  removeAttribute(name: string): void
}

/**
 * A fake Text node.
 */
function fakeText(data: string): FakeText {
  const text: FakeText = {
    nodeType: 3,
    data,
    appendData: (more) => {
      text.data += more
    },
  }

  return text
}

/**
 * A fake element that holds `markup`.
 */
export function fakeElement(markup = ''): FakeElement {
  let current = markup
  const element: FakeElement = {
    nodeType: 1,
    lastElementChild: null,
    childNodes: [],
    added: [],
    attributes: new Map(),
    found: new Map(),
    markupWrites: [],
    get innerHTML() {
      return current
    },
    set innerHTML(next: string) {
      current = next
      element.markupWrites.push(next)
    },
    get textContent() {
      return element.childNodes.map((node) => (node.nodeType === 3 ? node.data : node.textContent)).join('')
    },
    get lastChild() {
      return element.childNodes.at(-1) ?? null
    },
    getBoundingClientRect: () => ({ top: 0 }),
    querySelector: (selector) => element.found.get(selector) ?? null,
    querySelectorAll: (selector) => {
      const found = element.found.get(selector)

      return found === undefined ? [] : [found]
    },
    insertAdjacentHTML: (_position, html) => {
      element.added.push(html)

      // Markup without a tag adds no element.
      if (html.includes('<')) {
        element.lastElementChild = fakeElement(html)
      }
    },
    append: (node) => {
      element.childNodes.push(typeof node === 'string' ? fakeText(node) : node)
    },
    getAttribute: (name) => element.attributes.get(name) ?? null,
    setAttribute: (name, value) => {
      element.attributes.set(name, value)
    },
    removeAttribute: (name) => {
      element.attributes.delete(name)
    },
  }

  return element
}

/**
 * A stage that holds `markup`, the server's end state, with the given elements in it by selector.
 */
export function fakeStage(markup: string, elements: Record<string, FakeElement> = {}) {
  const stage = fakeElement(markup)

  for (const [selector, element] of Object.entries(elements)) {
    stage.found.set(selector, element)
  }

  return { fake: stage, stage: stage as unknown as HTMLElement }
}

/**
 * The fake behind an element a timeline returned.
 */
export function fakeOf(element: Element): FakeElement {
  return element as unknown as FakeElement
}
