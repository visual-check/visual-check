/**
 * The report document's version: a whole number, starting at 1.
 *
 * @public
 */
export const reportVersion = 1

/**
 * The report folder, relative to the config file's folder, with `/` on every OS.
 *
 * @public
 */
export const reportDir = '.visual-check/report'

/**
 * Why a story is broken: the codes of the readiness and stability rules.
 *
 * @public
 */
export type ReportBrokenReason =
  | 'load-failed'
  | 'error'
  | 'play-threw'
  | 'timeout'
  | 'fonts-not-loaded'
  | 'wait-threw'
  | 'navigated-away'
  | 'element-missing'
  | 'too-tall'
  | 'grid-too-wide'
  | 'overflows'
  | 'crashed'
  | 'browser-exited'
  | 'changed-after-capture'
  | 'unstable'

/**
 * Why a snapshot differs from its baseline: more pixels than allowed, or another size.
 *
 * @public
 */
export type ReportDiffReason = 'pixels' | 'size'

/**
 * A Storybook of the run.
 *
 * @public
 */
export interface ReportStorybook {
  /**
   * The Storybook's name.
   */
  name: string
  /**
   * The Storybook's URL.
   */
  url: string
}

/**
 * A stories file a Storybook's `exclude` globs leave out: its stories are never loaded or captured, and their
 * baselines are kept.
 *
 * @public
 */
export interface ReportExcludedFile {
  /**
   * The Storybook's name.
   */
  storybook: string
  /**
   * The stories file, as `index.json` gives it.
   */
  importPath: string
  /**
   * How many stories `index.json` lists in it.
   */
  stories: number
}

/**
 * The shard a `test` run covered.
 *
 * @public
 */
export interface ReportShard {
  /**
   * The shard's number, from 1.
   */
  index: number
  /**
   * How many shards there are.
   */
  total: number
}

/**
 * How the run picked its stories.
 *
 * @public
 */
export interface ReportSelection {
  /**
   * What picked them: affected stories, every story, or a filter.
   */
  by: 'affected' | 'all' | 'filter'
  /**
   * The SHA of the base commit the changes were measured from: the merge base of `HEAD` and the base branch. `null`
   * when affected stories didn't pick the stories, or git couldn't tell.
   */
  base: string | null
  /**
   * How many files changed since the base. `null` when affected stories didn't pick the stories, or git couldn't
   * tell.
   */
  changedFiles: number | null
  /**
   * Why the affected stories couldn't be worked out, so every story was selected, such as `there's no merge base with
   * origin/main, as in a shallow clone or with unrelated history`. `null` when they were worked out, or affected
   * stories didn't pick the stories.
   */
  fallback: string | null
}

/**
 * How many pixels differ, and how many are allowed.
 *
 * @public
 */
export interface ReportPixels {
  /**
   * The pixels that differ.
   */
  differ: number
  /**
   * The pixels allowed to differ, in device pixels.
   */
  allowed: number
  /**
   * The budget as written: a count, or a percentage such as `"0.1%"`.
   */
  budget: number | `${number}%`
  /**
   * The device scale factor of the capture.
   */
  scale: number
}

/**
 * The baseline's and the snapshot's sizes of a size difference, each as `[width, height]` in device pixels.
 *
 * @public
 */
export interface ReportSize {
  /**
   * The baseline's size.
   */
  baseline: [number, number]
  /**
   * The snapshot's size.
   */
  snapshot: [number, number]
}

/**
 * A broken story's details. Only the keys that apply to its reason are present.
 *
 * @public
 */
export interface ReportBrokenDetails {
  /**
   * The URL a story navigated away to.
   */
  url?: string
  /**
   * What `play` threw: the message and the first 5 stack lines.
   */
  play?: {
    /**
     * The message `play` threw with.
     */
    message: string
    /**
     * The first 5 lines of its stack.
     */
    stack: string[]
  }
  /**
   * The timeout that passed, in milliseconds.
   */
  timeoutMs?: number
  /**
   * Where the timeout that passed was set: `config` for the config's `readyTimeout`, `story` for the story's own, from
   * its `parameters.visualCheck`. Present with `timeoutMs`.
   */
  timeoutSetIn?: 'config' | 'story'
  /**
   * The size of a page that was too tall, as `[width, height]` in device pixels.
   */
  size?: [number, number]
  /**
   * The font faces still pending.
   */
  pendingFonts?: string[]
  /**
   * A grid's width and the viewport's.
   */
  grid?: {
    /**
     * The grid's width, in CSS pixels.
     */
    width: number
    /**
     * The viewport's width, in CSS pixels.
     */
    viewportWidth: number
  }
  /**
   * What a capture would cut: its area, how far content reaches past each side, and the viewport's width.
   */
  overflow?: {
    /**
     * What the capture takes: the full page, or the `element` box.
     */
    area: 'full-page' | 'element'
    /**
     * How far the element reaches past the page's top edge, in CSS pixels. 0 for the full page.
     */
    top: number
    /**
     * How far content reaches past the capture's right edge, in CSS pixels: the full page's past the viewport's right
     * edge, or the element's past its border box's.
     */
    right: number
    /**
     * How far the element's content reaches past its border box's bottom edge, in CSS pixels. 0 for the full page.
     */
    bottom: number
    /**
     * How far the element reaches past the page's left edge, in CSS pixels. 0 for the full page.
     */
    left: number
    /**
     * The viewport's width, in CSS pixels.
     */
    viewportWidth: number
  }
  /**
   * The error a stories file failed to load with.
   */
  loadError?: string
}

