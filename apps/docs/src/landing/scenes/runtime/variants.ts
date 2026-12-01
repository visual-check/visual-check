/**
 * Shows one of a part's stacked variants. A picture renders every wording of a part that changes its words, such as a
 * status line, in one place, each a child with `data-variant`, and hides all but the one with `data-current`, so the
 * part never resizes. This gives the child named `name` `data-current` and takes it from the others; a name none has
 * hides them all.
 * @public
 */
export function showVariant(group: Element, name: string) {
  for (const variant of group.children) {
    if (variant.hasAttribute('data-variant')) {
      variant.toggleAttribute('data-current', variant.getAttribute('data-variant') === name)
    }
  }
}
