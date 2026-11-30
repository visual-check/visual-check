import { CodeBlock, Prompt, Tone } from '../design-system/code-block'
import { BadgeRow, StatusBadge } from '../design-system/status-badge'
import { Band } from './band'

/**
 * What code review shows next to what visual-check shows, for the same one-line change. The output is the CLI's
 * `test` live reporter, trimmed to its failing lines and counts: its header names the version, which every release
 * would date.
 * @public
 */
export function Problem() {
  return (
    <Band
      id="problem"
      tone="surface"
      title="Code review shows the code, not the pixels."
      lead="A one-line change to a shared token can move dozens of stories."
    >
      <div className="grid gap-12 lg:grid-cols-5 lg:gap-8">
        <div className="min-w-0 lg:col-span-2">
          <h3 className="type-h3">What code review shows</h3>
          <CodeBlock title="button.css" className="mt-4">
            {' .button {\n'}
            <Tone tone="comment">{'-  gap: var(--space-2);\n'}</Tone>
            <Tone tone="keyword">{'+  gap: var(--space-3);\n'}</Tone>
            {' }'}
          </CodeBlock>
          <BadgeRow className="mt-4">
            <StatusBadge status="passed">approved</StatusBadge>
          </BadgeRow>
        </div>
        <div className="min-w-0 lg:col-span-3">
          <h3 className="type-h3">What visual-check shows</h3>
          <CodeBlock title="terminal" className="mt-4">
            <Prompt />
            {'npx visual-check test\n'}
            <Tone tone="keyword">✗</Tone>
            {' web  components-button--default  '}
            <Tone tone="keyword">{'differs: 312 differ, 20 allowed\n'}</Tone>
            <Tone tone="keyword">✗</Tone>
            {' web  components-modal--default  '}
            <Tone tone="keyword">{'differs: 1904 differ, 20 allowed\n'}</Tone>
            {'106 passed · '}
            <Tone tone="keyword">2 differs</Tone>
            {' · 11.4s'}
          </CodeBlock>
          <BadgeRow className="mt-4">
            <StatusBadge status="passed" count={106} />
            <StatusBadge status="changed" count={2} />
          </BadgeRow>
        </div>
      </div>
    </Band>
  )
}
