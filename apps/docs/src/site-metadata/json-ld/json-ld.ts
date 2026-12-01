import { githubUrl, npmUrl, siteDescription, siteName, siteUrl } from '@/site-metadata/site/site'

/**
 * A schema.org object, written as a page's JSON-LD.
 * @public
 */
export type JsonLdData = Record<string, unknown>

/**
 * One question of a page's FAQ, with its answer as plain text.
 * @public
 */
export interface Faq {
  /**
   * The question, as the page shows it.
   */
  question: string
  /**
   * The answer, as the page shows it, in plain text.
   */
  answer: string
}

/**
 * The site as a schema.org `WebSite`, which gives search results the site's name. The home page emits it.
 * @public
 */
export function websiteJsonLd(): JsonLdData {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    url: `${siteUrl}/`,
  }
}

/**
 * visual-check as a schema.org `SoftwareApplication`: free, MIT, with its requirements, image, GitHub and npm. The
 * home page emits it, so search engines can show it as software.
 * @public
 */
export function softwareApplicationJsonLd(): JsonLdData {
  return {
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
  }
}

/**
 * A page's FAQ as a schema.org `FAQPage`. Build it from the same data the page renders, so the two always match.
 * @public
 */
export function faqPageJsonLd(faqs: Faq[]): JsonLdData {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }
}

/**
 * The text of a `<script type="application/ld+json">`: the data as JSON, with every `<` escaped, so no string in it
 * can close the script element.
 * @public
 */
export function jsonLdScriptContent(data: JsonLdData): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
