import { Button } from '../design-system/button'
import { CodeBlock, Prompt } from '../design-system/code-block'
import { Band } from './band'
import { installCommand } from './hero'

/**
 * The page's end: the install command again, Get started and what it needs.
 * @public
 */
export function LastCall() {
  return (
    <Band id="try-it" tone="surface" title="Try it on your Storybook.">
      <CodeBlock title="Run in your repo" copyText={installCommand} copyLabel="Copy the command" className="md:w-1/2">
        <Prompt />
        {installCommand}
      </CodeBlock>
      <Button asChild arrow variant="accent" size="lg" className="mt-6">
        <a href="/docs/getting-started">Get started</a>
      </Button>
      <p className="mt-4 text-muted type-small">Needs Node 22.17 or later and Docker.</p>
    </Band>
  )
}
