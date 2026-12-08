import { spawn, spawnSync } from 'node:child_process'
import {
  closeSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, afterEach, describe, expect, it } from 'vitest'
import type { TestReport } from '../src/index.js'

const binaryPath = fileURLToPath(new URL('../dist/bin.js', import.meta.url))
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }

/**
 * The projects the tests made, removed after each test.
 */
const projects: string[] = []

/**
 * The servers the tests started, closed after each test.
 */
const servers: Server[] = []

/**
 * How long a spawned binary may run before it is killed, in milliseconds.
 */
const timeout = 4_000

/**
 * What a case gives the binary: the folder it runs in and what it adds to the environment.
 */
interface CaseOptions {
  /**
   * The folder the binary runs in. The test's own folder when not given.
   */
  cwd?: string
  /**
   * What the case adds to the environment. `CI` and `GITHUB_STEP_SUMMARY` are stripped from the inherited environment
   * unless they are given here, so a case never inherits `CI=true` from a CI runner nor writes its step summary.
   */
  env?: Record<string, string>
  /**
   * What `docker` is on PATH: `stub`, which answers `docker info` with a running Linux engine, or `none`. `stub` when
   * not given, so no case runs the real `docker`.
   */
  docker?: 'stub' | 'none'
}

/**
 * A folder holding a stub `docker` that answers `docker info` with a running Linux engine and fails any other call.
 */
const stubDockerDir = mkdtempSync(join(tmpdir(), 'visual-check-stub-docker-'))

/**
 * An empty folder, which as PATH holds no `docker`.
 */
const emptyDir = mkdtempSync(join(tmpdir(), 'visual-check-no-docker-'))

writeFileSync(
  join(stubDockerDir, 'docker'),
  `#!/bin/sh\ncase "$1" in\n  info) echo '{"NCPU":4,"MemTotal":17179869184,"OSType":"linux"}';;\n  *) exit 1;;\nesac\n`,
  {
    mode: 0o755,
  },
)

/**
 * Builds the spawn options for a case: the inherited environment without `CI` and `GITHUB_STEP_SUMMARY`, plus what the
 * case adds, and the timeout.
 */
function spawnOptionsOf(options: CaseOptions) {
  const environment = { ...process.env, ...options.env }

  environment.PATH = options.docker === 'none' ? emptyDir : `${stubDockerDir}${delimiter}${process.env.PATH ?? ''}`

  if (options.env?.CI === undefined) {
    delete environment.CI
  }

  if (options.env?.GITHUB_STEP_SUMMARY === undefined) {
    delete environment.GITHUB_STEP_SUMMARY
  }

  return { env: environment, timeout, ...(options.cwd === undefined ? {} : { cwd: options.cwd }) }
}

/**
 * Runs the built binary with the given command-line arguments and returns the spawned process's result.
 */
const run = (options: CaseOptions, ...commandLineArguments: string[]) =>
  spawnSync(process.execPath, [binaryPath, ...commandLineArguments], {
    encoding: 'utf8',
    ...spawnOptionsOf(options),
  })

/**
 * Makes a temporary project holding a `.git` folder, which ends the config search there, and `files`, each a path
 * relative to the project mapped to its content. Returns the project's real path.
 */
function createProject(files: Record<string, string>): string {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'visual-check-bin-')))

  projects.push(root)
  mkdirSync(join(root, '.git'))
  writeFileSync(join(root, '.git', 'HEAD'), 'ref: refs/heads/main\n')

  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), content)
  }

  return root
}

/**
 * Runs the built binary without blocking, so a server in this process can answer it. Resolves with its exit code and
 * the text it wrote.
 */
function runAsynchronously(options: CaseOptions, ...commandLineArguments: string[]) {
  return new Promise<{ status: number | null; stdout: string; stderr: string }>((resolve, reject) => {
    const child = spawn(process.execPath, [binaryPath, ...commandLineArguments], spawnOptionsOf(options))
    let stdout = ''
    let stderr = ''

    child.stdout.setEncoding('utf8').on('data', (chunk: string) => {
      stdout += chunk
    })
    child.stderr.setEncoding('utf8').on('data', (chunk: string) => {
      stderr += chunk
    })
    child.on('error', reject)
    child.on('close', (status) => {
      resolve({ status, stdout, stderr })
    })
  })
}

