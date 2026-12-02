import { describe, expect, it } from 'vitest'
import { codeCopied, docsSearched, feedbackTextLimit, pageFeedback, pageNotFound } from './events'

describe('codeCopied', () => {
  it('keeps the copied text without the space around it, with its package manager and page', () => {
    expect(codeCopied('  pnpm dlx @visual-check/cli init\n', 'pnpm', '/docs/getting-started')).toEqual({
      name: 'code_copied',
      properties: { text: 'pnpm dlx @visual-check/cli init', package_manager: 'pnpm', path: '/docs/getting-started' },
    })
  })

  it('cuts a long code block to 500 characters', () => {
    const event = codeCopied('x'.repeat(800), null, '/')

    expect(event.properties).toMatchObject({ text: 'x'.repeat(500), package_manager: null })
  })
})

describe('docsSearched', () => {
  it('records the query and how many results it found', () => {
    expect(docsSearched(' tolerance ', 3)).toEqual({
      name: 'docs_searched',
      properties: { query: 'tolerance', result_count: 3, found_nothing: false },
    })
  })

  it('marks a search that found nothing', () => {
    expect(docsSearched('percy', 0)?.properties).toMatchObject({ result_count: 0, found_nothing: true })
  })

  it('cuts a long query to 200 characters', () => {
    expect(docsSearched('q'.repeat(300), 1)?.properties).toMatchObject({ query: 'q'.repeat(200) })
  })

  it.each([[''], ['   ']])('sends nothing for an empty search (%j)', (query) => {
    expect(docsSearched(query, 0)).toBeNull()
  })
})

describe('pageNotFound', () => {
  it('records the path asked for and the page that sent the reader', () => {
    expect(pageNotFound('/docs/ci', 'https://github.com/')).toEqual({
      name: 'page_not_found',
      properties: { path: '/docs/ci', referrer: 'https://github.com/' },
    })
  })
})

describe('pageFeedback', () => {
  it.each([true, false])('records a Yes or a No (helpful: %j)', (helpful) => {
    expect(pageFeedback({ kind: 'helpful', helpful }, '/docs/modes')).toEqual({
      name: 'page_helpful_answered',
      properties: { helpful, path: '/docs/modes' },
    })
  })

  it('records what the reader wrote, without the space around it', () => {
    expect(pageFeedback({ kind: 'text', text: '  How to run it in CI \n' }, '/docs/modes')).toEqual({
      name: 'page_feedback_sent',
      properties: { text: 'How to run it in CI', path: '/docs/modes' },
    })
  })

  it('cuts a text to the form’s limit', () => {
    expect(pageFeedback({ kind: 'text', text: 'a'.repeat(1500) }, '/docs')?.properties).toMatchObject({
      text: 'a'.repeat(feedbackTextLimit),
    })
  })

  it.each([[''], [' \n ']])('sends nothing for an empty text (%j)', (text) => {
    expect(pageFeedback({ kind: 'text', text }, '/docs')).toBeNull()
  })
})
