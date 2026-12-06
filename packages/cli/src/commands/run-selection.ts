import {
  affectedStorybooksIn,
  type ReadStoriesMatchers,
  requiredStorybooksIn,
  type TracedChanges,
  traceChanges,
} from '../affected-stories/affected-stories.js'
import type { FindReachedFiles } from '../affected-stories/fallow-graph.js'
import type { AffectedStorybook } from '../affected-stories/storybook-rules.js'
import { listNames, type ResolvedConfig, type ResolvedStorybook } from '../config/resolve-config.js'
import type { ReportSelection } from '../report/report-document.js'
import type { Story } from '../storybook/read-stories.js'
import type { Selection } from './parse-command-line.js'
import { reportSelectionOf } from './run-report.js'
import type { StorybookSelection } from './run-snapshots.js'
import { type StoryChoice, selectStories } from './select-stories.js'

/**
 * What a run is, as far as the selection it takes with no selection flag goes.
 */
interface SelectionRun {
  /**
   * Whether the `CI` environment variable says the run is in CI.
   */
  ci: boolean
  /**
   * Whether the run is a shard of `test --shard`.
   */
  sharded: boolean
  /**
   * Whether the run is `test --consistency`.
   */
  consistencyOnly: boolean
}

/**
 * Gives the selection a run takes. A selection flag decides it. With none, `test --consistency`, a run in CI and a
 * shard cover every story, and any other run covers the affected stories. `test --consistency` captures nothing, so it
 * works nothing out.
 */
export function effectiveSelectionOf(selection: Selection, run: SelectionRun): Selection {
  if (selection.kind !== 'default') {
    return selection
  }

  return run.consistencyOnly || run.ci || run.sharded ? { kind: 'all' } : { kind: 'affected' }
}

/**
 * A Storybook in the run, with every story its `index.json` lists, before any story is selected.
 */
interface IndexedStorybook {
  /**
   * The Storybook.
   */
  storybook: ResolvedStorybook
  /**
   * The version of the `storybook` package installed for it, or `undefined` when it can't be read.
   */
  version: string | undefined
  /**
   * Every story its `index.json` lists, whatever the selection, apart from those its `exclude` globs leave out.
   */
  stories: Story[]
  /**
   * The stories its `exclude` globs leave out, in index order.
   */
  excluded: Story[]
}

/**
 * What `workOutRequiredStorybooks` reads.
 */
interface RequiredStorybooksInput {
  /**
   * The selection the run takes, with `default` already turned into `affected` or `all`.
   */
  selection: Selection
  /**
   * Whether the `CI` environment variable says the run is in CI.
   */
  ci: boolean
  /**
   * The ref `--base` names, or `undefined` when the flag isn't given.
   */
  baseRef: string | undefined
  /**
   * The environment, for `GITHUB_BASE_REF`.
   */
  environment: Record<string, string | undefined>
  /**
   * The folder the CLI runs in.
   */
  cwd: string
  /**
   * Each Storybook in the run, in config order.
   */
  storybooks: readonly ResolvedStorybook[]
  /**
   * The baselines folder of every Storybook in the config, those the run leaves out included, absolute paths.
   */
  baselinesFolders: readonly string[]
  /**
   * visual-check's config file, an absolute path.
   */
  configPath: string
  /**
   * The globs, relative to the config file's folder, whose matches select every story or nothing.
   */
  affected: ResolvedConfig['affected']
  /**
   * Finds the files the changed files reach.
   */
  findReachedFiles: FindReachedFiles
  /**
   * Reads a Storybook's stories globs.
   */
  readStoriesMatchers: ReadStoriesMatchers
}

/**
 * The Storybooks a run requires, worked out before any of them is reached.
 *
 * @public
 */
export interface RequiredStorybooks {
  /**
   * The Storybooks the run reaches, checks and covers, in config order.
   */
  required: ResolvedStorybook[]
  /**
   * The Storybooks in the run that it leaves out, since no changed file reaches them, in config order.
   */
  leftOut: ResolvedStorybook[]
  /**
   * The changes traced since the base, set exactly when the selection is `affected`.
   */
  traced: TracedChanges | undefined
}