/**
 * Runs the built binary without blocking, with standard output and standard error both written to one file, as a
 * terminal shows them. Writes to a file are synchronous, so the file keeps the order the binary wrote in. Resolves with
 * its exit code and the file's text.
 */
function runIntoOneFile(options: CaseOptions, ...commandLineArguments: string[]) {
  const path = join(createProject({}), 'output.txt')
  const file = openSync(path, 'w')

  return new Promise<{ status: number | null; output: string }>((resolve, reject) => {
    const child = spawn(process.execPath, [binaryPath, ...commandLineArguments], {
      ...spawnOptionsOf(options),
      stdio: ['ignore', file, file],
    })

    child.on('error', reject)
    child.on('close', (status) => {
      closeSync(file)
      resolve({ status, output: readFileSync(path, 'utf8') })
    })
  })
}

/**
 * Runs the built binary without blocking through a shell, with standard error sent into standard output's pipe as
 * `2>&1` does, and resolves with its exit code and what came out of the pipe, in order.
 */
function runThroughOnePipe(options: CaseOptions, ...commandLineArguments: string[]) {
  return new Promise<{ status: number | null; output: string }>((resolve, reject) => {
    const child = spawn(
      '/bin/sh',
      ['-c', 'exec "$0" "$@" 2>&1', process.execPath, binaryPath, ...commandLineArguments],
      { ...spawnOptionsOf(options), stdio: ['ignore', 'pipe', 'inherit'] },
    )
    let output = ''

    child.stdout?.setEncoding('utf8').on('data', (chunk: string) => {
      output += chunk
    })
    child.on('error', reject)
    child.on('close', (status) => {
      resolve({ status, output })
    })
  })
}

/**
 * Replaces the elapsed time a `test`'s counts line ends with by ` · N`, since it varies from run to run.
 */
function withoutElapsed(text: string): string {
  return text.replace(/ · (\d+ ms|\d+\.\d+s|\d+m \d+s)$/gm, ' · N')
}

/**
 * Starts the server on a free port, to be closed after the test. Returns its URL.
 */
