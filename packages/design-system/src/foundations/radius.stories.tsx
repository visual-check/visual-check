import type { Meta, StoryObj } from '@storybook/react-vite'
import { foundationTokens } from './design-tokens'
import { TokenSample } from './token-sample'

const radii = foundationTokens.radii()

/**
 * A box with each radius token's corners, with its name, value and usage note.
 */
function RadiusSamples() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {radii.map((token) => (
        <TokenSample key={token.name} token={token}>
          <span
            className="block h-control-lg w-24 flex-none border border-strong bg-surface"
            style={{ borderRadius: `var(${token.name})` }}
          />
        </TokenSample>
      ))}
    </div>
  )
}

const meta = {
  title: 'Foundations/Radius',
  component: RadiusSamples,
} satisfies Meta<typeof RadiusSamples>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Every corner radius: `rounded-sm`, `rounded-md`, `rounded-lg` and `rounded-pill`.
 */
export const Default: Story = {}
