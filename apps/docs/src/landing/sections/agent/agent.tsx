import { InlineCode } from '@visual-check/design-system/code-block'
import { buttonChange } from '@/landing/data/button-change'
import { exampleRun } from '@/landing/data/example-run'
import { firstRun } from '@/landing/data/first-run'
import { AgentChat } from '@/landing/pictures/agent-chat/agent-chat'
import { SceneControls } from '@/landing/scenes/scene-controls/scene-controls'
import { SceneStage } from '@/landing/scenes/scene-stage/scene-stage'
import { Band } from '@/landing/sections/band/band'
import { ProductText } from '@/landing/sections/product-text/product-text'

const stageId = 'agent-stage'

/**
 * What the skill tells the agent, from `packages/cli/skill/SKILL.md`: its rules on tolerance, disabled stories and
 * `update`, and on fixes.
 */
const rules = [
  'Run visual-check on its own after every UI change, so you don’t have to remember to.',
  'Ask you before raising a tolerance, disabling a story or updating baselines to make a failure pass.',
  'Propose each fix with its code, and apply it only once you agree.',
]

/**
 * The lead and the skill's rules, beside the demo. Each rule has a margin note's leader line, dropped to about the
 * middle of its first `body-lg` line, as the problem's points have.
 */
function AgentIntro() {
  return (
    <>
      <p className="max-w-measure text-pretty type-body-lg">
        <InlineCode className="bg-raised">init</InlineCode>
        <ProductText text=" can add a skill, a set of instructions for your coding agent. You no longer have to remember to run visual tests: after the agent changes UI code, the skill has it run visual-check by itself before it calls the work done, and tell you what changed on screen and where the visual diffs are." />
      </p>
      <div className="grid gap-4">
        <h3 className="type-h3">What the skill tells your agent</h3>
        {/* Safari drops a list's semantics with `list-style: none`, so the role puts them back. */}
        {/* biome-ignore lint/a11y/noRedundantRoles: Safari needs it on a list without markers. */}
        <ul role="list" className="grid max-w-measure gap-4">
          {rules.map((rule) => (
            <li
              key={rule}
              className="relative pl-note-indent text-pretty type-body-lg before:absolute before:top-4 before:left-0 before:w-note-leader before:border-t before:text-muted"
            >
              {rule}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

/**
 * The demo: a coding agent's chat as a scene that plays once, and its controls under it.
 */
function AgentDemo() {
  return (
    <div className="grid grid-cols-1 gap-3">
      <SceneStage
        id={stageId}
        label="A coding agent changes the buttons' padding, runs visual-check through its skill and reports the four stories that changed."
      >
        <AgentChat run={exampleRun()} storybook={firstRun().storybook} change={buttonChange} />
      </SceneStage>
      <SceneControls scene="agent" stage={stageId} />
    </div>
  )
}

/**
 * The coding agent, prototype F's agent section: the heading, what the skill `init` can add does and what it tells
 * the agent, beside a chat in which an agent changes the Button, runs visual-check through the skill and reports the
 * stories that changed.
 * @public
 */
export function Agent() {
  return (
    <Band
      besideFirst
      id="agent"
      tone="surface"
      title="Your agent can’t see the UI it changes"
      intro={<AgentIntro />}
      beside={<AgentDemo />}
    />
  )
}