async function listen(server: Server): Promise<string> {
  servers.push(server)
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve)
  })

  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`
}

/**
 * Takes a port nothing listens on: listens on a free port, reads it and closes that server. Returns the URL it had.
 */
async function takeUnusedUrl(): Promise<string> {
  const server = createServer()

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve)
  })

  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

  await new Promise<void>((resolve) => {
    server.close(() => {
      resolve()
    })
  })

  return url
}

/**
 * Starts a server on a free port that records the URL of every request it gets. Returns its address and the record.
 */
async function startRecordingServer(): Promise<{ url: string; requests: string[] }> {
  const requests: string[] = []
  const url = await listen(
    createServer((request, response) => {
      requests.push(request.url ?? '')
      response.end('{}')
    }),
  )

  return { url, requests }
}

/**
 * Starts a server on a free port that serves a Storybook index with the given entries. Returns its address.
 */
async function startStorybookServer(entries: Record<string, Record<string, unknown>>): Promise<string> {
  return await listen(
    createServer((_request, response) => {
      response.end(JSON.stringify({ v: 5, entries }))
    }),
  )
}

/**
 * Builds an index entry for `button.stories.tsx` with the given ID and the given fields over the story defaults.
 */
function entryOf(id: string, fields: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id,
    title: 'Button',
    name: id,
    importPath: './button.stories.tsx',
    type: 'story',
    subtype: 'story',
    ...fields,
  }
}

/**
 * What a run prints on standard error once it reaches the browser, which it launches in a container to read the
 * per-story options of a Storybook with stories: the stub `docker` fails the image's pull, so the run exits 2 with the
 * pull's failure and both fixes, then the path of the report that holds the error, before printing anything on
 * standard output.
 */
const pullFailure =
  /^docker pull of \S+ for linux\/amd64 failed with exit code 1\.[^\n]*\nStart or install Docker, or set platform: 'host' in the config\.\nReport: \.visual-check\/report\/report\.json\n$/

afterAll(() => {
  rmSync(stubDockerDir, { recursive: true, force: true })
  rmSync(emptyDir, { recursive: true, force: true })
})

afterEach(async () => {
  for (const project of projects.splice(0)) {
    rmSync(project, { recursive: true, force: true })
  }

  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise<void>((resolve) => {
          server.closeAllConnections()
          server.close(() => {
            resolve()
          })
        }),
    ),
  )
})

describe('visual-check binary', () => {
  it('prints the package version for --version', () => {
    const result = run({}, '--version')

    expect(result.status).toBe(0)
    expect(result.stdout).toBe(`${version}\n`)
  })

  it('lists init, test and update for --help', () => {
    const result = run({}, '--help')

    expect(result.status).toBe(0)
    expect(result.stdout).toMatch(/^ {2}init +/m)
    expect(result.stdout).toMatch(/^ {2}test +/m)
    expect(result.stdout).toMatch(/^ {2}update +/m)
  })

  it('lists --yes for --help', () => {
    const result = run({}, '--help')

    expect(result.status).toBe(0)
    expect(result.stdout).toMatch(/^ {2}--yes +/m)
  })

  it('exits 2 with the hint for an unknown flag', () => {
    const result = run({}, '--nope')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain('Run visual-check --help to see the commands and options.')
  })

  it('exits 2 with the hint for an invalid --reporter', () => {
    const result = run({}, 'test', '--reporter', 'nope')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain("--reporter takes live, log or json. Got 'nope'.")
    expect(result.stderr).toContain('Run visual-check --help to see the commands and options.')
  })

  it('prints the error document and writes the error report for test --reporter json with an unknown flag', () => {
    const project = createProject({
      'visual-check.config.mjs': "export default { storybooks: { web: { url: 'http://127.0.0.1:6006' } } }\n",
    })
    const result = run({ cwd: project }, 'test', '--reporter', 'json', '--bogus')
    const reportJson = readFileSync(join(project, '.visual-check', 'report', 'report.json'), 'utf8')

    expect(result.status).toBe(2)
    expect(result.stdout).toBe(reportJson)
    expect((JSON.parse(reportJson) as TestReport).error?.message).toMatch(/^Unknown option '--bogus'/)
    expect(result.stderr).toMatch(/^Unknown option '--bogus'/)
    expect(result.stderr.endsWith('Report: .visual-check/report/report.json\n')).toBe(true)
  })

  it('exits 2 when --all and --filter are given together', () => {
    const result = run({}, 'test', '--all', '--filter', 'x')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain("--all, --affected and --filter can't be used together")
  })

  it('exits 2 for update when CI is set, before reaching any Storybook', async () => {
    const { url, requests } = await startRecordingServer()
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}' } } }\n`,
    })
    const result = await runAsynchronously({ cwd: project, env: { CI: 'true' } }, 'update')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain('visual-check update only runs locally, and the CI environment variable is set.')
    expect(requests).toEqual([])
  })

  it('exits 2 for --url with several Storybooks and no --storybook', () => {
    const project = createProject({
      'visual-check.config.mjs':
        "export default { storybooks: { web: { url: 'http://127.0.0.1:6006' }, docs: { url: 'http://127.0.0.1:6007' } } }\n",
    })
    const result = run({ cwd: project }, 'test', '--url', 'http://127.0.0.1:1')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain("--url sets one Storybook's URL")
    expect(result.stderr).toContain('--storybook')
  })

  it('exits 2 for a malformed --url before looking for a config', () => {
    const project = createProject({})
    const result = run({ cwd: project }, 'test', '--url', 'nope')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain("--url takes an http: or https: URL, such as 'http://127.0.0.1:6006'. Got 'nope'.")
    expect(result.stderr).toContain('Run visual-check --help to see the commands and options.')
    expect(result.stderr).not.toContain('No visual-check.config.ts')
  })

  it('exits 2 with the config error for an unknown config key', () => {
    const project = createProject({
      'visual-check.config.mjs': "export default { storybooks: { web: { url: 'http://127.0.0.1:6006' } }, nope: 1 }\n",
    })
    const result = run({ cwd: project }, 'test', '--all')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain('nope: unknown key')
  })

  it('exits 2 and points to init when no config is found', () => {
    const project = createProject({})
    const result = run({ cwd: project }, 'test', '--all')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain('No visual-check.config.ts')
    expect(result.stderr).toContain('visual-check init')
  })

  it('exits 2 for a config URL with a login, naming the fix and never printing the password', () => {
    const project = createProject({
      'visual-check.config.mjs':
        "export default { storybooks: { web: { url: { local: 'http://127.0.0.1:6006', ci: 'https://user:hunter2@example.com' } } } }\n",
    })
    const result = run({ cwd: project }, 'test', '--all')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain(
      'storybooks.web.url.ci: holds a user name or password. visual-check sends no login:',
    )
    expect(result.stderr).toContain('serve Storybook where visual-check runs')
    expect(result.stdout + result.stderr).not.toContain('hunter2')
  })

  it('exits 2 for a --url with a login, never printing the password', () => {
    const project = createProject({})
    const result = run({ cwd: project }, 'test', '--url', 'https://user:hunter2@example.com')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain("--url can't hold a user name or password. visual-check sends no login:")
    expect(result.stderr).toContain('Run visual-check --help to see the commands and options.')
    expect(result.stdout + result.stderr).not.toContain('hunter2')
  })

  it('never prints a password behind a protocol that is not http or a malformed URL', () => {
    const flagResult = run({ cwd: createProject({}) }, 'test', '--url', 'ftp://u:hunter2@h')
    const configResult = run(
      {
        cwd: createProject({
          'visual-check.config.mjs': "export default { storybooks: { web: { url: 'user:hunter2@host:6006' } } }\n",
        }),
      },
      'test',
    )

    expect(flagResult.status).toBe(2)
    expect(flagResult.stdout + flagResult.stderr).not.toContain('hunter2')
    expect(configResult.status).toBe(2)
    expect(configResult.stderr).toContain('storybooks.web.url: must be an http: or https: URL string')
    expect(configResult.stdout + configResult.stderr).not.toContain('hunter2')
  })

  it('exits 2 for init without --yes when stdin or stdout is no TTY, or CI is set, and writes nothing', () => {
    const project = createProject({
      'package.json': '{ "name": "web-app" }\n',
      '.storybook/main.ts': 'export default {}\n',
    })
    /**
     * Reads every file of the project outside `.git`, by path.
     */
    const filesOf = () =>
      Object.fromEntries(
        readdirSync(project, { recursive: true, withFileTypes: true })
          .filter((entry) => entry.isFile())
          .map((entry) => join(entry.parentPath, entry.name))
          .filter((path) => !relative(project, path).startsWith(`.git${sep}`))
          .map((path) => [relative(project, path), readFileSync(path, 'utf8')]),
      )

    spawnSync('git', ['init', '-q'], { cwd: project })

    const before = filesOf()
    const result = run({ cwd: project }, 'init')

    expect(result.status).toBe(2)
    expect(result.stdout).toBe('')
    expect(result.stderr).toBe(
      "visual-check init asks questions, and there's no terminal to ask them in. Run it in a terminal, or pass --yes to take every default.\n",
    )
    expect(filesOf()).toEqual(before)
  })

  it('exits 2 when a Storybook has no URL for the environment', () => {
    const project = createProject({
      'visual-check.config.mjs':
        "export default { storybooks: { web: { url: { local: 'http://127.0.0.1:6006' } } } }\n",
    })
    const result = run({ cwd: project, env: { CI: 'true' } }, 'test')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain('Storybook web has no URL for CI')
  })
})

