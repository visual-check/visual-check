import { Button } from '../design-system/button'
import { cn } from '../design-system/class-names'
import { CodeBlock, InlineCode, Prompt } from '../design-system/code-block'
import { container } from '../design-system/container'
import { StatusBadge } from '../design-system/status-badge'
import { githubUrl } from '../site-metadata/site'

/**
 * The id of the hero's install command. The header bar slides down once it has scrolled past.
 * @public
 */
export const installCommandId = 'install'

/**
 * The command that installs and sets up visual-check.
 */
export const installCommand = 'npx @visual-check/cli init'

const proofs = [
  { figure: '10.8s', detail: '108 snapshots, real CI run' },
  { figure: 'Same pixels', detail: 'On Mac, Linux and Windows' },
  { figure: 'Free', detail: 'MIT licence, no account' },
]

/**
 * One plate of the art: the sample button's shape, in one plate's colour.
 */
function Plate({
  className,
}: {
  /**
   * The plate's colour, its label's colour and its position.
   */
  className: string
}) {
  return <span className={cn('block rounded-md px-8 py-4 type-h2 md:type-h1', className)}>Publish</span>
}

/**
 * The hero's art: a button printed twice, out of register. The cyan plate is its baseline, the magenta plate its
 * snapshot, and where they overlap the ink is solid, as in the logo. Static.
 */
function PlatesArt() {
  return (
    <figure className="flex flex-col gap-6 rounded-lg border border-subtle bg-surface p-6 lg:col-start-2 lg:row-start-1">
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-muted type-label">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="size-3 bg-brand-cyan" />
          baseline
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="size-3 bg-brand-magenta" />
          snapshot
        </span>
      </div>
      <div aria-hidden="true" className="grid flex-1 place-items-center py-6">
        {/* Multiplied, the magenta plate turns the overlap to ink and its label to cyan, as in the logo. */}
        <div className="relative isolate">
          <Plate className="bg-brand-cyan text-transparent" />
          <Plate className="absolute inset-0 translate-x-3 translate-y-3 bg-brand-magenta text-brand-paper mix-blend-multiply" />
        </div>
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-2 text-muted type-small">
        <StatusBadge status="changed" />
        312 pixels differ, 20 allowed
      </figcaption>
    </figure>
  )
}

/**
 * The first screen: what visual-check is, the install command, and proof.
 * @public
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="bg-page pt-6 pb-12 md:pt-12 md:pb-24">
      <div className={container}>
        {/* The eyebrow is part of the heading, so the heading names the product's category too. */}
        <h1 id="hero-title">
          <span className="block text-magenta type-label">Visual regression testing for Storybook</span>{' '}
          <span className="mt-3 block text-balance type-h1 md:type-display">
            See the UI changes code review misses.
          </span>
        </h1>
        <div className="mt-6 grid gap-x-12 gap-y-8 lg:grid-cols-2 lg:gap-y-12">
          <div className="min-w-0">
            <p className="text-muted type-body-lg">
              visual-check snapshots every story and shows what changed. Free and open source.
            </p>
            <CodeBlock
              register
              id={installCommandId}
              title="Run in your repo"
              copyText={installCommand}
              copyLabel="Copy the command"
              className="mt-6"
            >
              <Prompt />
              {installCommand}
            </CodeBlock>
            <p className="mt-2 text-muted type-small">
              Also <InlineCode>pnpm dlx</InlineCode>, <InlineCode>yarn dlx</InlineCode> or <InlineCode>bunx</InlineCode>
              .
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild arrow variant="accent" size="lg">
                <a href="/docs/getting-started">Get started</a>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <a href={githubUrl}>View on GitHub</a>
              </Button>
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-4 border-subtle border-t pt-6 md:gap-8 lg:col-span-2">
            {proofs.map((proof) => (
              <div key={proof.figure}>
                <dt className="type-h3 md:type-h2">{proof.figure}</dt>
                <dd className="mt-1 text-muted type-small">{proof.detail}</dd>
              </div>
            ))}
          </dl>
          <PlatesArt />
        </div>
      </div>
    </section>
  )
}
