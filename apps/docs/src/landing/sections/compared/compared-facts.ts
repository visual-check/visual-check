/**
 * What the comparison section says about other tools, as each tool's own pages stated it on `checkedOn`. A tool's
 * sources are the pages its facts come from: its pricing page and docs, its repository and the npm registry. The
 * section's own sentences repeat only what these pages say. Facts the research couldn't confirm are left out: Percy's
 * monthly-billed price, what Percy's free plan does at its limit, and when Chromatic's and Percy's agent tools came
 * out.
 */

/**
 * The day the facts were checked, as `YYYY-MM-DD`.
 */
export const checkedOn = '2026-11-30'

/**
 * A page a tool's facts were checked against.
 */
interface Source {
  /**
   * What the page is, such as "Pricing".
   */
  title: string
  /**
   * Its address.
   */
  url: string
  /**
   * The day it was checked, as `YYYY-MM-DD`, when that isn't `checkedOn`.
   */
  checkedOn?: string
}

/**
 * One tool the section compares, and the pages its facts come from.
 */
export interface Tool {
  /**
   * The tool's name, as the tool writes it.
   */
  name: string
  /**
   * The pages its facts come from, in the order the section lists them.
   */
  sources: readonly Source[]
}

/**
 * A hosted tool's plans: the free plan's monthly allowance and the cheapest paid plan.
 */
interface Plans {
  /**
   * What the tool counts and bills: Chromatic counts billed snapshots, where an unchanged story TurboSnap copies costs
   * 0.2 of one, and Percy and Argos count screenshots.
   */
  unit: 'billed snapshots' | 'screenshots'
  /**
   * How many the free plan takes each month.
   */
  free: number
  /**
   * Who the free plan is for, when the tool limits it, such as "one person".
   */
  freeFor?: string
  /**
   * What stops when the free plan's allowance is used up, such as "testing", when the tool says.
   */
  pausesAtLimit?: string
  /**
   * The cheapest paid plan.
   */
  entry: {
    /**
     * Its price in US dollars a month.
     */
    dollarsAMonth: number
    /**
     * How many it includes each month.
     */
    included: number
    /**
     * Whether the price is where it starts, as Argos bills by use.
     */
    from?: boolean
    /**
     * Whether the monthly price is billed once a year, the only price Percy shows.
     */
    billedYearly?: boolean
  }
}

/**
 * Chromatic: a hosted service that snapshots each story in its cloud and keeps the baselines there. The free plan
 * pauses review and testing at its limit; Starter bills extra snapshots. Firefox, Safari and Edge come with Starter and
 * above.
 */
export const chromatic = {
  name: 'Chromatic',
  plans: {
    unit: 'billed snapshots',
    free: 5_000,
    pausesAtLimit: 'testing',
    entry: { dollarsAMonth: 179, included: 35_000 },
  },
  browsers: { free: ['Chrome'], paid: ['Firefox', 'Safari', 'Edge'] },
  sources: [
    { title: 'Pricing', url: 'https://www.chromatic.com/pricing' },
    { title: 'Billing', url: 'https://www.chromatic.com/docs/billing/' },
    { title: 'Browsers', url: 'https://www.chromatic.com/docs/browsers/' },
    { title: 'Visual Tests addon', url: 'https://www.chromatic.com/docs/visual-tests-addon/' },
    { title: 'Quickstart', url: 'https://www.chromatic.com/docs/quickstart/', checkedOn: '2026-12-01' },
    { title: 'Branching and baselines', url: 'https://www.chromatic.com/docs/branching-and-baselines/' },
    { title: 'UI Review', url: 'https://www.chromatic.com/docs/review/' },
  ],
} as const

/**
 * Percy, BrowserStack's hosted service: the SDK sends each story's DOM to Percy, which renders it on its own
 * infrastructure, and approved builds become the baselines. Its pricing page shows the Desktop plan's price billed
 * annually only, and the free plan's build history.
 */
export const percy = {
  name: 'Percy',
  plans: { unit: 'screenshots', free: 5_000, entry: { dollarsAMonth: 199, included: 10_000, billedYearly: true } },
  freeBuildHistory: 'one month',
  browsers: { base: ['Chrome'], extra: ['Firefox', 'Edge', 'Safari'] },
  sources: [
    { title: 'Pricing', url: 'https://www.browserstack.com/pricing?product=percy' },
    { title: 'How the SDK works', url: 'https://www.browserstack.com/docs/percy/integrate/percy-sdk-workflow' },
    {
      title: 'Storybook setup',
      url: 'https://www.browserstack.com/docs/percy/storybook/getting-started/integrate-your-tests',
    },
    { title: '@percy/storybook', url: 'https://github.com/percy/percy-storybook', checkedOn: '2026-12-01' },
    { title: 'Browsers', url: 'https://www.browserstack.com/docs/percy/project-settings/cross-browser' },
    {
      title: 'Baselines',
      url: 'https://www.browserstack.com/docs/percy/visual-testing-workflows/baseline-management/git',
    },
    {
      title: 'Comments',
      url: 'https://www.browserstack.com/docs/percy/visual-testing-workflows/view-percy-build-results/comments',
    },
  ],
} as const

/**
 * Argos: MIT-licensed, run as a managed cloud service whose docs don't support hosting it yourself. It renders
 * nothing: it stores whatever your tests captured, in whatever browser they ran, and its Storybook plugin
 * (`@argos-ci/storybook`) captures every story through Storybook's Vitest addon. Hobby is for one person and pauses
 * uploads at its limit; Pro starts at $100 a month, billed by use.
 */
