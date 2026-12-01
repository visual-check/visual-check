import { CodeBlock, InlineCode, Prompt } from '@/design-system/code-block'
import { Band } from './band'
import { ProductText } from './product-text'

/**
 * The agent skill `init` adds, and the line an agent runs.
 * @public
 */
export function Agent() {
  return (
    <Band id="agent" tone="page" title="Your coding agent can't see the UI.">
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <p className="text-muted type-body-lg">
          <InlineCode>init</InlineCode>
          <ProductText text=" adds an agent skill. After a UI change, your agent runs visual-check and tells you which stories changed. It updates baselines only when you ask." />
        </p>
        <CodeBlock title="What your agent runs">
          <Prompt />
          node .agents/skills/visual-check/scripts/run.mjs test
        </CodeBlock>
      </div>
    </Band>
  )
}
