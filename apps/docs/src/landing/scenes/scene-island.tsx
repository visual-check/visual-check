'use client'

import {
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { attachChapterTriggers, type ChapterTriggers } from './chapter-triggers'
import type { SceneSnapshot } from './scene'
import { playingChapterOf, sceneButtons } from './scene-buttons'
import { type SceneName, sceneLoaders } from './scene-loaders'
import { type AttachedScene, attachScene, browserSceneHost, type SceneStatus } from './scene-runtime'

const subscribeToNothing = () => () => {}

const notPlayed: SceneSnapshot = { playback: 'idle', chapter: -1, played: false }

/**
 * The controls' class strings, from the server component that wraps the island.
 */
interface SceneLooks {
  /**
   * The controls' group: its place on the page.
   */
  group: string
  /**
   * The row inside the group.
   */
  row: string
  /**
   * The play, pause, resume and replay buttons, all one height.
   */
  button: string
  /**
   * One face of the main button. The faces are stacked, so the button is as wide as the widest.
   */
  face: string
  /**
   * The row of chapter buttons, a line of its own on phones.
   */
  chapters: string
  /**
   * A chapter button. `aria-current` marks the chapter playing.
   */
  chapter: string
}

/**
 * The controls' icons, rendered on the server.
 */
interface SceneIcons {
  /**
   * Play and resume.
   */
  play: ReactNode
  /**
   * Pause.
   */
  pause: ReactNode
  /**
   * Replay.
   */
  replay: ReactNode
}

/**
 * The island's props.
 */
interface SceneIslandProps {
  /**
   * The scene's name in `sceneLoaders`.
   */
  scene: SceneName
  /**
   * The id of the scene's stage, a `SceneStage`. Its label also names the controls.
   */
  stage: string
  /**
   * The chapters' names, in order: one button each.
   */
  chapters: readonly string[]
  /**
   * The controls' look.
   */
  looks: SceneLooks
  /**
   * The controls' icons.
   */
  icons: SceneIcons
}

/**
 * The play, pause, resume and replay buttons' props.
 */
interface PlaybackButtonsProps {
  /**
   * Where the scene is.
   */
  snapshot: SceneSnapshot
  /**
   * Whether a click waits for the scene's script.
   */
  pending: boolean
  /**
   * The stage's id, which the buttons control.
   */
  stage: string
  /**
   * The looks.
   */
  looks: Pick<SceneLooks, 'button' | 'face'>
  /**
   * The icons.
   */
  icons: SceneIcons
  /**
   * The main button, which a chapter button outside the controls hands the focus to.
   */
  mainButton: RefObject<HTMLButtonElement | null>
  /**
   * Runs a button's action.
   */
  act: (action: 'play' | 'pause' | 'resume') => void
}

/**
 * The main button, which plays, pauses, resumes or replays, and the replay button beside it while the scene runs.
 * Neither ever changes size: the main button stacks its three faces and shows one, and the replay button only hides.
 * The main button stays the same element, so it keeps the focus as the scene changes state, and takes it from the
 * replay button when that hides.
 */
function PlaybackButtons({ snapshot, pending, stage, looks, icons, mainButton, act }: PlaybackButtonsProps) {
  const { main, replay } = sceneButtons(snapshot)
  const replayButton = useRef<HTMLButtonElement>(null)
  const face = (text: string | undefined) => (main.text === text ? looks.face : `${looks.face} invisible`)

  // Before the browser drops the focus of a button that has just hidden.
  useLayoutEffect(() => {
    if (!replay && document.activeElement === replayButton.current) {
      mainButton.current?.focus()
    }
  }, [replay, mainButton])

  return (
    <>
      <button
        ref={mainButton}
        type="button"
        aria-label={main.label}
        aria-controls={stage}
        aria-busy={pending || undefined}
        aria-disabled={pending || undefined}
        className={looks.button}
        onClick={() => act(main.action)}
      >
        <span className="grid">
          <span className={face('Play')}>
            {icons.play}
            Play
          </span>
          <span className={face('Replay')}>
            {icons.replay}
            Replay
          </span>
          <span className={face(undefined)}>{icons[main.icon]}</span>
        </span>
      </button>
      <button
        ref={replayButton}
        type="button"
        aria-label="Replay demo"
        aria-controls={stage}
        className={replay ? looks.button : `${looks.button} invisible`}
        onClick={() => act('play')}
      >
        {icons.replay}
      </button>
    </>
  )
}

/**
 * The chapter buttons' props.
 */
interface ChapterButtonsProps {
  /**
   * The chapters' names, in order.
   */
  chapters: readonly string[]
  /**
   * The chapter playing, or -1.
   */
  current: number
  /**
   * The stage's id, which the buttons control.
   */
  stage: string
  /**
   * The looks of the row and of a button.
   */
  looks: Pick<SceneLooks, 'chapters' | 'chapter'>
  /**
   * Plays from, or shows, a chapter.
   */
  choose: (index: number) => void
}

/**
 * A button per chapter; the chapter playing, or paused, has `aria-current="step"`.
 */
function ChapterButtons({ chapters, current, stage, looks, choose }: ChapterButtonsProps) {
  if (chapters.length === 0) {
    return null
  }

  return (
    <span className={looks.chapters}>
      {chapters.map((name, index) => (
        <button
          key={name}
          type="button"
          aria-label={`Chapter: ${name}`}
          aria-current={index === current ? 'step' : undefined}
          aria-controls={stage}
          className={looks.chapter}
          onClick={() => choose(index)}
        >
          {name}
        </button>
      ))}
    </span>
  )
}

/**
 * A scene's behaviour: it runs the scene on its stage (`attachScene`), a sibling it finds by id, so React never
 * re-renders what the script changes, and draws the controls. Their group is named after the stage, so several scenes
 * on a page have distinct controls. Its look comes from `SceneControls`.
 */
export function SceneIsland({ scene, stage, chapters, looks, icons }: SceneIslandProps) {
  // False on the server and while the page hydrates, so the first render matches the HTML. Until then the controls
  // keep their place, hidden: without JavaScript they would do nothing.
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  )
  const [snapshot, setSnapshot] = useState(notPlayed)
  const [status, setStatus] = useState<SceneStatus>('idle')
  const attached = useRef<AttachedScene | null>(null)
  const group = useRef<HTMLFieldSetElement>(null)
  const mainButton = useRef<HTMLButtonElement>(null)
  const triggers = useRef<ChapterTriggers | null>(null)
  const labelId = useId()
  const ready = hydrated && status !== 'failed'
  const playing = playingChapterOf(snapshot)

  useEffect(() => {
    const element = document.getElementById(stage)

    if (element === null) {
      console.error(`SceneControls: there is no stage with the id "${stage}", so its content stays hidden.`)

      return
    }

    const running = attachScene(element, sceneLoaders[scene], browserSceneHost(), {
      onChange: setSnapshot,
      onStatus: setStatus,
    })

    attached.current = running

    return () => {
      running.dispose()
      attached.current = null
    }
  }, [scene, stage])

  // Buttons elsewhere on the page that play a chapter, such as the steps beside the stage. A layout effect, so they
  // are wired up before the one below marks them.
  useLayoutEffect(() => {
    const attachedTriggers = attachChapterTriggers(document, {
      stage,
      group: () => group.current,
      main: () => mainButton.current,
      choose: (chapter) => attached.current?.chapter(chapter),
    })

    triggers.current = attachedTriggers

    return () => {
      attachedTriggers.dispose()
      triggers.current = null
    }
  }, [stage])

  // Before the browser drops the focus of controls that have just hidden, as when the script failed.
  useLayoutEffect(() => {
    triggers.current?.update(playing, ready)
  }, [playing, ready])

  return (
    <fieldset
      ref={group}
      aria-labelledby={`${labelId} ${stage}`}
      className={ready ? looks.group : `${looks.group} invisible`}
    >
      <span id={labelId} hidden>
        Demo controls:
      </span>
      <div className={looks.row}>
        <PlaybackButtons
          snapshot={snapshot}
          pending={status === 'pending'}
          stage={stage}
          looks={looks}
          icons={icons}
          mainButton={mainButton}
          act={(action) => attached.current?.[action]()}
        />
        <ChapterButtons
          chapters={chapters}
          current={playing}
          stage={stage}
          looks={looks}
          choose={(index) => attached.current?.chapter(index)}
        />
      </div>
    </fieldset>
  )
}