/**
 * A hint on a snapshot that differs only inside remote content.
 *
 * @public
 */
export interface ReportRemoteContentHint {
  /**
   * What the hint is about: remote content.
   */
  kind: 'remote-content'
  /**
   * The hosts the content came from.
   */
  hosts: string[]
  /**
   * The hint for people.
   */
  message: string
}

/**
 * A load of one of Storybook's files that failed at the network level on a story's page.
 *
 * @public
 */
export interface ReportFailedLoad {
  /**
   * The file's full URL.
   */
  url: string
  /**
   * The browser's network error, such as `net::ERR_EMPTY_RESPONSE`.
   */
  error: string
}

/**
 * A hint on a broken story whose page couldn't load some of Storybook's own files, which points at the server.
 *
 * @public
 */
export interface ReportFailedLoadsHint {
  /**
   * What the hint is about: loads of Storybook's files that failed.
   */
  kind: 'failed-loads'
  /**
   * The loads of Storybook's own origin that failed, the first 10, in order.
   */
  files: ReportFailedLoad[]
  /**
   * The hint for people.
   */
  message: string
}

/**
 * A hint on a failure.
 *
 * @public
 */
export type ReportHint = ReportRemoteContentHint | ReportFailedLoadsHint

/**
 * A stories file whose snapshots timed out, which the `timeouts` hint names.
 *
 * @public
 */
export interface ReportTimedOutFile {
  /**
   * The Storybook's name.
   */
  storybook: string
  /**
   * The stories file, as the Storybook's index gives it.
   */
  importPath: string
  /**
   * How many of its snapshots timed out.
   */
  timedOut: number
}

/**
 * A hint on a run in which many snapshots timed out with several workers capturing at once, which suggests fewer
 * workers.
 *
 * @public
 */
export interface ReportTimeoutsHint {
  /**
   * What the hint is about: many timeouts in one run.
   */
  kind: 'timeouts'
  /**
   * How many snapshots timed out on their first attempt, those that passed on a retry included.
   */
  timedOut: number
  /**
   * How many workers the run captured with.
   */
  workers: number
  /**
   * The number of workers the hint suggests.
   */
  suggestedWorkers: number
  /**
   * The 3 stories files with the most timeouts, the most first.
   */
  files: ReportTimedOutFile[]
  /**
   * The hint for people.
   */
  message: string
}

/**
 * A hint on a whole run.
 *
 * @public
 */
export type ReportRunHint = ReportTimeoutsHint

/**
 * The level of a console message.
 *
 * @public
 */
export type ReportConsoleLevel = 'debug' | 'info' | 'log' | 'warn' | 'error'

/**
 * A console message of a captured page.
 *
 * @public
 */
export interface ReportConsoleMessage {
  /**
   * The message's level.
   */
  level: ReportConsoleLevel
  /**
   * The message's text, cut to 500 characters.
   */
  text: string
}

/**
 * A page error of a snapshot that no expected page error matches: a `console.error`, an uncaught error or an unhandled
 * rejection its page raised, or a load from its Storybook's origin that failed or got an HTTP error status.
 *
 * @public
 */
export interface ReportPageError {
  /**
   * `console.error`, an uncaught error (`error`), an unhandled rejection (`unhandledrejection`), or a load of a file
   * (`load`).
   */
  kind: 'console.error' | 'error' | 'unhandledrejection' | 'load'
  /**
   * The message, cut to 500 characters, or a load's full URL. A `console.error`'s arguments are joined by spaces, and
   * an error, thrown, rejected or logged, is described by its stack, whose first line is `Name: message`.
   */
  text: string
  /**
   * A load's network error, such as `net::ERR_EMPTY_RESPONSE`, or its HTTP status, such as `HTTP 404`. Only on a load.
   */
  loadError?: string
  /**
   * `fail` when it fails `test`, by the story's or the config's `pageErrors: 'fail'`; `warn` when it's only listed, by
   * `pageErrors: 'warn'`.
   */
  severity: 'fail' | 'warn'
}

