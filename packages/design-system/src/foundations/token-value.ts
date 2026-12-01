/**
 * A token's value on the page, in the theme `<html>` shows: what the browser computes for the custom property.
 */
export function tokenValue(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}
