import type { Meta, StoryObj } from '@storybook/react-vite'
import { foundationTokens } from './design-tokens'
import { TokenSample } from './token-sample'

// Every colour token: the light theme's rule declares them all, and the dark theme's overrides some. The shadows sit
// in the same rule; the Shadows story shows them.
const colours = foundationTokens.colours()

/**
 * A swatch for each colour token, with its name, its value in the theme on show and its usage note.
 */
function ColourSwatches() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {colours.map((token) => (
        <TokenSample key={token.name} token={token}>
          <span
            className="block size-icon-button flex-none rounded-md border border-subtle"
            style={{ background: `var(${token.name})` }}
          />
        </TokenSample>
      ))}
    </div>
  )
}

const meta = {
  title: 'Foundations/Colours',
  component: ColourSwatches,
} satisfies Meta<typeof ColourSwatches>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Every colour token, read from tokens.css. Switch the theme in the toolbar to see the dark values.
 */
export const Default: Story = {}
