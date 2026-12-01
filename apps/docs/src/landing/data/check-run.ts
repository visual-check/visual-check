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
   * What changed, as the CLI says after `differs:`, such as `1358 differ, 20 allowed`.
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
   * The repo's folder the run happens in, which a terminal's title names, such as `~/visual-check`.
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
   * The snapshots that differ in the order the live reporter printed them, each as it finished: a `✗` line each.
   * `failures` lists them in the order of the end block, the order of the Storybook's index.
   */
  printed: RunFailure[]
  /**
   * How many snapshots were done when each of `printed` printed, in the same order, for the live reporter's spinner.
   */
  printedAt: number[]
  /**
   * The step summaries the run's CI job writes, one per Storybook it checks, in order.
   */
  summaries: StepSummary[]
}

/**
 * A step summary visual-check writes on GitHub Actions: its heading, its counts, and the snapshots that differ.
 * @public
 */
export interface StepSummary {
  /**
   * The heading: the CLI's version and the command.
   */
  heading: string
  /**
   * The counts line, such as `74 passed · 8 differs`.
   */
  counts: string
  /**
   * The snapshots that differ, in the summary's table.
   */
  failures: RunFailure[]
}