/**
 * What `workOutRunSelection` reads.
 */
interface RunSelectionInput {
  /**
   * The selection the run takes, with `default` already turned into `affected` or `all`.
   */
  selection: Selection
  /**
   * Each required Storybook, in config order, with every story its `index.json` lists.
   */
  storybooks: readonly IndexedStorybook[]
  /**
   * The changes traced since the base, and the Storybooks the run leaves out.
   */
  required: Pick<RequiredStorybooks, 'traced' | 'leftOut'>
}

/**
 * The stories a run takes, with what it says about how it picked them.
 */
export interface RunSelection {
  /**
   * Each Storybook in the run, in config order, with its selected stories and every story it has.
   */
  selections: StorybookSelection[]
  /**
   * How the run picked its stories, for the report.
   */
  report: ReportSelection
  /**
   * The warning that the affected stories couldn't be worked out, so every story is covered, with its newline, or
   * nothing.
   */
  warning: string
  /**
   * The notes printed after the header: the stories each Storybook's `exclude` leaves out, then that no story is
   * affected, with a hint at `--all`, then the Storybooks the run leaves out, or none.
   */
  notes: string[]
}

/**
 * The hint every note about an empty affected selection ends with.
 */
const allHint = 'Run with --all to cover every story.'

/**
 * Gives the choice of a Storybook's stories that its affected stories make: every story, or those of its affected
 * stories files plus its affected stories by ID.
 */
function choiceOf(affected: AffectedStorybook | undefined): StoryChoice {
  // affectedStorybooksIn gives one entry per Storybook, so `undefined` never comes.
  if (affected === undefined || affected.all) {
    return { kind: 'all' }
  }

  return { kind: 'affected', storiesFiles: affected.storiesFiles, storyIds: affected.storyIds }
}

/**
 * Gives the note of an affected run that selected no story in any Storybook, and didn't fall back: that no file
 * changed since the base, or that no changed file affects a story, each with a hint at `--all`. Gives none for a run
 * that selected a story or fell back.
 */
export function emptySelectionNotesOf(
  traced: Pick<TracedChanges, 'base' | 'changedFiles' | 'fallback'>,
  selections: readonly StorybookSelection[],
): string[] {
  const { base, changedFiles, fallback } = traced

  if (fallback !== null || base === null || changedFiles === null) {
    return []
  }

  if (selections.some(({ stories }) => stories.length > 0)) {
    return []
  }

  if (changedFiles === 0) {
    return [`No files changed since ${base.slice(0, 7)}, so no story is affected. ${allHint}`]
  }

  if (changedFiles === 1) {
    return [`The changed file affects no story. ${allHint}`]
  }

  return [`None of the ${changedFiles} changed files affects a story. ${allHint}`]
}

/**
 * Gives the warning of a run that couldn't work out its affected stories, with its newline, or nothing when it could.
 */
export function fallbackWarningOf(fallback: string | null): string {
  if (fallback === null) {
    return ''
  }

  return `Warning: visual-check can't work out the affected stories, so it covers every story: ${fallback}.\n`
}

/**
 * Gives the note that names the Storybooks a run leaves out, since no changed file reaches them, or none.
 */
export function leftOutNotesOf(leftOut: readonly { name: string }[]): string[] {
  const names = leftOut.map(({ name }) => name)

  if (names.length === 0) {
    return []
  }

  if (names.length === 1) {
    return [`Storybook ${listNames(names)} is left out, since no changed file reaches it.`]
  }

  return [`Storybooks ${listNames(names)} are left out, since no changed file reaches them.`]
}

/**
 * Counts a noun: `1 story`, `2 stories`.
 */
