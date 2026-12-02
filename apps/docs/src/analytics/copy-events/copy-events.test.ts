// @vitest-environment happy-dom
import { copiedEvent } from '@visual-check/design-system/copy-button'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { SiteEvent } from '@/analytics/events/events'
import { startCopyEvents } from './copy-events'

let sent: SiteEvent[] = []
let stop: () => void = () => {}

beforeEach(() => {
  sent = []
  history.replaceState(null, '', '/docs/getting-started')
  document.body.innerHTML = `
    <button type="button" id="landing-copy">copy</button>
    <div>
      <div role="tablist">
        <button type="button" role="tab" aria-selected="false">npm</button>
        <button type="button" role="tab" aria-selected="true"><div></div>pnpm</button>
      </div>
      <div role="tabpanel">
        <figure class="shiki">
          <div><button type="button" id="tab-copy"><svg></svg><span>Copy code</span></button></div>
          <div><pre><code><span class="line">pnpm dlx @visual-check/cli init</span></code></pre></div>
        </figure>
      </div>
    </div>
    <figure class="shiki">
      <div><button type="button" id="block-copy"><span>Copy code</span></button></div>
      <div><pre><code><span class="line">export default visualCheck({})</span><span class="nd-copy-ignore">x</span><span class="line">// end</span></code></pre></div>
    </figure>
    <button type="button" id="other">Other</button>
  `
  stop = startCopyEvents((event) => sent.push(event))
})

afterEach(() => stop())

const click = (id: string) => (document.getElementById(id) as HTMLElement).click()

describe('startCopyEvents', () => {
  it("counts a design-system copy button's copy, with the text and package manager it copied", () => {
    document.getElementById('landing-copy')?.dispatchEvent(
      new CustomEvent(copiedEvent, {
        bubbles: true,
        detail: { text: 'bunx @visual-check/cli init', packageManager: 'bun' },
      }),
    )

    expect(sent).toEqual([
      {
        name: 'code_copied',
        properties: { text: 'bunx @visual-check/cli init', package_manager: 'bun', path: '/docs/getting-started' },
      },
    ])
  })

  it("counts Fumadocs' copy button in a package manager's tab, with the tab's package manager", () => {
    click('tab-copy')

    expect(sent).toEqual([
      {
        name: 'code_copied',
        properties: { text: 'pnpm dlx @visual-check/cli init', package_manager: 'pnpm', path: '/docs/getting-started' },
      },
    ])
  })

  it("counts Fumadocs' copy button in a plain code block, with the text Fumadocs copies", () => {
    click('block-copy')

    expect(sent.map((event) => event.properties)).toEqual([
      { text: 'export default visualCheck({})\n// end', package_manager: null, path: '/docs/getting-started' },
    ])
  })

  it('ignores other clicks', () => {
    click('other')
    document.querySelector('pre')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))

    expect(sent).toEqual([])
  })

  it('stops counting once stopped', () => {
    stop()
    click('block-copy')

    expect(sent).toEqual([])
  })
})
