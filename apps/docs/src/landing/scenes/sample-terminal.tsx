import { CodeBlock, Prompt, Tone } from '@/design-system/code-block'
import { SceneControls } from './scene-controls'
import { SceneStage } from './scene-stage'

const stageId = 'sample-terminal'

/**
 * A test scene for `/design-system`, on the real runtime: a terminal types `npx visual-check test`, then prints two
 * lines, in three chapters. Its three rows keep their height while the lines are missing, so the stage never resizes.
 * @public
 */
export function SampleTerminal() {
  return (
    <div className="grid grid-cols-1 gap-3">
      <SceneStage
        id={stageId}
        label="A terminal runs visual-check test: 106 snapshots pass and 2 differ from their baselines."
      >
        <CodeBlock title="terminal">
          <span data-lines="" className="grid grid-rows-3">
            <span>
              <Prompt />
              <span data-command="">npx visual-check test</span>
            </span>
            <span data-output="">
              106 passed · <Tone tone="keyword">2 differs</Tone> · 11.4s
            </span>
            <span data-output="" className="text-code-muted">
              Report: .visual-check/report/report.json
            </span>
          </span>
        </CodeBlock>
      </SceneStage>
      <SceneControls scene="sample-terminal" stage={stageId} chapters={['command', 'result', 'report']} />
    </div>
  )
}
