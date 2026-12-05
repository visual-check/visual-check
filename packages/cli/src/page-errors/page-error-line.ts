import type { PageError } from '../capture/driver/driver.js'

/**
 * The words each kind of page error is shown with.
 */
const kindWords: Record<PageError['kind'], string> = {
  'console.error': 'console.error',
  error: 'uncaught error',
  unhandledrejection: 'unhandled rejection',
  load: 'failed load',
}

/**
 * Gives a page error in one line, as `update` and `test` print it: its kind in words, such as `uncaught error`, the
 * first line of its text that isn't blank, as a stack trace spans several, and a load's network error or HTTP status
 * after a `·`. A text with no such line leaves the kind alone. Expected page errors are matched against it as well as
 * against the text, so a line copied from the output matches.
 *
 * @public
 */
export function pageErrorLineOf({ kind, text, loadError }: PageError): string {
  const firstLine = text.split(/\r?\n/).find((line) => line.trim() !== '')
  const status = loadError === undefined ? '' : ` · ${loadError}`

  return `${[kindWords[kind], ...(firstLine === undefined ? [] : [firstLine])].join(' ')}${status}`
}
