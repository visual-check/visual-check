import { cn } from '@visual-check/design-system/class-names'
import { InlineCode, PackageManagerCommand } from '@visual-check/design-system/code-block'
import { textLink } from '@visual-check/design-system/text-link'
import type { ReactNode } from 'react'
import { supportedStorybooks } from '@/landing/data/storybook-versions'
import { Band } from '@/landing/sections/band/band'
import { ProductText } from '@/landing/sections/product-text/product-text'
import { tabLook } from '@/landing/tabs-island/tab-look'
import { TabsIsland } from '@/landing/tabs-island/tabs-island'
import {
  argos,
  checkedOn,
  chromatic,
  countText,
  dayText,
  listText,
  loki,
  lostPixel,
  monthText,
  percy,
  plansText,
  playwrightAndVitest,
  type Tool,
  yearText,
} from './compared-facts'

const sectionId = 'compare'

/**
 * When to choose the other tool, in a few points.
 */
interface Choose {
  /**
   * The heading over the points, such as "Choose Chromatic if…".
   */
  heading: string
  /**
   * The points, each a sentence or two.
   */
  points: readonly string[]
}

/**
 * For a tool that has stopped: what happened to it, and how to move to visual-check.
 */
interface Move {
  /**
   * The heading, such as "Moving from Loki".
   */
  heading: string
  /**
   * What happened, in a sentence or two.
   */
  happened: string
  /**
   * How to move: the words before the init command and the words after it.
   */
  steps: readonly [before: string, after: string]
}

/**
 * One tool in the picker: its tab, what it is, when to choose visual-check over it, and when to choose it instead or
 * how to move from it.
 */
interface Comparison {
  /**
   * The tool's name in ids, such as `chromatic`.
   */
  key: string
  /**
   * The tool and its sources.
   */
  tool: Tool
  /**
   * The tab's name, where the tool's is too long to fit on one line in a sixth of the row: the summary's.
   */
  tab?: string
  /**
   * The line under the tab's name, short enough to fit on one line in a sixth of the row.
   */
  detail: string
  /**
   * What the tool is, in one sentence.
   */
  what: string
  /**
   * When to choose visual-check over it.
   */
  ours: readonly string[]
  /**
   * When to choose it instead, or, for a tool that has stopped, how to move from it.
   */
  theirs: Choose | Move
  /**
   * Its column in the summary, which its panel shows beside visual-check's below `lg`. A tool that has stopped has
   * none.
   */
  column?: ToolColumn
}

/**
 * A tool's panel's ids: its tab's, its panel's, which a link can name, and its heading's.
 */
function ids(key: string) {
  const panel = `${sectionId}-${key}`

  return { tab: `${panel}-tab`, panel, heading: `${panel}-heading` }
}

/**
 * The init command in the reader's package manager, inside a sentence: inline code raised off the section's `surface`
 * ground, which never breaks at its spaces.
 */
function InitCommand() {
  return (
    <InlineCode className="whitespace-nowrap bg-raised">
      <PackageManagerCommand action="init" />
    </InlineCode>
  )
}

/**
 * The tools, in tab order: the hosted services, the projects that have stopped, then the test runners' assertions.
 * Every fact about a tool comes from compared-facts.ts, with its source, and visual-check's Storybook versions from
 * storybook-versions.ts. Each panel names a Storybook version once.
 */
