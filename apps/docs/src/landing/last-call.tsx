import { Button } from '@/design-system/button'
import { CommandBlock } from '@/design-system/code-block'
import { Band } from './band'

/**
 * The page's end: the install command again, Get started and what it needs.
 * @public
 */
export function LastCall() {
  return (
    <Band id="try-it" tone="page" title="Try it on your Storybook.">
      <CommandBlock action="init" title="Set up in one command" className="md:w-1/2" />
      <Button asChild arrow variant="accent" size="lg" className="mt-6">
        <a href="/docs/getting-started">Get started</a>
      </Button>
      <p className="mt-4 text-muted type-small">Needs Node.js 22.17 or later and Docker.</p>
    </Band>
  )
}