function countOf(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`
}

/**
 * Gives a note for each Storybook whose `exclude` globs leave stories out, in the order given: how many stories files
 * and stories they leave out, and that their baselines are kept.
 */
export function excludedNotesOf(
  storybooks: readonly { storybook: { name: string }; excluded: readonly Story[] }[],
): string[] {
  return storybooks.flatMap(({ storybook, excluded }) => {
    if (excluded.length === 0) {
      return []
    }

    const files = new Set(excluded.map(({ importPath }) => importPath)).size

    return [
      `storybooks.${storybook.name}.exclude leaves out ${countOf(files, 'stories file', 'stories files')} with ` +
        `${countOf(excluded.length, 'story', 'stories')}. Their baselines are kept.`,
    ]
  })
}

/**
 * Works out the Storybooks a run requires, before any of them is reached. A run that doesn't cover the affected
 * stories, or does in CI, requires every Storybook in it. A local affected run traces the changed files since the
 * base once, then requires only the Storybooks `requiredStorybooksIn` says, reading their stories globs with
 * `readStoriesMatchers`, and leaves the others out. An affected run, in CI or not, gives the traced changes.
 *
 * @throws {InvalidBaseError} When `--base` names no commit in the repository.
 */
export async function workOutRequiredStorybooks(input: RequiredStorybooksInput): Promise<RequiredStorybooks> {
  const { storybooks } = input

  if (input.selection.kind !== 'affected') {
    return { required: [...storybooks], leftOut: [], traced: undefined }
  }

  const traced = await traceChanges({
    baseRef: input.baseRef,
    environment: input.environment,
    cwd: input.cwd,
    storybooks,
    baselinesFolders: input.baselinesFolders,
    configPath: input.configPath,
    affected: input.affected,
    findReachedFiles: input.findReachedFiles,
  })

  if (input.ci) {
    return { required: [...storybooks], leftOut: [], traced }
  }

  const flags = await requiredStorybooksIn(traced, storybooks, input.readStoriesMatchers)

  return {
    required: storybooks.filter((_storybook, index) => flags[index]),
    leftOut: storybooks.filter((_storybook, index) => !flags[index]),
    traced,
  }
}

/**
 * Works out the stories a run takes in each required Storybook. `all` keeps every story and `filter` the stories whose
 * ID it matches. `affected` reads the traced changes with the config file's `affected` globs, and keeps the affected
 * stories: the stories of the affected stories files and the stories of the changed baselines, or every story of a
 * Storybook a change reaches as a whole; when that can't be worked out, it keeps every story, with a warning that
 * says why. Each Storybook whose `exclude` globs leave stories out gets a note that counts them. An affected run that
 * keeps no story at all gets a note that hints at `--all`, and one that leaves Storybooks out a note that names them.
 */
export async function workOutRunSelection(input: RunSelectionInput): Promise<RunSelection> {
  const { selection, storybooks } = input
  const { traced, leftOut } = input.required

  if (traced === undefined) {
    const choice: StoryChoice = selection.kind === 'filter' ? selection : { kind: 'all' }

    return {
      selections: storybooks.map((storybook) => ({
        ...storybook,
        stories: selectStories(storybook.stories, choice),
        allStories: storybook.stories,
      })),
      report: reportSelectionOf(selection),
      warning: '',
      notes: excludedNotesOf(storybooks),
    }
  }

  const affected = await affectedStorybooksIn(
    traced,
    storybooks.map(({ storybook, stories }) => ({
      dir: storybook.dir,
      configDir: storybook.configDir,
      storiesFiles: [...new Set(stories.map((story) => story.importPath))],
      baselines: storybook.baselines,
      storyIds: stories.map((story) => story.id),
    })),
  )
  const selections = storybooks.map((storybook, index) => ({
    ...storybook,
    stories: selectStories(storybook.stories, choiceOf(affected[index])),
    allStories: storybook.stories,
  }))

  return {
    selections,
    report: { by: 'affected', base: traced.base, changedFiles: traced.changedFiles, fallback: traced.fallback },
    warning: fallbackWarningOf(traced.fallback),
    notes: [...excludedNotesOf(storybooks), ...emptySelectionNotesOf(traced, selections), ...leftOutNotesOf(leftOut)],
  }
}