describe('visual-check binary reaching Storybooks', () => {
  it('exits 2 at once for a Storybook that is down, naming it and its URL', async () => {
    const down = await takeUnusedUrl()
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${down}' } } }\n`,
    })
    const started = Date.now()
    const result = await runAsynchronously({ cwd: project }, 'test', '--all')

    expect(result.status).toBe(2)
    expect(Date.now() - started).toBeLessThan(2_000)
    expect(result.stderr).toContain(`Storybook web doesn't answer at ${down}/index.json (ECONNREFUSED)`)
    expect(result.stderr).not.toContain('--storybook')
  })

  it('exits 2 for a Storybook that is down, writing a report whose error names it', async () => {
    const down = await takeUnusedUrl()
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${down}' } } }\n`,
    })
    const result = await runAsynchronously({ cwd: project }, 'test', '--all', '--reporter', 'json')
    const report = JSON.parse(
      readFileSync(join(project, '.visual-check', 'report', 'report.json'), 'utf8'),
    ) as TestReport

    expect(result.status).toBe(2)
    expect(result.stdout).toBe(`${JSON.stringify(report)}\n`)
    expect(result.stderr.endsWith('Report: .visual-check/report/report.json\n')).toBe(true)
    expect(report).toEqual({
      version: 1,
      visualCheck: version,
      command: 'test',
      consistencyOnly: false,
      exitCode: 2,
      shard: null,
      selection: { by: 'all', base: null, changedFiles: null, fallback: null },
      reportDir: '.visual-check/report',
      storybooks: [{ name: 'web', url: down }],
      excluded: [],
      counts: { passed: 0, flaky: 0, differs: 0, broken: 0, missing: 0, orphan: 0 },
      snapshots: [],
      hints: [],
      warnings: [],
      error: {
        message: expect.stringContaining(`Storybook web doesn't answer at ${down}/index.json (ECONNREFUSED)`),
        storybooks: [{ name: 'web', url: down }],
      },
    } satisfies TestReport)
  })

  it('exits 2 with both fixes when there is no docker command, before it looks at a Storybook', async () => {
    const down = await takeUnusedUrl()
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${down}' } } }\n`,
    })
    const result = await runAsynchronously({ cwd: project, docker: 'none' }, 'test', '--all')

    expect(result.status).toBe(2)
    expect(result.stdout).toBe('')
    expect(result.stderr).toContain(
      "visual-check runs the browser in Docker, and there's no docker command on PATH.\n" +
        "Start or install Docker, or set platform: 'host' in the config.\n",
    )
    expect(result.stderr).not.toContain('Storybook web')
  })

  it('suggests --storybook when one of several Storybooks is down', async () => {
    const url = await startStorybookServer({ a: entryOf('button--primary') })
    const down = await takeUnusedUrl()
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { dir: 'web', url: '${url}' }, docs: { dir: 'docs', url: '${down}' } } }\n`,
      'web/button.stories.tsx': '',
    })
    const result = await runAsynchronously({ cwd: project }, 'test', '--all')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain(`Storybook docs doesn't answer at ${down}/index.json`)
    expect(result.stderr).toContain('To check one Storybook on its own, pass --storybook <name>.')
  })

  it('exits 2 for a Storybook that answers 401, saying it asks for a login', async () => {
    const url = await listen(
      createServer((_request, response) => {
        response.statusCode = 401
        response.end()
      }),
    )
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}' } } }\n`,
    })
    const result = await runAsynchronously({ cwd: project }, 'test', '--all')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain(`Storybook web asks for a login at ${url}/index.json (HTTP 401 Unauthorized).`)
    expect(result.stderr).toContain('visual-check sends no login: serve Storybook where visual-check runs')
  })

  it('exits 2 for a stories file the index lists and the disk lacks', async () => {
    const url = await startStorybookServer({ a: entryOf('button--primary') })
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}' } } }\n`,
    })
    const result = await runAsynchronously({ cwd: project }, 'test', '--all')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain("lists stories files that aren't on disk: button.stories.tsx")
  })

  it('counts stories only, not docs or test entries, and launches no browser for an index without stories', async () => {
    const url = await startStorybookServer({
      c: entryOf('button--primary:test', { subtype: 'test' }),
      d: entryOf('button--docs', { type: 'docs', subtype: undefined }),
    })
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}' } } }\n`,
      'button.stories.tsx': '',
    })
    const result = await runAsynchronously({ cwd: project }, 'test', '--all')

    expect(result.status).toBe(0)
    expect(withoutElapsed(result.stdout)).toBe(
      `visual-check ${version} · test · 0 snapshots · 4 workers\n0 passed · N\nReport: .visual-check/report/report.json\n`,
    )
    expect(result.stderr).toBe('')
  })

  it('writes the step summary of a test, in log without a TTY, its header on stdout with no colour', async () => {
    const url = await startStorybookServer({ c: entryOf('button--primary:test', { subtype: 'test' }) })
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}' } } }\n`,
      'button.stories.tsx': '',
    })
    const summary = join(project, 'summary.md')
    const result = await runAsynchronously({ cwd: project, env: { GITHUB_STEP_SUMMARY: summary } }, 'test', '--all')

    expect(result.status).toBe(0)
    expect(readFileSync(summary, 'utf8')).toBe(`### visual-check ${version} · test\n\n0 passed\n`)
    expect(result.stdout.startsWith(`visual-check ${version} · test · 0 snapshots · 4 workers\n`)).toBe(true)
    // The escape every ANSI sequence starts with.
    expect(result.stdout + result.stderr).not.toContain('\u001b[')
  })

  it('writes the error to the step summary of a test whose Storybook is down', async () => {
    const down = await takeUnusedUrl()
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${down}' } } }\n`,
    })
    const summary = join(project, 'summary.md')
    const result = await runAsynchronously({ cwd: project, env: { GITHUB_STEP_SUMMARY: summary } }, 'test', '--all')

    expect(result.status).toBe(2)
    expect(readFileSync(summary, 'utf8')).toMatch(
      new RegExp(`^### visual-check ${version} · test\\n\\nThe run stopped with exit code 2:\\n\\n {4}`),
    )
    expect(readFileSync(summary, 'utf8')).toContain(`Storybook web doesn't answer at ${down}/index.json (ECONNREFUSED)`)
  })

  it("ends the run's output with the report line, after a warning on standard error", async () => {
    const url = await startStorybookServer({ c: entryOf('button--primary:test', { subtype: 'test' }) })
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}' } } }\n`,
      'button.stories.tsx': '',
      'node_modules/storybook/package.json': JSON.stringify({ version: '12.0.0' }),
    })
    const result = await runIntoOneFile({ cwd: project }, 'test', '--all')

    expect(result.status).toBe(0)
    expect(withoutElapsed(result.output)).toBe(
      `visual-check ${version} · test · 0 snapshots · 4 workers\n0 passed · N\n` +
        'Warning: Storybook web runs storybook 12.0.0, and visual-check supports 9.1 to 11. The run carries on.\n' +
        'Report: .visual-check/report/report.json\n',
    )
  })

  it.skipIf(process.platform === 'win32')(
    "ends the run's output with the report line through one pipe, after a warning on standard error",
    async () => {
      const url = await startStorybookServer({ c: entryOf('button--primary:test', { subtype: 'test' }) })
      const project = createProject({
        'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}' } } }\n`,
        'button.stories.tsx': '',
        'node_modules/storybook/package.json': JSON.stringify({ version: '12.0.0' }),
      })
      const result = await runThroughOnePipe({ cwd: project }, 'test', '--all')

      expect(result.status).toBe(0)
      expect(withoutElapsed(result.output)).toBe(
        `visual-check ${version} · test · 0 snapshots · 4 workers\n0 passed · N\n` +
          'Warning: Storybook web runs storybook 12.0.0, and visual-check supports 9.1 to 11. The run carries on.\n' +
          'Report: .visual-check/report/report.json\n',
      )
    },
  )

  it('prints exactly one JSON document on stdout for test --reporter json, the rest on stderr', async () => {
    const url = await startStorybookServer({ c: entryOf('button--primary:test', { subtype: 'test' }) })
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}' } } }\n`,
      'button.stories.tsx': '',
    })
    const result = await runAsynchronously({ cwd: project }, 'test', '--all', '--reporter', 'json')

    expect(result.status).toBe(0)
    expect(result.stdout.trimEnd().split('\n')).toHaveLength(1)
    expect(JSON.parse(result.stdout) as TestReport).toEqual({
      version: 1,
      visualCheck: version,
      command: 'test',
      consistencyOnly: false,
      exitCode: 0,
      shard: null,
      selection: { by: 'all', base: null, changedFiles: null, fallback: null },
      reportDir: '.visual-check/report',
      storybooks: [{ name: 'web', url }],
      excluded: [],
      counts: { passed: 0, flaky: 0, differs: 0, broken: 0, missing: 0, orphan: 0 },
      snapshots: [],
      hints: [],
      warnings: [],
      error: null,
    } satisfies TestReport)
    expect(withoutElapsed(result.stderr)).toBe(
      `visual-check ${version} · test · 0 snapshots · 4 workers\n0 passed · N\nReport: .visual-check/report/report.json\n`,
    )
  })

  it('writes the header to stderr as it happens with --reporter json, before the document', async () => {
    const url = await startStorybookServer({ c: entryOf('button--primary:test', { subtype: 'test' }) })
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}' } } }\n`,
      'button.stories.tsx': '',
    })
    const result = await runIntoOneFile({ cwd: project }, 'test', '--all', '--reporter', 'json')
    const [header, document = '', ...rest] = withoutElapsed(result.output).split('\n')

    expect(result.status).toBe(0)
    expect(header).toBe(`visual-check ${version} · test · 0 snapshots · 4 workers`)
    expect(JSON.parse(document)).toMatchObject({ command: 'test', exitCode: 0 })
    expect(rest).toEqual(['0 passed · N', 'Report: .visual-check/report/report.json', ''])
  })

  it('reaches the browser to read the per-story options of every story, even when --filter selects none', async () => {
    const url = await startStorybookServer({ a: entryOf('button--primary'), b: entryOf('button--secondary') })
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}' } } }\n`,
      'button.stories.tsx': '',
    })
    const result = await runAsynchronously({ cwd: project }, 'test', '--filter', 'nothing')

    expect(result.status).toBe(2)
    expect(result.stdout).toBe('')
    expect(result.stderr).toMatch(pullFailure)
  })

  it('narrows the run to one Storybook with --storybook, which --url points at a server', async () => {
    const url = await startStorybookServer({ a: entryOf('button--primary') })
    const down = await takeUnusedUrl()
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { dir: 'web', url: '${down}' }, docs: { dir: 'docs', url: '${down}' } } }\n`,
      'web/button.stories.tsx': '',
    })
    const result = await runAsynchronously({ cwd: project }, 'test', '--all', '--storybook', 'web', '--url', url)

    expect(result.status).toBe(2)
    expect(result.stdout).toBe('')
    expect(result.stderr).toMatch(pullFailure)
  })

  it('exits 2 for a storybook older than 9.1, naming the version, and leaves its index unread', async () => {
    const { url, requests } = await startRecordingServer()
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}' } } }\n`,
      'node_modules/storybook/package.json': JSON.stringify({ version: '9.0.0' }),
    })
    const result = await runAsynchronously({ cwd: project }, 'test', '--all')

    expect(result.status).toBe(2)
    expect(result.stderr).toContain('Storybook web runs storybook 9.0.0, and visual-check needs 9.1 or later.')
    expect(result.stderr).toContain('Upgrade storybook in the current folder.')
    expect(requests).toEqual([])
  })

  it('warns once on standard error for a storybook newer than 11 and carries on', async () => {
    const url = await startStorybookServer({ a: entryOf('button--primary') })
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}' } } }\n`,
      'button.stories.tsx': '',
      'node_modules/storybook/package.json': JSON.stringify({ version: '12.0.0' }),
    })
    const result = await runAsynchronously({ cwd: project }, 'test', '--all')
    const warning =
      'Warning: Storybook web runs storybook 12.0.0, and visual-check supports 9.1 to 11. The run carries on.\n'

    expect(result.status).toBe(2)
    expect(result.stderr.startsWith(warning)).toBe(true)
    expect(result.stderr.slice(warning.length)).toMatch(pullFailure)
    expect(result.stdout).toBe('')
  })

  it('skips the version check when no storybook is installed', async () => {
    const url = await startStorybookServer({ a: entryOf('button--primary') })
    const project = createProject({
      'visual-check.config.mjs': `export default { storybooks: { web: { url: '${url}' } } }\n`,
      'button.stories.tsx': '',
    })
    const result = await runAsynchronously({ cwd: project }, 'test', '--all')

    expect(result.status).toBe(2)
    expect(result.stderr).toMatch(pullFailure)
  })
})