const comparisons: readonly Comparison[] = [
  {
    key: 'chromatic',
    tool: chromatic,
    column: 'chromatic',
    detail: 'By the Storybook team',
    what: 'Chromatic is a hosted service, from the team behind Storybook, that snapshots your stories in its own cloud and bills by the number of snapshots.',
    ours: [
      `You’d rather not count snapshots. Chromatic’s free plan pauses ${chromatic.plans.pausesAtLimit} once you’ve used its ${countText(chromatic.plans.free)} ${chromatic.plans.unit} in a month, and visual-check has no limit because it runs on your own machines.`,
      'You want your baselines in your repo as PNG files, so every change to them shows in the pull request’s diff.',
      'You want checks that run without an account or an internet connection, on your laptop and in any CI that runs Docker.',
    ],
    theirs: {
      heading: 'Choose Chromatic if…',
      points: [
        'You want a hosted review app, where your team comments on snapshots and approves changes.',
        `You need ${listText(chromatic.browsers.paid)} as well as ${listText(chromatic.browsers.free)}. Chromatic adds them on its paid plans.`,
      ],
    },
  },
  {
    key: 'percy',
    tool: percy,
    column: 'percy',
    detail: 'Hosted, by BrowserStack',
    what: 'Percy is BrowserStack’s hosted service, which renders your stories on its own servers and bills by the number of screenshots.',
    ours: [
      `You’d rather pay nothing as your stories grow. Percy’s free plan takes ${countText(percy.plans.free)} ${percy.plans.unit} a month, and its cheapest paid plan costs $${countText(percy.plans.entry.dollarsAMonth)} a month, billed yearly, for ${countText(percy.plans.entry.included)}.`,
      `You want to keep the history of every baseline. Baselines in your repo keep git’s history, and Percy’s free plan shows ${percy.freeBuildHistory} of build history.`,
      'You want checks that run without an account or an internet connection, on your laptop and in any CI that runs Docker.',
    ],
    theirs: {
      heading: 'Choose Percy if…',
      points: [
        'You want a hosted review app, where your team comments on snapshots and approves builds.',
        `You need ${listText(percy.browsers.extra)} as well as ${listText(percy.browsers.base)}.`,
      ],
    },
  },
  {
    key: 'argos',
    tool: argos,
    column: 'argos',
    detail: 'Open source, hosted',
    what: 'Argos is an open-source platform, run as a hosted service, that stores and compares the screenshots your own tests take.',
    ours: [
      'You want every snapshot taken in one pinned browser that is the same on every machine. Argos compares the screenshots from whichever browser your tests ran in.',
      'You want your baselines in your repo, and checks that work without an internet connection. Argos keeps the screenshots in its cloud and compares them there.',
      `You’d rather not sign up or watch an allowance. Argos’s free plan is for ${argos.plans.freeFor}, and it pauses ${argos.plans.pausesAtLimit} at ${countText(argos.plans.free)} ${argos.plans.unit} a month.`,
    ],
    theirs: {
      heading: 'Choose Argos if…',
      points: [
        'You want a hosted review app, where your team comments on screenshots and approves or rejects them.',
        'You also test the pages of your app with Playwright, and want their screenshots reviewed in the same place.',
      ],
    },
  },
  {
    key: 'lost-pixel',
    tool: lostPixel,
    detail: `Sunset in ${yearText(lostPixel.sunsetOn)}`,
    what: `Lost Pixel was an open-source visual testing tool, sunset in ${monthText(lostPixel.sunsetOn)} when ${lostPixel.sunsetBecause}.`,
    ours: ['You want a tool that is still maintained, so it keeps up with new Storybook releases.'],
    theirs: {
      heading: 'Moving from Lost Pixel',
      happened: `Lost Pixel’s repository is ${lostPixel.repository}, and its last release came out in ${monthText(lostPixel.lastReleaseOn)}.`,
      steps: [
        `visual-check needs Storybook ${supportedStorybooks[0]} or later, so upgrade an older Storybook first. Then run`,
        'in the same repo. It sets visual-check up beside Lost Pixel and leaves Lost Pixel’s files alone, so you can save visual-check’s baselines before you remove Lost Pixel. Set your masks, waits and breakpoints again in visual-check’s story helper, where a breakpoint becomes a mode.',
      ],
    },
  },
  {
    key: 'loki',
    tool: loki,
    detail: `Last release in ${yearText(loki.lastReleaseOn)}`,
    what: 'Loki is an open-source tool that snapshots Storybook stories, and it recommends running its Chrome in Docker.',
    ours: [
      `You’re on Storybook ${listText(supportedStorybooks, 'or')}, or about to upgrade to one of them.`,
      'You chose Loki for its browser in Docker. visual-check runs its browser in Docker too, in an image pinned to an exact Chromium version.',
    ],
    theirs: {
      heading: 'Moving from Loki',
      happened: `Loki’s npm package supports Storybook ${loki.storybooks.oldest} to ${loki.storybooks.newest}, and it has had no release since ${monthText(loki.lastReleaseOn)}.`,
      steps: [
        'Run Loki one last time to check that nothing has changed. Then upgrade Storybook, run',
        'in the same repo, and save visual-check’s baselines before you remove Loki.',
      ],
    },
  },
  {
    key: 'playwright-vitest',
    tool: playwrightAndVitest,
    column: 'playwrightVitest',
    tab: 'Playwright / Vitest',
    detail: 'Screenshot assertions',
    what: `Playwright and Vitest ${playwrightAndVitest.vitestSince} and later each have a screenshot assertion that you call in tests you write.`,
    ours: [
      'You want every story checked without writing a test for each one.',
      'You want one set of baselines for every computer. Playwright and Vitest save a baseline per operating system, so one saved on a Mac fails in Linux CI.',
    ],
    theirs: {
      heading: 'Choose Playwright or Vitest if…',
      points: [
        'You need to check whole pages of your app outside Storybook.',
        `You need ${listText(playwrightAndVitest.browsers.extra)} as well as ${listText(playwrightAndVitest.browsers.base)}.`,
      ],
    },
  },
]

