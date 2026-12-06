import { createServer } from 'node:http'
import { afterEach, describe, expect, it } from 'vitest'
import { checkStorybooks } from './check-storybooks.js'
import {
  cleanUpRuns,
  createProject,
  installStorybook,
  listen,
  startStorybook,
  takeUnusedUrl,
} from './run-cli.fixture.js'

afterEach(cleanUpRuns)

describe('checkStorybooks', () => {
  it('names each unreachable Storybook and its URL, in config order', async () => {
    const project = createProject({})
    const [docs, web] = [await takeUnusedUrl(), await takeUnusedUrl()]
    const checks = await checkStorybooks(
      [
        { name: 'docs', dir: project, url: docs, exclude: [] },
        { name: 'shop', dir: project, url: await startStorybook(['a']), exclude: [] },
        { name: 'web', dir: project, url: web, exclude: [] },
      ],
      project,
    )

    expect(checks).toMatchObject({
      unreachable: [
        { name: 'docs', url: docs },
        { name: 'web', url: web },
      ],
    })
  })

  it('names no unreachable Storybook for one that answers with an error', async () => {
    const project = createProject({})
    const url = await listen(
      createServer((_request, response) => {
        response.statusCode = 500
        response.end()
      }),
    )
    const checks = await checkStorybooks([{ name: 'web', dir: project, url, exclude: [] }], project)

    expect(checks).toMatchObject({ problems: [expect.any(String)], unreachable: [] })
  })

  it('names a Storybook whose story page redirects, after reading its index', async () => {
    const project = createProject({})
    const url = await listen(
      createServer((request, response) => {
        if (request.url?.startsWith('/iframe.html') === true) {
          response.statusCode = 301
          response.setHeader('location', '/iframe')
        }

        response.end(JSON.stringify({ v: 5, entries: {} }))
      }),
    )
    const checks = await checkStorybooks([{ name: 'web', dir: project, url, exclude: [] }], project)

    expect(checks).toMatchObject({
      problems: [expect.stringContaining(`Storybook web's story page at ${url}/iframe.html?viewMode=story redirects`)],
      unreachable: [],
    })
  })

  it('leaves out the stories its exclude globs match, and warns of a glob that matches no stories file', async () => {
    const project = createProject({
      'button.stories.tsx': '',
      'src/broken.stories.tsx': '',
      'src/ok.stories.tsx': '',
    })
    const url = await startStorybook(['a', 'b', 'c'], { b: './src/broken.stories.tsx', c: './src/ok.stories.tsx' })
    const checks = await checkStorybooks(
      [{ name: 'web', dir: project, url, exclude: ['src/broken.stories.tsx', 'src/gone/**'] }],
      project,
    )

    expect(checks).toMatchObject({
      storybooks: [
        {
          stories: [{ id: 'a' }, { id: 'c' }],
          excluded: [{ id: 'b', importPath: './src/broken.stories.tsx' }],
        },
      ],
    })
    expect(checks.warnings).toContain('storybooks.web.exclude: "src/gone/**" matches no stories file in Storybook web.')
  })

  it('names no unreachable Storybook for one whose version is too old', async () => {
    const project = createProject({})

    installStorybook(project, '8.6.0')

    const checks = await checkStorybooks(
      [{ name: 'web', dir: project, url: await takeUnusedUrl(), exclude: [] }],
      project,
    )

    expect(checks).toMatchObject({ problems: [expect.any(String)], unreachable: [] })
  })
})
