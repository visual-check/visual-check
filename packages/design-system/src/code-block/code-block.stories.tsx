import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  CodeBlock,
  CommandBlock,
  CommandCopyButton,
  InlineCode,
  PackageManagerCommand,
  Prompt,
  Tone,
} from './code-block'

const meta = {
  title: 'Components/CodeBlock',
  component: CodeBlock,
} satisfies Meta<typeof CodeBlock>

export default meta

type Story = StoryObj<typeof meta>

/**
 * A terminal with a title, a copy button and the plates' register shadow, as a hero leads with it.
 */
export const Terminal: Story = {
  args: {
    register: true,
    title: 'terminal',
    copyText: 'npx @visual-check/cli init\nnpx @visual-check/cli update\nnpx @visual-check/cli test',
    copyLabel: 'Copy the commands',
    children: (
      <>
        <Prompt />
        {'npx @visual-check/cli init\n'}
        <Prompt />
        {'npx @visual-check/cli update\n'}
        <Prompt />
        {'npx @visual-check/cli test\n'}
        <Tone tone="comment">{'  412 passed · '}</Tone>
        <Tone tone="keyword">3 changed</Tone>
        <Tone tone="comment"> · 0 missing</Tone>
      </>
    ),
  },
}

/**
 * A file excerpt titled with the file's name, with each tone of code.
 */
export const File: Story = {
  args: {
    title: 'Button.stories.tsx',
    copyText: "export const Primary = {\n  parameters: visualCheck({ modes: ['phone'] }),\n};",
    children: (
      <>
        <Tone tone="keyword">export const</Tone>
        {' Primary = {\n  parameters: visualCheck({ modes: ['}
        <Tone tone="string">'phone'</Tone>
        {'] }),\n};'}
      </>
    ),
  },
}

/**
 * A block without a title has no bar, and so no copy button.
 */
export const WithoutBar: Story = {
  args: {
    children: (
      <>
        <Prompt />
        npx @visual-check/cli init
      </>
    ),
  },
}

/**
 * A note at the right of the bar, for a block of output that has nothing worth copying.
 */
export const WithNote: Story = {
  args: {
    title: <PackageManagerCommand action="check" />,
    note: 'Example output',
    children: (
      <>
        {'106 passed · '}
        <Tone tone="keyword">2 changed</Tone>
        {' · 11.4s'}
      </>
    ),
  },
}

/**
 * A command block in the `command` type style, as a hero sets its install command.
 */
export const Command: Story = {
  args: { children: null },
  render: () => (
    <CommandBlock register action="init" title="Run once to set up visual-check in your repo." typeStyle="command" />
  ),
}

/**
 * A command block in the `command-lg` type style without a bar, with a large copy button beside it, as a closing call
 * to action sets it.
 */
export const LargeCommandWithCopyButton: Story = {
  args: { children: null },
  render: () => (
    <div className="flex flex-wrap gap-3">
      <CommandBlock
        action="init"
        typeStyle="command-lg"
        className="w-full max-w-closing-command md:w-auto md:min-w-closing-command md:flex-1"
      />
      <CommandCopyButton action="init" />
    </div>
  ),
}

/**
 * Code inside a sentence, a little smaller than the text around it.
 */
export const Inline: Story = {
  args: { children: null },
  render: () => (
    <p className="type-body">
      Set <InlineCode>retries</InlineCode> to rerun a flaky snapshot before it fails.
    </p>
  ),
}
