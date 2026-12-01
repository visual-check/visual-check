import { describe, expect, it } from 'vitest'
import { githubUrl, npmUrl, siteDescription, siteName, siteUrl } from '@/site-metadata/site/site'
import { faqPageJsonLd, jsonLdScriptContent, softwareApplicationJsonLd, websiteJsonLd } from './json-ld'

describe('websiteJsonLd', () => {
  it('names the site and gives its address', () => {
    expect(websiteJsonLd()).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'visual-check',
      url: `${siteUrl}/`,
    })
  })
})

describe('softwareApplicationJsonLd', () => {
  it('describes visual-check as a free developer application', () => {
    expect(softwareApplicationJsonLd()).toEqual({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: siteName,
      description: siteDescription,
      url: `${siteUrl}/`,
      image: `${siteUrl}/opengraph-image`,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'macOS, Linux, Windows',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      license: 'https://opensource.org/licenses/MIT',
      softwareRequirements: 'Node.js 22.17 or later, Docker',
      sameAs: [githubUrl, npmUrl],
    })
  })
})

describe('faqPageJsonLd', () => {
  it('makes each question a Question with its answer', () => {
    expect(
      faqPageJsonLd([
        { question: 'Do I need Docker?', answer: 'Yes.' },
        { question: 'What does it cost?', answer: 'Nothing.' },
      ]),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Do I need Docker?',
          acceptedAnswer: { '@type': 'Answer', text: 'Yes.' },
        },
        {
          '@type': 'Question',
          name: 'What does it cost?',
          acceptedAnswer: { '@type': 'Answer', text: 'Nothing.' },
        },
      ],
    })
  })
})

describe('jsonLdScriptContent', () => {
  it('serialises the data as JSON', () => {
    expect(JSON.parse(jsonLdScriptContent({ '@type': 'Thing', name: 'a & b' }))).toEqual({
      '@type': 'Thing',
      name: 'a & b',
    })
  })

  it('escapes every < so a string cannot close the script element', () => {
    const content = jsonLdScriptContent({ name: '</script><script>alert(1)</script>' })

    expect(content).not.toContain('<')
    expect(JSON.parse(content)).toEqual({ name: '</script><script>alert(1)</script>' })
  })
})
