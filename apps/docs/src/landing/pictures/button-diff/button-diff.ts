/**
 * One line of a change, as a diff shows it: its number in the file and its text, indented as in the file.
 * @public
 */
export interface ChangedLine {
  /**
   * The line's number in the file.
   */
  number: number
  /**
   * The line before the change.
   */
  before: string
  /**
   * The line after the change.
   */
  after: string
  /**
   * The unchanged lines around it, with their numbers, which a diff shows for context.
   */
  context: { above: readonly (readonly [number, string])[]; below: readonly (readonly [number, string])[] }
}

/**
 * The line of `packages/design-system/src/button/button.tsx` the Button change (`buttonChange` in the landing data)
 * changes, with the lines around it, as the code review panel and the coding agent's edit show it. It quotes the
 * class names the change used, which only a picture writes out: the site's own code uses tokens only.
 * @public
 */
export const buttonDiff: ChangedLine = {
  number: 24,
  before: "        default: 'min-h-control px-4 py-button-pad-y type-ui',",
  after: "        default: 'min-h-control px-[20px] py-2 type-ui',",
  context: {
    above: [
      [22, '      size: {'],
      [23, "        sm: 'min-h-control-sm px-3 py-button-sm-pad-y type-ui-sm',"],
    ],
    below: [[25, "        lg: 'min-h-control-lg px-button-lg-pad-x py-3 type-ui-lg',"]],
  },
}