export const argos = {
  name: 'Argos',
  plans: {
    unit: 'screenshots',
    free: 5_000,
    freeFor: 'one person',
    pausesAtLimit: 'uploads',
    entry: { dollarsAMonth: 100, included: 35_000, from: true },
  },
  sources: [
    { title: 'Pricing', url: 'https://argos-ci.com/pricing' },
    { title: 'Overview', url: 'https://argos-ci.com/docs' },
    {
      title: 'Storybook quickstart',
      url: 'https://argos-ci.com/docs/quickstart/storybook-quickstart',
      checkedOn: '2026-12-01',
    },
    { title: 'Vitest quickstart', url: 'https://argos-ci.com/docs/quickstart/vitest-quickstart' },
    { title: 'Moving from Percy', url: 'https://argos-ci.com/docs/learn/how-to-guides/migrate-to-argos/from-percy' },
    { title: 'Reviewing a build', url: 'https://argos-ci.com/docs/learn/review-workflow/review-a-build' },
    { title: 'Repository', url: 'https://github.com/argos-ci/argos' },
  ],
} as const

/**
 * Lost Pixel: sunset when its team joined Figma, announced on `sunsetOn`. Its repository is archived, and its last
 * release, v3.22.0, came out on `lastReleaseOn`.
 */
export const lostPixel = {
  name: 'Lost Pixel',
  sunsetOn: '2026-04-22',
  sunsetBecause: 'its team joined Figma',
  repository: 'archived',
  lastReleaseOn: '2024-11-14',
  sources: [
    { title: 'The sunset announcement', url: 'https://lost-pixel.com/blog/lost-pixel-team-is-joining-figma' },
    { title: 'Repository', url: 'https://github.com/lost-pixel/lost-pixel' },
    { title: 'Releases', url: 'https://github.com/lost-pixel/lost-pixel/releases' },
  ],
} as const

/**
 * Loki: its last release, v0.35.1, came out on `lastReleaseOn`, and its npm package's peer range for
 * `@storybook/react` is `^5 || ^6 || ^7 || ^8`. Its recommended browser is Chrome in Docker.
 */
export const loki = {
  name: 'Loki',
  lastReleaseOn: '2024-08-27',
  storybooks: { oldest: 5, newest: 8 },
  sources: [
    { title: 'Repository', url: 'https://github.com/oblador/loki' },
    { title: 'Releases', url: 'https://github.com/oblador/loki/releases' },
    { title: 'npm package', url: 'https://www.npmjs.com/package/loki' },
  ],
} as const

/**
 * Playwright's `toHaveScreenshot` and Vitest's `toMatchScreenshot`, which came with `vitestSince`: assertions inside
 * tests you write, whose baselines are named per browser and operating system. Both are open source, Playwright under
 * Apache 2.0 and Vitest under MIT. They run Chromium, and Firefox or WebKit too.
 */
export const playwrightAndVitest = {
  name: 'Playwright and Vitest',
  vitestSince: 4,
  browsers: { base: ['Chromium'], extra: ['Firefox', 'WebKit'] },
  sources: [
    { title: 'Playwright screenshots', url: 'https://playwright.dev/docs/test-snapshots' },
    { title: 'Vitest screenshots', url: 'https://vitest.dev/guide/browser/visual-regression-testing' },
    { title: 'Vitest 4', url: 'https://vitest.dev/blog/vitest-4' },
    { title: 'Playwright on npm', url: 'https://www.npmjs.com/package/playwright', checkedOn: '2026-12-01' },
    { title: 'Vitest on npm', url: 'https://www.npmjs.com/package/vitest', checkedOn: '2026-12-01' },
  ],
} as const

/**
 * A count as the page writes it, such as "35,000".
 */
export function countText(count: number): string {
  return new Intl.NumberFormat('en-GB').format(count)
}

/**
 * A hosted tool's plans in one phrase, the free allowance first, such as "5,000 billed snapshots a month free, then
 * $179 a month for 35,000".
 */
export function plansText({ unit, free, freeFor, entry }: Plans): string {
  const freePlan = `${countText(free)} ${unit} a month free${freeFor === undefined ? '' : ` for ${freeFor}`}`
  const price = `${entry.from ? 'from ' : ''}$${countText(entry.dollarsAMonth)} a month`
  const billed = entry.billedYearly ? ', billed yearly' : ''

  return `${freePlan}, then ${price} for ${countText(entry.included)}${billed}`
}

/**
 * Writes a `YYYY-MM-DD` day with the given parts, in British English.
 */
function dateText(day: string, parts: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-GB', { ...parts, timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`))
}

/**
 * A `YYYY-MM-DD` day as the page writes it, such as "30 November 2026".
 */
export function dayText(day: string): string {
  return dateText(day, { day: 'numeric', month: 'long', year: 'numeric' })
}

/**
 * The month of a `YYYY-MM-DD` day as the page writes it, such as "November 2026".
 */
export function monthText(day: string): string {
  return dateText(day, { month: 'long', year: 'numeric' })
}

/**
 * The year of a `YYYY-MM-DD` day, such as "2026".
 */
export function yearText(day: string): string {
  return dateText(day, { year: 'numeric' })
}

/**
 * Names in a sentence, joined with "and" by default, "Chrome, Firefox, Edge and Safari", or with "or".
 * @public
 */
export function listText(names: readonly string[], joiner: 'and' | 'or' = 'and'): string {
  return new Intl.ListFormat('en-GB', { type: joiner === 'and' ? 'conjunction' : 'disjunction' }).format(names)
}