/**
 * A host a snapshot's page sent real network requests to in `test`, which the config's `silenceHosts` doesn't match: a
 * `fetch`, XHR, EventSource or WebSocket request to an origin other than the story's document's, over the network or
 * passed on by a service worker.
 *
 * @public
 */
export interface ReportRealRequest {
  /**
   * The host, such as `api.example.com` or `127.0.0.1:6007`, with its port when it isn't the scheme's default.
   */
  host: string
  /**
   * `fail` when it fails `test`, by the story's or the config's `realRequests: 'fail'`; `warn` when it's only listed,
   * by `realRequests: 'warn'`.
   */
  severity: 'fail' | 'warn'
}

/**
 * The paths of an entry's images, relative to the report folder, with `/`. `null` for an image the entry has none of.
 *
 * @public
 */
export interface ReportImages {
  /**
   * The baseline's image.
   */
  baseline: string | null
  /**
   * The snapshot's image. A broken story's image of its page is here.
   */
  snapshot: string | null
  /**
   * The visual diff.
   */
  diff: string | null
  /**
   * The capture the snapshot was compared with, for a broken story whose captures disagreed: `update`'s first capture
   * of a story that changed after it, or its first load of an unstable one. `null` everywhere else.
   */
  compared: string | null
}

/**
 * What every entry holds, in the order of the document's fields.
 *
 * @public
 */
export interface ReportEntryFields {
  /**
   * The Storybook's name.
   */
  storybook: string
  /**
   * The snapshot's key, unique within a Storybook. An orphan's is its file's stem.
   */
  id: string
  /**
   * What the entry is of: a story, the only kind in v1.
   */
  kind: 'story'
  /**
   * The story's ID, or `null` for an orphan or a deleted baseline.
   */
  story: string | null
  /**
   * The story's stories file, or `null` for an orphan or a deleted baseline.
   */
  importPath: string | null
  /**
   * The mode, or `null` for the default capture.
   */
  mode: string | null
  /**
   * One line for people.
   */
  message: string
  /**
   * Whether it passed on a retry, or in `update` another load decided.
   */
  flaky: boolean
  /**
   * How many captures it took.
   */
  attempts: number
  /**
   * How many pixels the first capture differs by and how many are allowed: for a snapshot that differs, one that
   * passed on a retry, and a baseline `update` wrote because it differed. Otherwise `null`. On a size difference
   * `differ` counts the padding too and can be at most `allowed`, since the size alone makes it differ.
   */
  pixels: ReportPixels | null
  /**
   * The sizes of a size difference, otherwise `null`.
   */
  size: ReportSize | null
  /**
   * A broken story's details or, in `test`, the first capture's for a snapshot that passed on a retry after its
   * story's `play` threw. Otherwise `null`.
   */
  details: ReportBrokenDetails | null
  /**
   * The hints on a failure.
   */
  hints: ReportHint[]
  /**
   * The console messages of the capture whose images are listed.
   */
  console: ReportConsoleMessage[]
  /**
   * The page errors of every load of the snapshot in the run that no expected page error matches, each once, in the
   * order first seen. They never change its status. Empty for an orphan, a deleted baseline, and a snapshot whose
   * `pageErrors` is `'off'`.
   */
  pageErrors: ReportPageError[]
  /**
   * The story's own expected page errors that matched none of the snapshot's page errors, as written: a string as JSON,
   * such as `"Failed to fetch"`, and a regular expression as its literal, such as `/timeout/i`. A warning, never a
   * failure. Empty for a broken snapshot, an orphan and a deleted baseline.
   */
  staleExpectedPageErrors: string[]
  /**
   * The baseline's path, relative to the config folder, with `/`.
   */
  baseline: string
  /**
   * The entry's images.
   */
  images: ReportImages
}

/**
 * An entry of a `test` report, by status.
 *
 * @public
 */
