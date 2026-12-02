import type { SearchResultItem } from 'fumadocs-core/search/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resultCount, settledSearches } from './settled-searches'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('settledSearches', () => {
  it('reports a search once the reader has left it for a second, and not the searches on the way', () => {
    const report = vi.fn()
    const searches = settledSearches(report)

    searches.result('t', 9)
    vi.advanceTimersByTime(300)
    searches.result('tol', 4)
    vi.advanceTimersByTime(999)

    expect(report).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)

    expect(report.mock.calls).toEqual([['tol', 4]])
  })

  it('reports the last search at once when flushed, as when the search closes, and only once', () => {
    const report = vi.fn()
    const searches = settledSearches(report)

    searches.result('modes', 2)
    searches.flush()
    vi.advanceTimersByTime(2000)
    searches.flush()

    expect(report.mock.calls).toEqual([['modes', 2]])
  })

  it('reports the same search only once in a row', () => {
    const report = vi.fn()
    const searches = settledSearches(report)

    searches.result('percy', 0)
    vi.advanceTimersByTime(1000)
    searches.result('percy', 0)
    vi.advanceTimersByTime(1000)
    searches.result('chromatic', 0)
    vi.advanceTimersByTime(1000)

    expect(report.mock.calls).toEqual([
      ['percy', 0],
      ['chromatic', 0],
    ])
  })

  it('reports nothing when nothing was searched', () => {
    const report = vi.fn()

    settledSearches(report).flush()

    expect(report).not.toHaveBeenCalled()
  })
})

describe('resultCount', () => {
  it("counts each result, and each of a table's rows", () => {
    const row = { id: 'r', type: 'text', url: '/docs', content: 'x', hastContent: { type: 'root', children: [] } }
    const items = [
      { ...row, id: 'a', type: 'page' },
      { ...row, id: 'b', type: 'heading' },
      { type: 'table', id: 'c', columns: 2, rows: [row, row] },
    ] as SearchResultItem[]

    expect(resultCount(items)).toBe(4)
    expect(resultCount([])).toBe(0)
  })
})
