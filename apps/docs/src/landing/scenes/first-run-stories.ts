/**
 * The stories of the sb11 test app (visual-check/test-apps, `apps/sb11`), the Storybook whose CI run the page cites:
 * the 108 that have a baseline, in the order its `index.json` lists them, so in the order `update` writes their
 * baselines. Each entry is a component's ID prefix and its stories' names, space-separated, which keeps the list
 * short in the scene's chunk.
 */
const storyGroups: readonly (readonly [string, string])[] = [
  ['components-alert', 'success info warning danger long-text with-heading-and-paragraphs with-button-and-link'],
  [
    'components-button',
    'default danger info large small disabled full-width as-a-link as-a-download-link as-a-submit-button',
  ],
  ['components-callout', 'tip note warning caution with-button-and-link'],
  ['components-closebutton', 'basic'],
  ['components-col', 'without-offset with-offset'],
  ['design-system-color', 'color-system'],
  ['components-container', 'default fluid'],
  ['components-controllabel', 'default'],
  ['components-dropdown', 'menus drop-up full-width'],
  ['components-formcontrol', 'default static feedback'],
  ['components-formgroup', 'default success error warning'],
  ['components-headlessdisclosure', 'default default-open'],
  ['components-helpblock', 'default'],
  ['components-image', 'default responsive'],
  ['components-link', 'default block'],
  [
    'components-modal',
    'default large extra-large danger without-close-button with-long-content left-aligned-body start-aligned-body end-aligned-footer with-initial-focus',
  ],
  ['components-panel', 'default primary info danger'],
  [
    'components-prismformatted',
    'default with-line-numbers with-long-line-of-code inside-disclosure-element collapsible',
  ],
  ['internal-components-audio', 'with-audio-segment'],
  [
    'components-quizquestion',
    'default with-code-in-question-text disabled correct correct-with-answer-feedback incorrect incorrect-with-answer-feedback with-posistion with-ruby-text with-action-buttons with-audio-segment',
  ],
  ['internal-components-transcript', 'without-speakers with-speakers with-chinese-and-speakers'],
  [
    'components-quiz',
    'default with-validation with-validation-and-answer-feedback with-correct-answers-shown-on-success with-action-buttons with-audio-segment',
  ],
  ['components-row', 'default horizontal'],
  ['components-spacer', 'xxs xs s m l xl xxl'],
  ['components-table', 'default condensed striped'],
  ['components-tabs', 'default'],
  ['wip-togglebutton', 'default checked large medium disabled radio-checked radio-unchecked inside-toggle-group'],
  ['design-system-typography', 'typography-system'],
]

/**
 * The IDs of the first-run terminal's stories, in the order the update script writes their baselines.
 * @public
 */
export const firstRunStories: readonly string[] = storyGroups.flatMap(([component, stories]) =>
  stories.split(' ').map((story) => `${component}--${story}`),
)