export type TestReportEntry = ReportEntryFields &
  (
    | {
        /**
         * It passed, maybe on a retry.
         */
        status: 'passed'
        /**
         * None for a pass.
         */
        reason: null
      }
    | {
        /**
         * It differs from its baseline beyond tolerance.
         */
        status: 'differs'
        /**
         * Whether pixels or the size made it differ.
         */
        reason: ReportDiffReason
      }
    | {
        /**
         * Its story is broken.
         */
        status: 'broken'
        /**
         * Why the story is broken.
         */
        reason: ReportBrokenReason
      }
    | {
        /**
         * It has no baseline.
         */
        status: 'missing'
        /**
         * None for a missing baseline.
         */
        reason: null
      }
    | {
        /**
         * It's an orphan.
         */
        status: 'orphan'
        /**
         * None for an orphan.
         */
        reason: null
      }
  ) & {
    /**
     * The hosts of the real network requests of every load of the snapshot in the run, each once, in the order first
     * seen, apart from those `silenceHosts` matches. They never change its status. Empty for an orphan, and for a
     * snapshot whose `realRequests` is `'off'`, the default.
     */
    realRequests: ReportRealRequest[]
  }

/**
 * An entry of an `update` report, by status.
 *
 * @public
 */
export type UpdateReportEntry = ReportEntryFields &
  (
    | {
        /**
         * Its baseline was written.
         */
        status: 'written'
        /**
         * Whether the baseline was missing or differed.
         */
        reason: 'missing' | 'differs'
      }
    | {
        /**
         * Its baseline, an orphan, was deleted.
         */
        status: 'deleted'
        /**
         * None for a deleted baseline.
         */
        reason: null
      }
    | {
        /**
         * Its story is broken.
         */
        status: 'broken'
        /**
         * Why the story is broken.
         */
        reason: ReportBrokenReason
      }
  ) & {
    /**
     * The hosts the page really requested.
     */
    realRequestHosts: string[]
    /**
     * The hosts of remote content that differed between loads.
     */
    remoteContentHosts: string[]
  }

/**
 * A `test` report's counts. `passed` includes the flaky snapshots.
 *
 * @public
 */
export interface TestReportCounts {
  /**
   * Snapshots that passed, flaky ones included.
   */
  passed: number
  /**
   * Snapshots that passed on a retry.
   */
  flaky: number
  /**
   * Snapshots that differ.
   */
  differs: number
  /**
   * Broken stories.
   */
  broken: number
  /**
   * Snapshots with no baseline.
   */
  missing: number
  /**
   * Baselines no story makes.
   */
  orphan: number
}

/**
 * An `update` report's counts.
 *
 * @public
 */
export interface UpdateReportCounts {
  /**
   * Baselines written.
   */
  written: number
  /**
   * Baselines deleted.
   */
  deleted: number
  /**
   * Baselines kept as they were.
   */
  kept: number
  /**
   * Broken stories.
   */
  broken: number
  /**
   * Snapshots another load decided.
   */
  flaky: number
}

/**
 * A story a warning is about.
 *
 * @public
 */
export interface ReportStoryRef {
  /**
   * The Storybook's name.
   */
  storybook: string
  /**
   * The story's ID.
   */
  story: string
}

/**
 * A warning of an `update` run.
 *
 * @public
 */
export interface ReportWarning {
  /**
   * What the warning is about.
   */
  kind: 'real-requests' | 'remote-content'
  /**
   * The host.
   */
  host: string
  /**
   * The stories that used it.
   */
  stories: ReportStoryRef[]
  /**
   * The warning for people.
   */
  message: string
}

/**
 * Why a run exited 2.
 *
 * @public
 */
export interface ReportRunError {
  /**
   * What went wrong, for people.
   */
  message: string
  /**
   * The unreachable Storybooks.
   */
  storybooks: ReportStorybook[]
}

/**
 * The document a `test` run leaves.
 *
 * @public
 */
export interface TestReport {
  /**
   * The document's version.
   */
  version: typeof reportVersion
  /**
   * The CLI's version.
   */
  visualCheck: string
  /**
   * The command that ran.
   */
  command: 'test'
  /**
   * Whether it was `test --consistency`.
   */
  consistencyOnly: boolean
  /**
   * The exit code.
   */
  exitCode: number
  /**
   * The shard, or `null` without sharding.
   */
  shard: ReportShard | null
  /**
   * How the stories were picked.
   */
  selection: ReportSelection
  /**
   * The report folder, relative to the config folder, or `null` with no config.
   */
  reportDir: string | null
  /**
   * The Storybooks of the run.
   */
  storybooks: ReportStorybook[]
  /**
   * The stories files the Storybooks' `exclude` globs leave out, in config order then index order. Empty on exit 2.
   */
  excluded: ReportExcludedFile[]
  /**
   * The counts.
   */
  counts: TestReportCounts
  /**
   * The entries.
   */
  snapshots: TestReportEntry[]
  /**
   * The hints on the whole run.
   */
  hints: ReportRunHint[]
  /**
   * Always empty for `test`.
   */
  warnings: ReportWarning[]
  /**
   * Why the run exited 2, otherwise `null`.
   */
  error: ReportRunError | null
}