/**
 * A list of points, each after a margin note's leader line, dropped to about the middle of its first `body` line.
 */
function Points({
  points,
}: {
  /**
   * The points.
   */
  points: readonly string[]
}) {
  return (
    // Safari drops a list's semantics with `list-style: none`, so the role puts them back.
    // biome-ignore lint/a11y/noRedundantRoles: Safari needs it on a list without markers.
    <ul role="list" className="grid gap-3">
      {points.map((point) => (
        <li
          key={point}
          className="relative pl-note-indent text-pretty type-body before:absolute before:top-3 before:left-0 before:w-note-leader before:border-t before:text-muted"
        >
          <ProductText text={point} />
        </li>
      ))}
    </ul>
  )
}

/**
 * A part of a panel, under the subtle rule all three share, so their tops line up.
 */
const ruledPart =
  'relative grid min-w-0 content-start gap-4 pt-6 before:absolute before:inset-x-0 before:top-0 before:border-subtle before:border-t'

/**
 * One side of a panel: the rule over its heading and what it says.
 */
function Side({
  heading,
  children,
}: {
  /**
   * The side's heading.
   */
  heading: string
  /**
   * What it says.
   */
  children: ReactNode
}) {
  return (
    <div className={ruledPart}>
      <h4 className="type-body-strong">
        <ProductText text={heading} />
      </h4>
      {children}
    </div>
  )
}

/**
 * One tool's tab panel: what it is, when to choose visual-check over it, and when to choose it instead or how to move
 * from it, each under the same rule, then below `lg` the summary for visual-check and the tool. Its heading names it.
 * `data-tab-panel` lets the app's site.css show it when the tabs can't run (tabs-script.ts). From `lg` the three parts
 * sit side by side; from `md` what it is sits over the other two.
 */
