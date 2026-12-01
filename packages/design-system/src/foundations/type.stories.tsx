import type { Meta, StoryObj } from '@storybook/react-vite'
import { foundationTokens } from './design-tokens'
import { typeStyles } from './type-styles'

// The type styles' notes, by utility: `--text-h1`'s note is `type-h1`'s.
const notes = new Map(
  foundationTokens.typeStyles().map((token) => [token.name.replace('--text-', 'type-'), token.note]),
)

/**
 * A sample line in each type style, with the utility's name and the style's usage note.
 */
function TypeStyles() {
  return (
    <div className="grid gap-8">
      {typeStyles.map((utility) => (
        <div key={utility} className="grid gap-1">
          <code className="text-muted type-label">{utility}</code>
          <p className={`${utility} overflow-hidden text-ellipsis whitespace-nowrap`}>
            Catch the change before it ships
          </p>
          <p className="max-w-measure text-muted type-small">{notes.get(utility)}</p>
        </div>
      ))}
    </div>
  )
}

const meta = {
  title: 'Foundations/Type',
  component: TypeStyles,
} satisfies Meta<typeof TypeStyles>

export default meta

type Story = StoryObj<typeof meta>

/**
 * Every type style, from the hero heading down to a callout's glyph.
 */
export const Default: Story = {}
