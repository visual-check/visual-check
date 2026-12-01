import type { Meta, StoryObj } from '@storybook/react-vite'
import { foundationTokens } from './design-tokens'
import { tokenValue } from './token-value'

const spaces = foundationTokens.spaces()

/**
 * A bar as long as each space token, with its name, value and usage note.
 */
function SpaceScale() {
  return (
    <div className="grid gap-4">
      {spaces.map(({ name, note }) => (
        <div key={name} className="grid gap-1">
          <div className="flex items-center gap-4">
            <span className="block h-control-sm flex-none bg-brand-cyan" style={{ width: `var(${name})` }} />
            <code className="type-code">{name}</code>
            <span className="text-muted type-label">{tokenValue(name)}</span>
          </div>
          <p className="text-muted type-small">{note}</p>
        </div>
      ))}
    </div>
  )
}

const meta = {
  title: 'Foundations/Spacing',
  component: SpaceScale,
} satisfies Meta<typeof SpaceScale>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Every step of the space scale, which `p-N`, `m-N`, `gap-N` and the rest map to.
 */
export const Default: Story = {}
