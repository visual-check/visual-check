import type { Meta, StoryObj } from '@storybook/react-vite'
import { foundationTokens } from './design-tokens'
import { TokenSample } from './token-sample'

const shadows = foundationTokens.shadows()

/**
 * A raised box for each `--shadow-*` token, with its name, its value in the theme on show and its usage note.
 */
function ShadowSamples() {
  return (
    <div className="grid gap-12 p-6 md:grid-cols-2">
      {shadows.map((token) => (
        <TokenSample key={token.name} token={token}>
          <span
            className="block h-control-lg w-24 flex-none rounded-lg bg-raised"
            style={{
              boxShadow: `var(${token.name})`, // taste-skill-ignore: the story documents the shadow tokens, at rest.
            }}
          />
        </TokenSample>
      ))}
    </div>
  )
}

const meta = {
  title: 'Foundations/Shadows',
  component: ShadowSamples,
} satisfies Meta<typeof ShadowSamples>

export default meta

type Story = StoryObj<typeof meta>

/**
 * `--shadow-register`, the plates out of register, and `--shadow-raised`, which lifts menus.
 */
export const Default: Story = {}