/**
 * The document an `update` run prints.
 *
 * @public
 */
export interface UpdateReport {
  /**
   * The document's version.
   */
  version: typeof reportVersion
  /**
   * The CLI's version.
   */
  visualCheck: string
  /**
   * The command that ran.
   */
  command: 'update'
  /**
   * Always `false` for `update`.
   */
  consistencyOnly: false
  /**
   * The exit code.
   */
  exitCode: number
  /**
   * Always `null` for `update`.
   */
  shard: null
  /**
   * How the stories were picked.
   */
  selection: ReportSelection
  /**
   * The report folder, relative to the config folder, or `null` when it isn't written: no config was found, or the
   * folder itself failed.
   */
  reportDir: string | null
  /**
   * The Storybooks of the run.
   */
  storybooks: ReportStorybook[]
  /**
   * The stories files the Storybooks' `exclude` globs leave out, in config order then index order. Empty on exit 2.
   */
  excluded: ReportExcludedFile[]
  /**
   * The counts.
   */
  counts: UpdateReportCounts
  /**
   * The entries.
   */
  snapshots: UpdateReportEntry[]
  /**
   * The hints on the whole run.
   */
  hints: ReportRunHint[]
  /**
   * The run's warnings.
   */
  warnings: ReportWarning[]
  /**
   * Why the run exited 2, otherwise `null`.
   */
  error: ReportRunError | null
}

/**
 * Either report document.
 *
 * @public
 */
export type Report = TestReport | UpdateReport

/**
 * What {@link testReportOf} assembles a `test` report from: the report without the fields it fills, and its hints
 * when it has any.
 *
 * @public
 */
export type TestReportInput = Omit<TestReport, 'version' | 'command' | 'hints' | 'warnings'> &
  Partial<Pick<TestReport, 'hints'>>

/**
 * What {@link updateReportOf} assembles an `update` report from: the report without the fields it fills, and its
 * hints when it has any.
 *
 * @public
 */
export type UpdateReportInput = Omit<UpdateReport, 'version' | 'command' | 'consistencyOnly' | 'shard' | 'hints'> &
  Partial<Pick<UpdateReport, 'hints'>>

/**
 * Assembles a `test` report. The keys follow the document's order, which `JSON.stringify` keeps.
 *
 * @public
 */
export function testReportOf(input: TestReportInput): TestReport {
  return {
    version: reportVersion,
    visualCheck: input.visualCheck,
    command: 'test',
    consistencyOnly: input.consistencyOnly,
    exitCode: input.exitCode,
    shard: input.shard,
    selection: input.selection,
    reportDir: input.reportDir,
    storybooks: input.storybooks,
    excluded: input.excluded,
    counts: input.counts,
    snapshots: input.snapshots,
    hints: input.hints ?? [],
    warnings: [],
    error: input.error,
  }
}

/**
 * Assembles an `update` report. The keys follow the document's order, which `JSON.stringify` keeps.
 *
 * @public
 */
export function updateReportOf(input: UpdateReportInput): UpdateReport {
  return {
    version: reportVersion,
    visualCheck: input.visualCheck,
    command: 'update',
    consistencyOnly: false,
    exitCode: input.exitCode,
    shard: null,
    selection: input.selection,
    reportDir: input.reportDir,
    storybooks: input.storybooks,
    excluded: input.excluded,
    counts: input.counts,
    snapshots: input.snapshots,
    hints: input.hints ?? [],
    warnings: input.warnings,
    error: input.error,
  }
}

/**
 * Gives a `test` report's counts before anything is counted.
 *
 * @public
 */
export function emptyTestCounts(): TestReportCounts {
  return { passed: 0, flaky: 0, differs: 0, broken: 0, missing: 0, orphan: 0 }
}

/**
 * Gives an `update` report's counts before anything is counted.
 *
 * @public
 */
export function emptyUpdateCounts(): UpdateReportCounts {
  return { written: 0, deleted: 0, kept: 0, broken: 0, flaky: 0 }
}

/**
 * Gives the report as one minified JSON document.
 *
 * @public
 */
export function reportJsonOf(report: Report): string {
  return JSON.stringify(report)
}

/**
 * Gives an image's path relative to the report folder: `images/<storybook>/<stem>.<image>.png`. It uses `/` on every
 * OS.
 *
 * @public
 */
export function reportImagePathOf(storybook: string, stem: string, image: keyof ReportImages): string {
  return `images/${storybook}/${stem}.${image}.png`
}
