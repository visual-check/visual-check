import { Button } from '@visual-check/design-system/button'
import { Textarea } from '@visual-check/design-system/textarea'
import { feedbackTextLimit } from '@/analytics/events/events'
import { PageFeedbackIsland } from './page-feedback-island'

/**
 * The section's id, which the island finds it by.
 */
const sectionId = 'page-feedback'

/**
 * The text area's id, which its label names.
 */
const textId = 'page-feedback-text'

/**
 * The hairline above the question, as the agreed prototype has it: it parts the reader's answer from the article.
 */
const ruleAbove = 'border-subtle border-t' // taste-skill-ignore: the prototype's rule above the question

/**
 * "Was this page helpful?" at the end of a docs page's article, as prototyped: Yes and No, and after No a form that
 * asks what the reader was looking for, with Send. A live region thanks them. It is in the page's HTML but hidden
 * until PostHog runs (`<html data-analytics>`), since without it the answers go nowhere; `PageFeedbackIsland` wires it
 * up.
 * @public
 */
export function PageFeedback() {
  return (
    <section
      id={sectionId}
      aria-label="Page feedback"
      className={`mt-12 ${ruleAbove} pt-6 not-in-data-analytics:hidden`}
    >
      {/* The grid is inside: fumadocs.css repeats `grid` after site.css, which would show the section again. */}
      <div className="grid gap-3">
        <fieldset className="m-0 flex flex-wrap items-center gap-x-4 gap-y-2 border-0 p-0">
          <legend className="float-left p-0 type-body-strong">Was this page helpful?</legend>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              aria-pressed="false"
              data-helpful="yes"
              className="aria-pressed:border-text-primary aria-pressed:bg-surface"
            >
              Yes
            </Button>
            <Button
              variant="secondary"
              size="sm"
              aria-pressed="false"
              data-helpful="no"
              className="aria-pressed:border-text-primary aria-pressed:bg-surface"
            >
              No
            </Button>
          </div>
        </fieldset>
        <form hidden className="grid gap-2">
          <label htmlFor={textId} className="text-muted type-small">
            What were you looking for that this page didn't tell you? You can leave this empty.
          </label>
          <Textarea id={textId} name="text" maxLength={feedbackTextLimit} />
          <Button type="submit" variant="secondary" size="sm" className="justify-self-start">
            Send
          </Button>
        </form>
        <p role="status" className="m-0 text-muted type-small" />
      </div>
      <PageFeedbackIsland section={sectionId} />
    </section>
  )
}