function ComparisonPanel({
  selected,
  comparison,
}: {
  /**
   * Whether its tab is the one selected when the page loads.
   */
  selected: boolean
  /**
   * The tool.
   */
  comparison: Comparison
}) {
  const { panel, heading } = ids(comparison.key)
  const { tool, theirs, column } = comparison

  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: the WAI-ARIA tabs pattern makes a tab panel focusable, so the keyboard reaches its content from the tab.
    <div role="tabpanel" id={panel} aria-labelledby={heading} tabIndex={0} hidden={!selected} data-tab-panel="">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-16">
        <div className={cn(ruledPart, 'md:col-span-2 lg:col-span-1')}>
          <h3 id={heading} className="type-h3">
            {tool.name}
          </h3>
          <p className="max-w-measure text-pretty type-body-lg">
            <ProductText text={comparison.what} />
          </p>
        </div>
        <Side heading="Choose visual-check if…">
          <Points points={comparison.ours} />
        </Side>
        {'points' in theirs ? (
          <Side heading={theirs.heading}>
            <Points points={theirs.points} />
          </Side>
        ) : (
          <Side heading={theirs.heading}>
            <p className="text-pretty type-body">
              <ProductText text={theirs.happened} />
            </p>
            <p className="text-pretty type-body">
              <ProductText text={theirs.steps[0]} /> <InitCommand /> <ProductText text={theirs.steps[1]} />
            </p>
          </Side>
        )}
        {column === undefined ? null : <PanelSummary column={column} />}
      </div>
    </div>
  )
}

/**
 * A yes or no in the summary, with a few words after it, such as why.
 */
interface Answer {
  /**
   * Yes or no: its glyph.
   */
  yes: boolean
  /**
   * The word, "Yes" or "No" unless given, such as "Not by default".
   */
  word?: string | undefined
  /**
   * The words after it.
   */
  detail?: string | undefined
}

/**
 * One cell of the summary: a short phrase, or a yes or no.
 */
type Cell = string | Answer

/**
 * A yes, with the words after it.
 */
function yes(detail?: string): Answer {
  return { yes: true, detail }
}

/**
 * A no, with the words after it, or a qualified one such as "Not by default".
 */
function no(detail?: string, word?: string): Answer {
  return { yes: false, word, detail }
}

/**
 * The summary's columns, visual-check's first.
 */
const columns = [
  { key: 'visualCheck', name: 'visual-check', ours: true },
  { key: 'chromatic', name: chromatic.name, ours: false },
  { key: 'percy', name: percy.name, ours: false },
  { key: 'argos', name: argos.name, ours: false },
  { key: 'playwrightVitest', name: 'Playwright / Vitest', ours: false },
] as const

/**
 * A tool's column in the summary: every column but visual-check's.
 */
type ToolColumn = Exclude<(typeof columns)[number]['key'], 'visualCheck'>

/**
 * One row of the summary: what it compares, and a cell for each column.
 */
interface Row {
  /**
   * What the row compares.
   */
  label: string
  /**
   * A cell for each column, by its key.
   */
  cells: Readonly<Record<(typeof columns)[number]['key'], Cell>>
}

/**
 * The summary, true on `checkedOn`: the rows where visual-check leads first, the strongest on top, then the two where
 * the hosted services lead. Where a tool renders in its cloud, a laptop and CI both get its cloud's snapshots, so that
 * row says where they come from rather than yes or no.
 */
