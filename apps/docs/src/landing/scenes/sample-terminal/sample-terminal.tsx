import { CodeBlock, PackageManagerCommand, Prompt, Tone } from '@visual-check/design-system/code-block'
import { SceneControls } from '@/landing/scenes/scene-controls/scene-controls'
import { SceneStage } from '@/landing/scenes/scene-stage/scene-stage'

const stageId = 'sample-terminal'

/**
 * A test scene for `/design-system`, on the real runtime: a terminal types the `visual:check` script in the reader's
 * package manager, then prints two lines, in three chapters. Its three rows keep their height while the lines are
 * missing, so the stage never resizes.
 * @public
 */
export function SampleTerminal() {
  return (
    <div className="grid grid-cols-1 gap-3">
      <SceneStage id={stageId} label="A terminal runs the visual:check script: 106 snapshots pass and 2 changed.">
        <CodeBlock title="terminal">
          <span data-lines="" className="grid grid-rows-3">
            <span>
              <Prompt />
              <span data-command="">
                <PackageManagerCommand action="check" />
              </span>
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
