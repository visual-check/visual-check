import { Button, type ButtonProps, IconButton } from '@visual-check/design-system/button'
import {
  CodeBlock,
  CommandBlock,
  CommandCopyButton,
  InlineCode,
  PackageManagerCommand,
  Prompt,
  Tone,
} from '@visual-check/design-system/code-block'
import {
  ArrowIcon,
  CheckIcon,
  CopyIcon,
  GitHubIcon,
  PauseIcon,
  PlayIcon,
  ReplayIcon,
  ThemeIcon,
} from '@visual-check/design-system/icons'
import { Logo } from '@visual-check/design-system/logo'
import { PackageManagerTabs } from '@visual-check/design-system/package-manager-tabs'
import { ColourBar, CropMarks, MarginNote, RegistrationMark } from '@visual-check/design-system/print-marks'
import { BadgeRow, StatusBadge } from '@visual-check/design-system/status-badge'
import { textLink } from '@visual-check/design-system/text-link'
import { ThemeToggle } from '@visual-check/design-system/theme-toggle'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { SampleTerminal } from '@/landing/scenes/sample-terminal/sample-terminal'

// A page to check each component against its design-system preview, in light and in dark. Never linked, never in
// the sitemap, never indexed.
export const metadata: Metadata = {
  title: 'Design system',
  robots: { index: false, follow: false },
  alternates: { canonical: '/design-system' },
}

const weights = ['primary', 'accent', 'secondary', 'ghost'] as const
const sizes = ['sm', 'default', 'lg'] as const
const states = [
  { name: 'rest', className: '' },
  { name: 'is-hover', className: 'is-hover' },
  { name: 'is-active', className: 'is-hover is-active' },
] as const

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="type-h2">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function Caption({ children }: { children: ReactNode }) {
  return <p className="mt-6 mb-2 text-muted type-label">{children}</p>
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-4">{children}</div>
}

function StateRow({ className }: { className: string }) {
  return (
    <Row>
      {weights.map((weight) =>
        sizes.map((size) => (
          <WeightButton key={`${weight}-${size}`} variant={weight} size={size} className={className} />
        )),
      )}
      <IconButton aria-label="Theme" className={className}>
        <ThemeIcon />
      </IconButton>
      <IconButton aria-label="GitHub" className={className}>
        <GitHubIcon />
      </IconButton>
    </Row>
  )
}

function WeightButton({ variant, size, className }: Pick<ButtonProps, 'variant' | 'size'> & { className: string }) {
  return (
    <Button arrow variant={variant} size={size} className={className}>
      {variant} {size}
    </Button>
  )
}

