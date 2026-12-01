/**
 * The landing page's tabs, from prototype F's demo tabs: a tab is a name over a line of detail, raised on hover and
 * when selected, with a bar under the one selected. A section adds the row's own layout, such as its columns.
 * @public
 */
export const tabLook = {
  /**
   * A tab. `aria-selected` marks the one selected.
   */
  tab: 'relative grid cursor-pointer content-start gap-1 overflow-hidden rounded-md px-3 py-button-pad-y text-left text-primary transition-fade after:absolute after:inset-x-0 after:bottom-0 after:h-underline-strong after:bg-text-primary after:opacity-0 hover-state:bg-raised aria-selected:bg-raised aria-selected:after:opacity-100 md:px-4 md:py-3',
  /**
   * A tab's name.
   */
  name: 'type-nav-link',
  /**
   * The line under it.
   */
  detail: 'text-muted type-small',
}
