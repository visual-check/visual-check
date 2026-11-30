import { CodeBlock, InlineCode, Tone } from '../design-system/code-block'
import { Band } from './band'

const commands = [
  { command: 'init', does: 'Finds your Storybooks and sets them up. Never edits a story.' },
  { command: 'update', does: 'Writes the baselines. Run it when a change is intended.' },
  { command: 'test', does: 'Compares each story with its baseline. Exits 1 when one changed, so CI fails.' },
]

// The Action README's minimal job, with the trigger a workflow file needs.
const workflowBeforeAction = `on: pull_request
jobs:
  visual:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with: { node-version-file: .nvmrc, cache: npm }
      - run: npm ci
      - run: npx storybook build
      - run: npx http-server storybook-static -p 6006 -a 127.0.0.1 --silent &
      - run: npx wait-on tcp:127.0.0.1:6006
      - uses: `
const action = 'visual-check/action@v1'

/**
 * The three commands, and the GitHub Actions job that runs `test`.
 * @public
 */
export function HowItWorks() {
  return (
    <Band id="how-it-works" tone="page" title="Three commands">
      <ol>
        {commands.map(({ command, does }) => (
          <li
            key={command}
            className="grid gap-2 border-subtle border-t py-6 type-body-lg md:grid-cols-3 md:gap-8 md:py-8"
          >
            <p>
              <InlineCode>{command}</InlineCode>
            </p>
            <p className="text-muted md:col-span-2">{does}</p>
          </li>
        ))}
      </ol>
      <h3 className="mt-12 type-h3">In CI</h3>
      <CodeBlock
        title=".github/workflows/visual.yml"
        copyText={`${workflowBeforeAction}${action}`}
        copyLabel="Copy the workflow"
        className="mt-4"
      >
        {workflowBeforeAction}
        <Tone tone="string">{action}</Tone>
      </CodeBlock>
    </Band>
  )
}