export default function DesignSystemPage() {
  return (
    <main id="main" className="mx-auto max-w-container px-6 py-12 md:px-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="type-h1">Design system</h1>
        <ThemeToggle />
      </div>
      <p className="mt-2 text-muted type-body">
        Each component next to its design-system preview should look the same, in light and in dark.
      </p>

      <Section title="Button">
        <Row>
          <Button asChild arrow size="lg">
            <a href="#main">Get started</a>
          </Button>
          <Button asChild variant="accent" size="lg">
            <a href="#main">Try it on your Storybook</a>
          </Button>
          <Button asChild variant="secondary" size="lg">
            <a href="#main">View on GitHub</a>
          </Button>
          <Button variant="ghost" size="lg">
            Read the docs
          </Button>
        </Row>
        <div className="mt-6">
          <Row>
            <Button size="sm">
              <CopyIcon />
              Copy
            </Button>
            <Button variant="secondary" size="sm">
              Next page
            </Button>
            <Button disabled variant="secondary" size="sm">
              Disabled
            </Button>
            <ThemeToggle />
          </Row>
        </div>
        {states.map((state) => (
          <div key={state.name}>
            <Caption>{state.name}</Caption>
            <StateRow className={state.className} />
          </div>
        ))}
      </Section>

      <Section title="Package-manager tabs">
        <PackageManagerTabs />
        <div className="mt-4 grid items-start gap-6 md:grid-cols-2">
          <CommandBlock register action="init" title="terminal" />
          <div className="grid gap-4">
            <CommandBlock action="check" title="Check every story" />
            <CommandBlock action="update" title="Approve the changes" />
          </div>
        </div>
        <p className="mt-6 type-body">
          Run{' '}
          <InlineCode>
            <PackageManagerCommand action="check" />
          </InlineCode>{' '}
          before you push.
        </p>
        <Caption>a second picker follows the first</Caption>
        <PackageManagerTabs />
      </Section>

      <Section title="StatusBadge">
        <BadgeRow>
          <StatusBadge status="passed" />
          <StatusBadge status="changed" />
          <StatusBadge status="missing" />
          <StatusBadge status="flaky" />
          <StatusBadge status="failed" />
          <StatusBadge status="orphan" />
        </BadgeRow>
        <Caption>run summary</Caption>
        <BadgeRow>
          <StatusBadge status="passed" count={412} />
          <StatusBadge status="changed" count={3} />
          <StatusBadge status="missing" count={1} />
          <StatusBadge status="orphan" count={2}>
            orphans
          </StatusBadge>
        </BadgeRow>
      </Section>

      <Section title="CodeBlock">
        <div className="grid items-start gap-6 md:grid-cols-2">
          <CodeBlock
            register
            title="terminal"
            copyText={'npx visual-check init\nnpx visual-check update\nnpx visual-check test'}
            copyLabel="Copy the commands"
          >
            <Prompt />
            {'npx visual-check init\n'}
            <Prompt />
            {'npx visual-check update\n'}
            <Prompt />
            {'npx visual-check test\n'}
            <Tone tone="comment">{'  412 passed · '}</Tone>
            <Tone tone="keyword">3 changed</Tone>
            <Tone tone="comment"> · 0 missing</Tone>
          </CodeBlock>
          <CodeBlock
            title="Button.stories.tsx"
            copyText={"export const Primary = {\n  parameters: visualCheck({ modes: ['phone'] }),\n};"}
          >
            <Tone tone="keyword">export const</Tone>
            {' Primary = {\n  parameters: visualCheck({ modes: ['}
            <Tone tone="string">'phone'</Tone>
            {'] }),\n};'}
          </CodeBlock>
        </div>
        <p className="mt-6 type-body">
          Set <InlineCode>retries</InlineCode> to rerun a flaky snapshot before it fails.
        </p>
        <Caption>no bar</Caption>
        <CodeBlock>
          <Prompt />
          npx @visual-check/cli init
        </CodeBlock>
        <Caption>command type, and a note in the bar</Caption>
        <div className="grid items-start gap-6 md:grid-cols-2">
          <CommandBlock
            register
            action="init"
            title="Run once to set up visual-check in your repo."
            typeStyle="command"
          />
          <CodeBlock title={<PackageManagerCommand action="check" />} note="Example output">
            {'106 passed · '}
            <Tone tone="keyword">2 differs</Tone>
            {' · 11.4s'}
          </CodeBlock>
        </div>
        <Caption>command-lg type, no bar, and a copy button beside it</Caption>
        <div className="flex flex-wrap gap-3">
          <CommandBlock
            action="init"
            typeStyle="command-lg"
            className="w-full max-w-closing-command md:w-auto md:min-w-closing-command md:flex-1"
          />
          <CommandCopyButton action="init" />
        </div>
      </Section>

      <Section title="Link">
        <Row>
          <a href="#main" className={textLink}>
            See a real CI run
          </a>
          <a href="#main" className={`${textLink} is-hover`}>
            is-hover
          </a>
        </Row>
      </Section>

      <Section title="PrintMarks">
        <div className="relative grid gap-6 p-6">
          <CropMarks />
          <div className="grid grid-cols-3 items-center">
            <RegistrationMark className="col-start-2 justify-self-center" />
            <ColourBar className="justify-self-end" />
          </div>
          <MarginNote figure="259 of 260">
            hidden icons caught by counting anti-aliased pixels, against 118 when they're ignored.
          </MarginNote>
        </div>
        <Caption>margin notes side by side</Caption>
        <div className="grid gap-4 md:grid-cols-2">
          <MarginNote figure="10.8s">108 snapshots in real CI, a GitHub-hosted runner, 4 workers.</MarginNote>
          <MarginNote figure="80 ms">
            to a ready story with its own browser driver, instead of 170 ms with <InlineCode>run-server</InlineCode>.
          </MarginNote>
        </div>
      </Section>

      <Section title="Demo scene">
        <p className="mb-6 max-w-measure text-muted type-body">
          A sample scene on the real runtime. It plays once when half of it is in view, never loops, and shows its end
          state under reduced motion and without JavaScript.
        </p>
        <SampleTerminal />
      </Section>

      <Section title="Logo">
        <Row>
          <Logo />
          <Logo size="sm" />
        </Row>
      </Section>

      <Section title="Icons">
        <Row>
          <ArrowIcon />
          <CopyIcon />
          <CheckIcon />
          <GitHubIcon size="default" />
          <ThemeIcon size="default" />
          <ArrowIcon size="lg" />
          <CopyIcon size="lg" />
          <CheckIcon size="lg" />
          <GitHubIcon />
          <ThemeIcon />
          <PlayIcon />
          <PauseIcon />
          <ReplayIcon />
        </Row>
      </Section>
    </main>
  )
}
