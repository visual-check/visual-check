import { InlineCode, PackageManagerCommand } from '@visual-check/design-system/code-block'
import { type CommandAction, commandFor } from '@visual-check/design-system/package-manager'
import { textLink } from '@visual-check/design-system/text-link'
import { macRun } from '@/landing/data/mac-run'
import { supportedStorybooks } from '@/landing/data/storybook-versions'
import { Band } from '@/landing/sections/band/band'
import { listText } from '@/landing/sections/compared/compared-facts'
import { ProductText } from '@/landing/sections/product-text/product-text'
import { faqPageJsonLd } from '@/site-metadata/json-ld/json-ld'
import { JsonLdScript } from '@/site-metadata/json-ld/json-ld-script'

/**
 * A run of an answer's text: words, code, a command in the reader's package manager, or a link within the page.
 */
type Part = string | { code: string } | { command: CommandAction } | { link: string; href: string }

/**
 * One question and its answer.
 */
interface Question {
  /**
   * The question, as the page shows it.
   */
  question: string
  /**
   * The answer's paragraphs, each a list of parts.
   */
  answer: readonly (readonly Part[])[]
}

/**
 * Code inside an answer.
 */
function code(text: string): Part {
  return { code: text }
}

/**
 * A command inside an answer, in the reader's package manager.
 */
function command(action: CommandAction): Part {
  return { command: action }
}

/**
 * A link to another part of the page inside an answer.
 */
function link(text: string, href: string): Part {
  return { link: text, href }
}

/**
 * A time from the Mac run in seconds, as the answer words it: with one decimal under ten seconds, whole from ten.
 */
function seconds(value: number): string {
  return value < 10 ? value.toFixed(1) : String(Math.round(value))
}

/**
 * The questions people ask before they run `init`, in prototype F's order, with the owner's answers. Each fact is
 * checked against the CLI: `host` downloads the same Chrome for Testing build and runs it without Docker, with each
 * OS's own fonts (PRD 05, ADR 0008); the platform is one value for local runs and CI alike (`define-config.ts`);
 * `update` stops when `CI` is set (`update-baselines.ts`); one retry, flaky snapshots never fail the run (PRD 06);
 * the addon's peer range is Storybook 10. The Mac's numbers come from `mac-run.ts`.
 */
const questions: readonly Question[] = [
  {
    question: 'Do I need Docker?',
    answer: [
      [
        'By default, yes. Docker keeps the browser and its fonts identical on every machine. If you can’t use Docker, set ',
        code("platform: 'host'"),
        ' to run the same browser directly on your machine; baselines then only match on the same operating system.',
      ],
    ],
  },
  {
    question: 'Which platform should I choose on an Apple silicon Mac?',
    answer: [
      [
        'The platform setting says where the browser runs, and there are three. ',
        code('linux/amd64'),
        `, the default, renders exactly like a standard Linux CI runner, so your baselines match CI. On an Apple silicon Mac, Docker emulates it, which makes local runs slower. In our tests on an M4 Pro, checking ${macRun.passed} stories took ${seconds(macRun.amd64)} seconds and writing their baselines took ${seconds(macRun.amd64Update)} seconds.`,
      ],
      [
        code('linux/arm64'),
        ` runs natively, so checking took ${seconds(macRun.arm64)} seconds and writing the baselines ${seconds(macRun.arm64Update)}. Its pixels can come out very slightly different from amd64’s, but all ${macRun.passed} stories still passed against amd64 baselines with the default tolerance. Your config sets one platform for your machine and CI alike, so choose it when your CI runs on arm64 too.`,
      ],
    ],
  },
  {
    question: 'Will it be flaky?',
    answer: [
      [
        'It waits for fonts and images before each snapshot and captures animations at their last frame (looping ones at their first). A snapshot that changed is retried once, and one that changes only sometimes is reported as flaky instead of failing the run.',
      ],
    ],
  },
  {
    question: 'Who writes the baselines?',
    answer: [
      [
        'You do, by running ',
        command('update'),
        ' and committing the PNG files. CI can’t write them, because ',
        code('update'),
        ' stops with an error when the ',
        code('CI'),
        ' environment variable is set.',
      ],
    ],
  },
  {
    question: 'Which Storybook versions and CI services does it support?',
    answer: [
      [
        `Storybook ${listText(supportedStorybooks)}; the Storybook addon needs 10. There’s a GitHub Action, and the CLI runs in any other CI that has Docker.`,
      ],
    ],
  },
  {
    question: 'What does it cost?',
    answer: [
      ['Nothing. visual-check is MIT-licensed and runs on your machine and your CI, with no service or account.'],
    ],
  },
  {
    question: 'Coming from Loki, Lost Pixel or the Storybook test-runner?',
    answer: [
      [
        'The comparison above has the steps for moving from ',
        link('Lost Pixel', '#compare-lost-pixel'),
        ' and from ',
        link('Loki', '#compare-loki'),
        '. For the Storybook test-runner, run ',
        code('init'),
        ' beside it, and once the new baselines are saved, remove its image snapshots.',
      ],
    ],
  },
]

