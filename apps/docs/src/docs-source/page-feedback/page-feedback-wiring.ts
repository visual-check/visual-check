import type { PageFeedback } from '@/analytics/events/events'
import { closestToTarget } from '@/event-target/event-target'

/**
 * What the status says after a Yes.
 */
const thanksForYes = 'Thanks for telling us.'

/**
 * What the status says once the reader sent what they were looking for.
 */
const thanksForText = 'Thanks. We read every answer when we decide what to fix next.'

/**
 * The parts of the widget's markup the wiring works on.
 */
interface FeedbackParts {
  /**
   * The Yes and No buttons, by their `data-helpful`.
   */
  answers: HTMLButtonElement[]
  /**
   * The form that asks what the reader was looking for.
   */
  form: HTMLFormElement
  /**
   * The form's text area.
   */
  text: HTMLTextAreaElement
  /**
   * The live region that thanks the reader.
   */
  status: HTMLElement
}

/**
 * The widget's parts inside `section`, or `null` when one is missing.
 */
function partsOf(section: HTMLElement): FeedbackParts | null {
  const answers = [...section.querySelectorAll('button[data-helpful]')].filter(
    (button) => button instanceof HTMLButtonElement,
  )
  const form = section.querySelector('form')
  const text = form?.querySelector('textarea')
  const status = section.querySelector<HTMLElement>('[role="status"]')

  if (answers.length === 0 || !form || !text || status === null) {
    return null
  }

  return { answers, form, text, status }
}

/**
 * Wires up "Was this page helpful?" over the server's markup in `section`, and returns what undoes it. A press on Yes
 * or No marks it pressed and sends the answer, once per change of answer. Yes thanks the reader. No shows the form
 * that asks what they were looking for and moves the focus to its text area. Send sends what they wrote, unless it is
 * empty, hides the form, thanks them and moves the focus back to No.
 * @public
 */
export function startPageFeedback(section: HTMLElement, send: (feedback: PageFeedback) => void): () => void {
  const parts = partsOf(section)

  if (parts === null) {
    return () => {}
  }

  const { answers, form, text, status } = parts

  function onClick(event: MouseEvent) {
    const button = closestToTarget(event.target, 'button[data-helpful]')

    if (!(button instanceof HTMLButtonElement) || button.getAttribute('aria-pressed') === 'true') {
      return
    }

    const helpful = button.dataset.helpful === 'yes'

    for (const answer of answers) {
      answer.setAttribute('aria-pressed', String(answer === button))
    }

    form.hidden = helpful
    status.textContent = helpful ? thanksForYes : ''
    send({ kind: 'helpful', helpful })

    if (!helpful) {
      text.focus()
    }
  }

  function onSubmit(event: SubmitEvent) {
    event.preventDefault()
    send({ kind: 'text', text: text.value })
    form.hidden = true
    status.textContent = thanksForText
    answers.find((answer) => answer.dataset.helpful === 'no')?.focus()
  }

  section.addEventListener('click', onClick)
  form.addEventListener('submit', onSubmit)

  return () => {
    section.removeEventListener('click', onClick)
    form.removeEventListener('submit', onSubmit)
  }
}