const rows: readonly Row[] = [
  {
    label: 'Price',
    cells: {
      visualCheck: 'Free (MIT)',
      chromatic: plansText(chromatic.plans),
      percy: plansText(percy.plans),
      argos: plansText(argos.plans),
      playwrightVitest: 'Free (open source)',
    },
  },
  {
    label: 'Where snapshots are stored',
    cells: {
      visualCheck: 'PNG files in your repo',
      chromatic: 'On Chromatic’s servers',
      percy: 'On Percy’s servers',
      argos: 'On Argos’s servers',
      playwrightVitest: 'PNG files in your repo',
    },
  },
  {
    label: 'Works without an account',
    cells: { visualCheck: yes(), chromatic: no(), percy: no(), argos: no(), playwrightVitest: yes() },
  },
  {
    label: 'Checks every story without tests to write',
    cells: {
      visualCheck: yes(),
      chromatic: yes(),
      percy: yes(),
      argos: yes('with its Storybook plugin'),
      playwrightVitest: no('you write the tests'),
    },
  },
  {
    label: 'Works without an internet connection',
    cells: {
      visualCheck: yes('once its browser image is downloaded'),
      chromatic: no('it snapshots in its cloud'),
      percy: no('it renders on its servers'),
      argos: no('it compares in its cloud'),
      playwrightVitest: yes(),
    },
  },
  {
    label: 'The same snapshots on a laptop and in CI',
    cells: {
      visualCheck: yes('from one pinned Docker image'),
      chromatic: 'Both rendered in its cloud',
      percy: 'Both rendered on its servers',
      argos: 'Depends on where your tests run',
      playwrightVitest: no('since each operating system has its own baselines', 'Not by default'),
    },
  },
  {
    label: 'A hosted review app with comments',
    cells: {
      visualCheck: no('you review in the pull request'),
      chromatic: yes(),
      percy: yes(),
      argos: yes(),
      playwrightVitest: no(),
    },
  },
  {
    label: 'Browsers',
    cells: {
      visualCheck: 'Chromium',
      chromatic: `${listText(chromatic.browsers.free)}, plus ${listText(chromatic.browsers.paid)} on paid plans`,
      percy: listText([...percy.browsers.base, ...percy.browsers.extra]),
      argos: 'Whatever your tests use',
      playwrightVitest: listText([...playwrightAndVitest.browsers.base, ...playwrightAndVitest.browsers.extra]),
    },
  },
]

const yesGlyph = '✓ ' // taste-skill-ignore: a status glyph, which DESIGN.md asks for beside the word.
const noGlyph = '✕ ' // taste-skill-ignore: a status glyph, which DESIGN.md asks for beside the word.

/**
 * A cell's text. A yes or no has its glyph as well as the word.
 */
function CellText({
  cell,
}: {
  /**
   * The cell.
   */
  cell: Cell
}) {
  if (typeof cell === 'string') {
    return <ProductText text={cell} />
  }

  return (
    <>
      <span aria-hidden="true">{cell.yes ? yesGlyph : noGlyph}</span>
      {cell.word ?? (cell.yes ? 'Yes' : 'No')}
      {cell.detail === undefined ? null : <ProductText text={`, ${cell.detail}`} />}
    </>
  )
}

/**
 * What the summary is, its caption. The date line under the section's lead says when it was true.
 */
const summaryCaption = 'visual-check beside four alternatives.'

/**
 * The summary as a table, from `lg`: a column per tool, visual-check's first, raised and under the strong rule as a
 * selected tab is, and a row per thing compared, its label the row's header.
 */