/**
 * A part of a paragraph, keyed by where it starts in the paragraph's text.
 */
interface KeyedPart {
  /**
   * Where the part starts in the paragraph's text, unique within it.
   */
  key: number
  /**
   * The part.
   */
  part: Part
}

/**
 * A paragraph's parts, each with its key.
 */
function keyedParts(paragraph: readonly Part[]): KeyedPart[] {
  let start = 0

  return paragraph.map((part) => {
    const key = start

    start += textOf(part).length

    return { key, part }
  })
}

/**
 * A part as plain text, for the JSON-LD: a command in npm's form, the default the page shows.
 */
function textOf(part: Part): string {
  if (typeof part === 'string') {
    return part
  }

  if ('code' in part) {
    return part.code
  }

  if ('command' in part) {
    return commandFor('npm', part.command)
  }

  return part.link
}

/**
 * An answer as plain text: its paragraphs, a space apart.
 */
function answerText(answer: Question['answer']): string {
  return answer.map((paragraph) => paragraph.map(textOf).join('')).join(' ')
}

/**
 * A part as the page shows it: code as inline code, raised off the section's `surface` ground, a command in every
 * package manager's form, a link as a text link.
 */
function AnswerPart({
  part,
}: {
  /**
   * The part.
   */
  part: Part
}) {
  if (typeof part === 'string') {
    return <ProductText text={part} />
  }

  if ('code' in part) {
    return <InlineCode className="bg-raised">{part.code}</InlineCode>
  }

  if ('command' in part) {
    return (
      <InlineCode className="whitespace-nowrap bg-raised">
        <PackageManagerCommand action={part.command} />
      </InlineCode>
    )
  }

  return (
    <a href={part.href} className={textLink}>
      {part.link}
    </a>
  )
}

/**
 * The questions people ask before they run `init`, prototype F's FAQ: every answer shown, in two columns from `md` that
 * each answer flows down unbroken, so a short answer leaves no hole beside a long one, and crop marks at the corners,
 * with `FAQPage` JSON-LD from the same data.
 * @public
 */
export function Faq() {
  return (
    <Band marks narrowTitle id="faq" tone="surface" title="Questions before you run init">
      <dl className="md:columns-2 md:gap-x-16">
        {questions.map(({ question, answer }) => (
          <div key={question} className="mb-8 grid break-inside-avoid content-start gap-2 last:mb-0">
            <dt className="type-h3">{question}</dt>
            <dd className="grid max-w-measure gap-3 text-pretty text-muted type-body">
              {answer.map((paragraph) => (
                <p key={paragraph.map(textOf).join('')}>
                  {keyedParts(paragraph).map(({ key, part }) => (
                    <AnswerPart key={key} part={part} />
                  ))}
                </p>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <JsonLdScript
        data={faqPageJsonLd(questions.map(({ question, answer }) => ({ question, answer: answerText(answer) })))}
      />
    </Band>
  )
}
