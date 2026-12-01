/**
 * One story a change moved: the pixels that changed in its snapshot, and how many its tolerance allows.
 * @public
 */
export interface StoryChange {
  /**
   * The pixels that changed.
   */
  changed: number
  /**
   * The pixels its tolerance allows to change.
   */
  allowed: number
}

/**
 * A story's change in one mode, whose snapshot is taken at a scale: its tolerance in CSS pixels is multiplied by the
 * scale squared, so 20 pixels allow 80 at scale 2.
 * @public
 */
export interface ModalChange extends StoryChange {
  /**
   * The mode.
   */
  mode: string
  /**
   * The tolerance in CSS pixels.
   */
  tolerance: number
  /**
   * The mode's scale.
   */
  scale: number
}

/**
 * A snapshot that differs from its baseline, as visual-check reports it.
 * @public
 */
export interface RunFailure {
  /**
   * The Storybook's name.
   */
  storybook: string
  /**
   * The story's id.
   */
  story: string
  /**
   * The mode, or empty for the story without one.
   */
  mode: string
  /**
   * The snapshot as the CLI names it: the Storybook, the story and the mode, two spaces apart.
   */
  snapshot: string
  /**
   * What changed, as the CLI says after `differs:`, such as `312 differ, 20 allowed`.
   */
  message: string
  /**
   * The pixels that differ, `pixels.differ` in the JSON report, which a coding agent reports.
   */
  pixels: number
  /**
   * The path of its visual diff in the report.
   */
  diff: string
}

/**
 * The run of the check script that every demo on the landing page shows, so they all tell the same story.
 * @public
 */
export interface CheckRun {
  /**
   * The repo's folder the run happens in, which a terminal's title names, such as `~/acme`.
   */
  folder: string
  /**
   * The first line the CLI prints: its version, the command, the snapshots and the workers.
   */
  header: string
  /**
   * The snapshots it took.
   */
  snapshots: number
  /**
   * Its workers.
   */
  workers: number
  /**
   * How long it took, in seconds.
   */
  seconds: number
  /**
   * The snapshots that passed.
   */
  passed: number
  /**
   * The snapshots that differ.
   */
  failures: RunFailure[]
  /**
   * The report's path.
   */
  report: string
  /**
   * The same check split into shards on CI, and the shard that holds every failure.
   */
  shard: {
    /**
     * The shard's number, from 1.
     */
    index: number
    /**
     * How many shards there are.
     */
    count: number
    /**
     * The first line of its step summary: the CLI's version, the command and the shard.
     */
    heading: string
    /**
     * The snapshots that passed in it.
     */
    passed: number
  }
}