function SummaryTable() {
  return (
    <table className="hidden w-full table-fixed text-left type-body lg:table">
      <caption className="caption-top pb-4 text-left text-muted type-small">
        <ProductText text={summaryCaption} />
      </caption>
      <thead>
        <tr>
          <td />
          {columns.map((column) => (
            <th
              key={column.key}
              scope="col"
              className={cn(
                'relative px-4 py-table-cell-pad-y align-bottom type-body-strong',
                column.ours &&
                  'bg-raised after:absolute after:inset-x-0 after:top-0 after:h-underline-strong after:bg-text-primary',
              )}
            >
              <ProductText text={column.name} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className="border-subtle border-t">
            <th scope="row" className="py-table-cell-pad-y pr-4 align-top type-body-strong">
              {row.label}
            </th>
            {columns.map((column) => (
              <td key={column.key} className={cn('px-4 py-table-cell-pad-y align-top', column.ours && 'bg-raised')}>
                <CellText cell={row.cells[column.key]} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/**
 * The summary below `lg`, where five tools don't fit side by side, inside a tool's panel: visual-check beside that tool
 * alone, from the same rows, visual-check's column raised as in the table. Without JavaScript every panel shows, so
 * every tool's does. The table, hidden here, is out of the accessibility tree.
 */
function PanelSummary({
  column,
}: {
  /**
   * The tool's column.
   */
  column: ToolColumn
}) {
  const tool = columns.find((each) => each.key === column)

  return (
    <table className="w-full table-fixed text-left type-small md:col-span-2 lg:hidden">
      <caption className="caption-top pb-3 text-left type-body-strong">At a glance</caption>
      <thead>
        <tr>
          <td />
          <th scope="col" className="bg-raised px-3 py-2 align-bottom">
            <ProductText text="visual-check" />
          </th>
          <th scope="col" className="px-3 py-2 align-bottom">
            {tool?.name}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className="border-subtle border-t">
            <th scope="row" className="py-2 pr-3 align-top text-muted">
              {row.label}
            </th>
            <td className="bg-raised px-3 py-2 align-top">
              <CellText cell={row.cells.visualCheck} />
            </td>
            <td className="px-3 py-2 align-top">
              <CellText cell={row.cells[column]} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/**
 * The pages every fact comes from, each tool's under its name, in a quiet disclosure, and a line that visual-check
 * isn't affiliated with the tools. A page read after `checkedOn` says when. The content is out of the layout while the
 * disclosure is closed, as Chrome otherwise lays out its hidden links under the summary.
 */
function Sources() {
  return (
    <details className="group">
      <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-muted type-small details-marker:hidden">
        Sources
        <span aria-hidden="true" className="group-open:hidden">
          +
        </span>
        <span aria-hidden="true" className="hidden group-open:inline">
          −
        </span>
      </summary>
      <div className="mt-4 hidden gap-4 type-small group-open:grid">
        <dl className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {comparisons.map(({ tool }) => (
            <div key={tool.name} className="grid content-start gap-1">
              <dt className="type-body-strong">{tool.name}</dt>
              <dd>
                {/* biome-ignore lint/a11y/noRedundantRoles: Safari needs it on a list without markers. */}
                <ul role="list" className="grid gap-1 text-muted">
                  {tool.sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url} className={textLink}>
                        {source.title}
                      </a>
                      {source.checkedOn === undefined ? null : `, checked on ${dayText(source.checkedOn)}`}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-muted">
          <ProductText text="Product names belong to their owners. visual-check isn’t affiliated with any of them." />
        </p>
      </div>
    </details>
  )
}

/**
 * How visual-check compares with the other visual testing tools for Storybook: the date its facts were true, a tab for
 * each tool, with what it is, when to choose visual-check and when to choose the tool, or how to move from one that
 * has stopped; then, from `lg`, a summary of the hosted services and the test runners beside visual-check under its
 * own heading, which below `lg` each tool's panel shows for that tool, and the sources behind every fact.
 * @public
 */
export function Compared() {
  return (
    <Band
      id={sectionId}
      tone="surface"
      title={<ProductText text="How visual-check compares" />}
      intro={
        <>
          <p className="max-w-measure text-pretty type-body-lg">
            <ProductText text="Chromatic, Percy and Argos are hosted services. visual-check runs on your own machine and in your own CI instead, so there’s no account to create and no bill per snapshot." />
          </p>
          <p className="text-muted type-small">The prices and facts in this section are as of {dayText(checkedOn)}.</p>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-16">
        <div>
          <TabsIsland
            label="Tools to compare with visual-check"
            tabs={comparisons.map(({ key, tool, tab: name = tool.name, detail }) => {
              const { tab, panel } = ids(key)

              return { id: tab, panel, name, detail }
            })}
            looks={{ list: 'mb-8 grid scroll-mt-6 grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6', ...tabLook }}
          />
          <div className="grid grid-cols-1 gap-12">
            {comparisons.map((comparison, index) => (
              <ComparisonPanel key={comparison.key} selected={index === 0} comparison={comparison} />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6">
          {/* Below `lg` each tool's panel has its own summary, and the table hides. */}
          <h3 className="hidden type-h3 lg:block">At a glance</h3>
          <SummaryTable />
          <Sources />
        </div>
      </div>
    </Band>
  )
}
