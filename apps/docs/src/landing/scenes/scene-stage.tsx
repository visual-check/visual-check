import type { ReactNode } from 'react'

/**
 * A stage's props.
 * @public
 */
export interface SceneStageProps {
  /**
   * The stage's id, which its `SceneControls` names.
   */
  id: string
  /**
   * What the scene shows, in a sentence: the stage's accessible name.
   */
  label: string
  /**
   * The scene's end state. Every direct child is an element: until the scene claims the stage, site.css hides them
   * and keeps the stage's own box, so a frame drawn by `className` shows meanwhile.
   */
  children: ReactNode
  /**
   * Classes for the stage, such as its fixed height. The scene never changes the stage's size.
   */
  className?: string
}

/**
 * What a demo scene plays on, rendered on the server in its end state, so the page is complete without JavaScript and
 * for crawlers. While motion is allowed and the scene hasn't claimed it yet, its content is hidden in place, so it
 * never flashes its end state before it rewinds. Its children must be server-only markup: every replay puts the
 * stage's markup back with `innerHTML`, which would leave a client island inside it dead. In development the runtime
 * warns about buttons, fields and editable elements in a stage.
 * @public
 */
export function SceneStage({ id, label, children, className }: SceneStageProps) {
  return (
    <figure id={id} aria-label={label} data-scene-stage="" data-ui="" className={className}>
      {children}
    </figure>
  )
}
