// @vitest-environment happy-dom
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { macRun } from '@/landing/data/mac-run'
import { Compared } from '@/landing/sections/compared/compared'
import { Faq } from './faq'

/**
 * The FAQ as the page shows it by default: every command in npm's form, the others gone, as design-system.css hides
 * them.
 */
function renderFaq(): HTMLElement {
  const root = document.createElement('div')

  root.innerHTML = renderToStaticMarkup(<Faq />)

  for (const form of root.querySelectorAll('[data-pm-variant]:not([data-pm-variant="npm"])')) {
    form.remove()
  }

  return root
}

/**
 * Each question and its answer as the page shows them, the answer's paragraphs a space apart.
 */
function shown(root: HTMLElement) {
  return [...root.querySelectorAll('dl > div')].map((item) => ({
    question: item.querySelector('dt')?.textContent,
    answer: [...item.querySelectorAll('dd > p')].map((paragraph) => paragraph.textContent).join(' '),
  }))
}

/**
 * The FAQPage JSON-LD's questions and answers.
 */
function structured(root: HTMLElement) {
  const data = JSON.parse(root.querySelector('script[type="application/ld+json"]')?.textContent ?? '{}') as {
    mainEntity: { name: string; acceptedAnswer: { text: string } }[]
  }

  return data.mainEntity.map((entity) => ({ question: entity.name, answer: entity.acceptedAnswer.text }))
}

describe('the FAQ', () => {
  it("gives search engines exactly the questions and answers it shows, in the page's order", () => {
    const root = renderFaq()

    expect(shown(root)).toHaveLength(7)
    expect(structured(root)).toEqual(shown(root))
  })

  it("quotes the Mac's measured times from mac-run.ts", () => {
    const answer = shown(renderFaq()).find((item) => item.question?.includes('Apple silicon'))?.answer

    expect(answer).toContain(`checking ${macRun.passed} stories took ${macRun.amd64} seconds`)
    expect(answer).toContain(`writing their baselines took ${Math.round(macRun.amd64Update)} seconds`)
    expect(answer).toContain(
      `checking took ${macRun.arm64} seconds and writing the baselines ${Math.round(macRun.arm64Update)}.`,
    )
  })

  it('links the moving steps of the comparison, whose panels have those ids', () => {
    const faq = renderFaq()
    const compared = document.createElement('div')

    compared.innerHTML = renderToStaticMarkup(<Compared />)

    const targets = [...faq.querySelectorAll('dd a')].map((link) => link.getAttribute('href'))

    expect(targets).toEqual(['#compare-lost-pixel', '#compare-loki'])

    for (const target of targets) {
      expect(compared.querySelector(target ?? '')?.getAttribute('role')).toBe('tabpanel')
    }
  })
})
