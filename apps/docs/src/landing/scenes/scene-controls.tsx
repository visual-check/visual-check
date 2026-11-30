import { buttonClasses } from '@/design-system/button'
import { cn } from '@/design-system/class-names'
import { PauseIcon, PlayIcon, ReplayIcon } from '@/design-system/icons'
import { SceneIsland } from './scene-island'
import type { SceneName } from './scene-loaders'

/**
 * A scene's controls' props.
 * @public
 */
export interface SceneControlsProps {
  /**
   * The scene's name in `sceneLoaders`.
   */
  scene: SceneName
  /**
   * The id of the scene's stage, a `SceneStage`.
   */
  stage: string
  /**
   * The chapters' names, in order, such as `['print', 'change', 'count']`: one button each, which plays from that
   * chapter.
   */
  chapters?: readonly string[]
  /**
   * Extra classes for the row, such as a margin.
   */
  className?: string
}

/**
 * A demo scene's controls, as in prototype F: play, pause, resume and replay as small secondary buttons, then a
 * button per chapter, on a line of their own on phones. Put it beside the stage, never around it. It also runs the
 * scene: the script loads as the stage nears the viewport, and the scene plays once when half of the stage is in view.
 * The controls never change size while the scene plays, so nothing below them moves. Rendered on the server; only
 * `SceneIsland` runs in the browser.
 * @public
 */
export function SceneControls({ scene, stage, chapters = [], className }: SceneControlsProps) {
  return (
    <SceneIsland
      scene={scene}
      stage={stage}
      chapters={chapters}
      looks={{
        group: cn('min-w-0', className),
        row: 'flex flex-wrap items-center gap-2',
        button: cn(buttonClasses({ variant: 'secondary', size: 'sm' }), 'h-control-sm py-0'),
        face: 'col-start-1 row-start-1 inline-flex items-center justify-center gap-2',
        chapters: 'flex w-full flex-wrap gap-1 md:w-auto',
        chapter:
          'inline-flex h-control-sm cursor-pointer items-center rounded-md border border-transparent px-3 text-muted type-label transition-fade hover-state:bg-surface hover-state:text-primary current:border-strong current:text-primary',
      }}
      icons={{ play: <PlayIcon />, pause: <PauseIcon />, replay: <ReplayIcon /> }}
    />
  )
}
