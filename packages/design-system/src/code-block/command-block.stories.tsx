import type { Meta, StoryObj } from '@storybook/react-vite'
import { PackageManagerTabs } from '../package-manager/package-manager-tabs'
import { CommandBlock, InlineCode, PackageManagerCommand } from './code-block'

const meta = {
  title: 'Components/CommandBlock',
  component: CommandBlock,
  args: { action: 'init', title: 'terminal' },
  render: () => (
    <div className="grid gap-4">
      <PackageManagerTabs />
      <div className="grid items-start gap-6 md:grid-cols-2">
        <CommandBlock register action="init" title="terminal" />
        <div className="grid gap-4">
          <CommandBlock action="check" title="Check every story" />
          <CommandBlock action="update" title="Approve the changes" />
        </div>
      </div>
      <p className="type-body">
        Run{' '}
        <InlineCode>
          <PackageManagerCommand action="check" />
        </InlineCode>{' '}
        before you push.
      </p>
    </div>
  ),
} satisfies Meta<typeof CommandBlock>

export default meta

type Story = StoryObj<typeof meta>

/**
 * The three commands, init, check and update, in blocks and in a sentence, under a package-manager picker, in npm's
 * form, the default. Choosing another package manager changes every command on the page.
 */
export const Npm: Story = {}

/**
 * The same commands in pnpm's form.
 */
export const Pnpm: Story = { parameters: { packageManager: 'pnpm' } }

/**
 * The same commands in Yarn's form.
 */
export const Yarn: Story = { parameters: { packageManager: 'yarn' } }

/**
 * The same commands in Bun's form.
 */
export const Bun: Story = { parameters: { packageManager: 'bun' } }
