import type { ReactNode } from 'react'
import type { DesignToken } from './design-tokens'
import { tokenValue } from './token-value'

/**
 * A token beside a sample of it: its name, its value in the theme on show and its usage note.
 */
export function TokenSample({
  token,
  children,
}: {
  /**
   * The token.
   */
  token: DesignToken
  /**
   * The sample, such as a swatch of the colour.
   */
  children: ReactNode
}) {
  return (
    <div className="flex items-start gap-4">
      {children}
      <div className="grid gap-1">
        <code className="type-code">{token.name}</code>
        <span className="text-muted type-label">{tokenValue(token.name)}</span>
        <p className="text-muted type-small">{token.note}</p>
      </div>
    </div>
  )
}
