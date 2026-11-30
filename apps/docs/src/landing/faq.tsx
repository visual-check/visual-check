import { Fragment } from 'react'
import { InlineCode } from '../design-system/code-block'
import { faqPageJsonLd } from '../site-metadata/json-ld'
import { JsonLdScript } from '../site-metadata/json-ld-script'
import { Band } from './band'

/**
 * One question and its answer.
 */
interface Question {
  /**
   * The question, as the page shows it.
   */
  question: string
  /**
   * The answer, one or two short sentences. Code goes between backticks: the page sets it as inline code, the JSON-LD
   * as plain text, so the sentence must read well either way.
   */
  answer: string
}

const questions: Question[] = [
  {
    question: 'Do I need Docker?',
    answer:
      "Yes, by default. It makes pixels match on every machine. Without Docker, set `platform: 'host'`, and baselines match only on the same OS.",
  },
  {
    question: 'Is it slow on an Apple silicon Mac?',
    answer:
      'A little: the default `linux/amd64` image runs emulated. The `linux/arm64` platform is faster, and the default tolerance covers its small pixel differences.',
  },
  {
    question: 'Will it be flaky?',
    answer:
      'Snapshots wait for fonts and images, and catch animations at their end. A snapshot that passes on a retry is listed as flaky, but never fails the run.',
  },
  {
    question: 'Who writes the baselines?',
    answer: 'You run `update`. It refuses to run in CI.',
  },
  {
    question: 'What does it support?',
    answer: 'Storybook 9.1, 10 and 11, on any CI that runs Docker. GitHub Actions has a ready-made Action.',
  },
]

/**
 * One run of an answer's text: plain, or code. Its key is where it starts in the answer.
 */
interface AnswerPart {
  /**
   * Where the part starts in the answer, unique within it.
   */
  key: number
  /**
   * The part's text, without backticks.
   */
  text: string
  /**
   * Whether it was between backticks.
   */
  code: boolean
}

/**
 * Splits an answer at its backticks: every other part is code.
 */
function answerParts(answer: string): AnswerPart[] {
  const parts: AnswerPart[] = []
  let start = 0

  for (const [position, text] of answer.split('`').entries()) {
    parts.push({ key: start, text, code: position % 2 === 1 })
    start += text.length + 1
  }

  return parts
}

/**
 * An answer as the page shows it, its code as inline code.
 */
function Answer({
  answer,
}: {
  /**
   * The answer, with code between backticks.
   */
  answer: string
}) {
  return (
    <p className="pb-6 text-muted type-body-lg">
      {answerParts(answer).map((part) =>
        part.code ? (
          <InlineCode key={part.key}>{part.text}</InlineCode>
        ) : (
          <Fragment key={part.key}>{part.text}</Fragment>
        ),
      )}
    </p>
  )
}

/**
 * The questions people ask before they run `init`, as disclosures a keyboard opens with Enter or Space, and as
 * `FAQPage` JSON-LD from the same data.
 * @public
 */
export function Faq() {
  return (
    <Band id="faq" tone="surface" title="FAQ">
      <div className="border-subtle border-b lg:w-2/3">
        {questions.map(({ question, answer }) => (
          <details key={question} className="group border-subtle border-t">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 type-h3 details-marker:hidden">
              {question}
              <span aria-hidden="true" className="text-muted group-open:hidden">
                +
              </span>
              <span aria-hidden="true" className="hidden text-muted group-open:inline">
                −
              </span>
            </summary>
            <Answer answer={answer} />
          </details>
        ))}
      </div>
      <JsonLdScript
        data={faqPageJsonLd(
          questions.map(({ question, answer }) => ({
            question,
            answer: answerParts(answer)
              .map((part) => part.text)
              .join(''),
          })),
        )}
      />
    </Band>
  )
}
