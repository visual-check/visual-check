/**
 * The element at or around an event's `target` that `selector` matches, or `null` when the target is no element or
 * nothing around it matches. It is how a listener on a parent, or on the document, finds the control a click came
 * from.
 * @public
 */
export function closestToTarget(target: EventTarget | null, selector: string): Element | null {
  return target instanceof Element ? target.closest(selector) : null
}
