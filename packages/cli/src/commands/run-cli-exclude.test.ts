import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, afterEach, describe, expect, it } from 'vitest'
import type { TestReport } from '../report/report-document.js'
import {
  cleanUpRuns,
  createProject,
  defaultRunSnapshot,
  fakeBrowser,
  headerOf,
  printed,
  removeMarkerFolder,
  reportFolderIn,
  startStorybook,
  withoutTimes,
} from './run-cli.fixture.js'
import { runCli } from './run-cli.js'

afterEach(cleanUpRuns)
afterAll(removeMarkerFolder)

/**
 * The options read of a Storybook whose `./b.stories.tsx` fails to load, as twenty's broken files did.
 */
const bFails = { read: { failed: { './b.stories.tsx': 'TypeError: n.div is not a function' } } }

/**
 * The note a run prints for the one stories file, with its two stories, that `exclude` leaves out.
 */
const excludedNote = 'storybooks.web.exclude leaves out 1 stories file with 2 stories. Their baselines are kept.'

/**
 * Makes a project whose Storybook `web` lists `a` in `./a.stories.tsx` and `b1` and `b2` in `./b.stories.tsx`, with
 * the given `exclude` globs and a baseline for each of `baselines`. Returns the project and its baselines folder.
 */
async function createExcludingRun(
  exclude: string[],
  baselines: string[],
): Promise<{ project: string; folder: string }> {
  const url = await startStorybook(['a', 'b1', 'b2'], {
    a: './a.stories.tsx',
    b1: './b.stories.tsx',
    b2: './b.stories.tsx',
  })
  const project = createProject({
    'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}', exclude: ${JSON.stringify(exclude)} } } }\n`,
    'a.stories.tsx': '',
    'b.stories.tsx': '',
  })
  const folder = join(project, '.visual-check', 'baselines')

  mkdirSync(folder, { recursive: true })

  for (const id of baselines) {
    writeFileSync(join(folder, `${id}.png`), defaultRunSnapshot)
  }

  return { project, folder }
}

/**
 * Reads the `report.json` of the report folder beside the project's config.
 */
function readReport(project: string): TestReport {
  return JSON.parse(readFileSync(join(reportFolderIn(project), 'report.json'), 'utf8')) as TestReport
}

describe('runCli with storybooks.<name>.exclude', () => {
  it('never loads an excluded stories file, keeps its baselines, and passes test, listing it in the report', async () => {
    const { project } = await createExcludingRun(['b.stories.tsx'], ['a', 'b1', 'b2.dark'])
    const { options, record } = fakeBrowser({}, bFails)
    const result = await runCli(['test', '--all'], {}, project, options)

    expect(result.exitCode).toBe(0)
    expect(withoutTimes(result.stdout).split('\n').slice(0, 3)).toEqual([
      headerOf('test', 1),
      excludedNote,
      '✓ web  a  N ms',
    ])
    expect(record.reads.flatMap(({ files }) => files.map(({ importPath }) => importPath))).toEqual(['./a.stories.tsx'])
    expect(readReport(project)).toMatchObject({
      exitCode: 0,
      excluded: [{ storybook: 'web', importPath: './b.stories.tsx', stories: 2 }],
      counts: { passed: 1, broken: 0, missing: 0, orphan: 0 },
    })
  })

  it('passes test --consistency in CI with an excluded file whose stories have no baseline', async () => {
    const { project } = await createExcludingRun(['./b.stories.tsx'], ['a'])
    const result = await runCli(['test', '--consistency'], { CI: 'true' }, project, fakeBrowser({}, bFails).options)

    expect(result.exitCode).toBe(0)
    expect(readReport(project).excluded).toEqual([{ storybook: 'web', importPath: './b.stories.tsx', stories: 2 }])
  })

  it('has update keep the baselines an excluded story could own, and delete true orphans', async () => {
    const { project, folder } = await createExcludingRun(['*/never/**', 'b.*'], ['a', 'b1', 'b2.dark', 'gone'])
    const { options } = fakeBrowser({}, bFails)
    const result = await runCli(['update', '--all'], {}, project, options)

    expect(result.exitCode).toBe(0)
    expect(result.stdout).toBe(
      printed(
        headerOf('update', 1),
        excludedNote,
        '✓ web  a  kept',
        '0 written · 1 deleted · 1 kept',
        'deleted .visual-check/baselines/gone.png',
      ),
    )
    expect(result.stderr).toContain('storybooks.web.exclude: "*/never/**" matches no stories file in Storybook web.')
    expect(readdirSync(folder).sort()).toEqual(['a.png', 'b1.png', 'b2.dark.png'])
  })
})
