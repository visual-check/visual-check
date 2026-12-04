import { type ChildProcess, spawn } from 'node:child_process'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { createServer as createHttpServer, type Server } from 'node:http'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

/**
 * A command in a skill's `setup.json`: its words, the program first, and its folder.
 */
interface SetupCommand {
  /**
   * The command's words, the program first.
   */
  command: string[]
  /**
   * The folder the command runs in, relative to `setup.json`'s folder or absolute.
   */
  cwd: string
}

/**
 * What a test writes into a skill's `setup.json`.
 */
interface SetupFile {
  /**
   * The command that runs the CLI.
   */
  cli: SetupCommand
  /**
   * Each Storybook's start command, keyed by its config name. None when not given.
   */
  storybooks?: Record<string, SetupCommand>
}

/**
 * A skill installed into a temp folder.
 */
interface SkillInstall {
  /**
   * The temp folder, which the script runs in.
   */
  folder: string
  /**
   * The copy of the runner script, `<folder>/skill/scripts/run.mjs`.
   */
  script: string
  /**
   * The folder the fakes write their records into.
   */
  stateDir: string
}

/**
 * What a finished script run gave.
 */
interface ScriptResult {
  /**
   * The script's exit code, or `null` when a signal ended it.
   */
  code: number | null
  /**
   * The signal that ended the script, or `null`.
   */
  signal: NodeJS.Signals | null
  /**
   * The bytes the script wrote on stdout.
   */
  stdout: Buffer
  /**
   * What the script wrote on stderr.
   */
  stderr: string
}

/**
 * A process a fake recorded, with the part it plays in the script's trees.
 */
export interface RecordedProcess {
  /**
   * The process's pid.
   */
  pid: number
  /**
   * The part the process plays, such as `keeper of CLI call 2`, which a test names when the process outlives a stop.
   */
  role: string
}

/**
 * A server that answers like a Storybook, one the script didn't start.
 */
interface IndexServer {
  /**
   * The server's URL, `http://127.0.0.1:<port>`.
   */
  url: string
  /**
   * The port the server listens on.
   */
  port: number
  /**
   * Stops the server and closes its open connections.
   */
  close: () => Promise<void>
}

/**
 * A script run in progress.
 */
interface RunningScript {
  /**
   * The script's process.
   */
  child: ChildProcess
  /**
   * Settles once the script and every process holding its stdout or stderr are gone.
   */
  exited: Promise<ScriptResult>
  /**
   * What the script wrote on stderr so far.
   */
  stderr: () => string
  /**
   * Settles once the script's stderr holds `text`, and rejects after `timeoutMs`.
   */
  waitForStderr: (text: string, timeoutMs: number) => Promise<void>
}

/**
 * The runner script under test.
 */
const scriptSource = fileURLToPath(new URL('../skill/scripts/run.mjs', import.meta.url))

/**
 * The fake CLI, which records each call and answers as the env vars a test sets say.
 */
const fakeCliPath = fileURLToPath(new URL('./skill-run-fakes/fake-cli.mjs', import.meta.url))

/**
 * The fake Storybook, which records each start and serves an empty Storybook index.
 */
const fakeStorybookPath = fileURLToPath(new URL('./skill-run-fakes/fake-storybook.mjs', import.meta.url))

/**
 * The index servers `serveIndex` started, closed by `cleanUpScripts`.
 */
const servers: Server[] = []

/**
 * The temp folders the fixtures made, removed by `cleanUpScripts`.
 */
const folders: string[] = []

/**
 * The scripts `runScript` started, killed by `cleanUpScripts`.
 */
const scripts: ChildProcess[] = []

/**
 * Makes a temp folder that `cleanUpScripts` removes.
 */
function temporaryFolder(): string {
  const folder = mkdtempSync(join(tmpdir(), 'visual-check-skill-run-'))

  folders.push(folder)

  return folder
}

/**
 * Installs the runner script into a temp folder as the skill lays it out: `skill/scripts/run.mjs` and
 * `skill/setup.json`, plus a `state/` folder for the fakes' records. A string `setup` is written as it is, for the
 * cases with an invalid `setup.json`.
 *
 * @public
 */
export function installSkill(setup: SetupFile | string): SkillInstall {
  const folder = temporaryFolder()
  const script = join(folder, 'skill', 'scripts', 'run.mjs')
  const stateDir = join(folder, 'state')

  mkdirSync(join(folder, 'skill', 'scripts'), { recursive: true })
  mkdirSync(stateDir)
  copyFileSync(scriptSource, script)
  writeFileSync(
    join(folder, 'skill', 'setup.json'),
    typeof setup === 'string' ? setup : JSON.stringify({ storybooks: {}, ...setup }),
  )

  return { folder, script, stateDir }
}

/**
 * The command that runs the fake CLI.
 *
 * @public
 */
export function fakeCliCommand(): string[] {
  return [process.execPath, fakeCliPath]
}

/**
 * The command that starts a fake Storybook named `name` on `port`, 0 to let the system pick one, with `flags` such as
 * `--fail`.
 *
 * @public
 */
export function fakeStorybookCommand(name: string, port: number, flags: string[] = []): string[] {
  return [process.execPath, fakeStorybookPath, '-p', String(port), '--name', name, ...flags]
}

/**
 * Writes a package whose `storybook` script starts a fake Storybook named `name` on `port`, and returns its start
 * command through npm and its folder.
 *
 * @public
 */
export function npmStorybookPackage(name: string, port: number): SetupCommand {
  const cwd = temporaryFolder()

  // The script holds no quotes, as a real `storybook dev -p 6006` doesn't: on Windows npm runs it verbatim through
  // `cmd.exe /d /s /c <script>`, and cmd.exe strips a script's leading quote and the line's last one, which breaks a
  // script that starts with a quoted path. So the fake goes into the package, and `node` comes from PATH, as npm's does.
  copyFileSync(fakeStorybookPath, join(cwd, 'fake-storybook.mjs'))
  writeFileSync(
    join(cwd, 'package.json'),
    JSON.stringify({
      name: 'fake-storybook',
      private: true,
      scripts: { storybook: `node fake-storybook.mjs -p ${port} --name ${name}` },
    }),
  )

  return { command: ['npm', 'run', 'storybook'], cwd }
}

/**
 * Serves an empty Storybook index at `/index.json` on `port`, 0 to let the system pick one, like a Storybook the
 * script didn't start.
 *
 * @public
 */
export function serveIndex(port = 0): Promise<IndexServer> {
  const server = createHttpServer((request, response) => {
    const found = request.url === '/index.json'

    response.statusCode = found ? 200 : 404
    response.end(found ? JSON.stringify({ v: 5, entries: {} }) : undefined)
  })

  servers.push(server)

  return new Promise((resolve, reject) => {
    server.on('error', reject)
    server.listen(port, '127.0.0.1', () => {
      const address = server.address()

      if (address === null || typeof address === 'string') {
        reject(new Error('The server has no port.'))

        return
      }

      resolve({
        url: urlOf(address.port),
        port: address.port,
        close: () => closeServer(server),
      })
    })
  })
}

/**
 * Stops `server` and closes its open connections.
 */
function closeServer(server: Server): Promise<void> {
  return new Promise((resolve) => {
    server.close(() => {
      resolve()
    })
    server.closeAllConnections()
  })
}

/**
 * The URL of a Storybook on `port` of `127.0.0.1`.
 *
 * @public
 */
export function urlOf(port: number): string {
  return `http://127.0.0.1:${port}`
}

/**
 * Runs the installed script with `args` in the install's folder, with `env` added to the test's environment.
 *
 * @public
 */
export function runScript(install: SkillInstall, args: string[], env: Record<string, string>): RunningScript {
  const child = spawn(process.execPath, [install.script, ...args], {
    cwd: install.folder,
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const stdout: Buffer[] = []
  let stderr = ''

  scripts.push(child)
  child.stdout?.on('data', (chunk: Buffer) => {
    stdout.push(chunk)
  })
  child.stderr?.setEncoding('utf8')
  child.stderr?.on('data', (chunk: string) => {
    stderr += chunk
  })

  const exited = new Promise<ScriptResult>((resolve, reject) => {
    child.on('error', reject)
    child.on('close', (code, signal) => {
      resolve({ code, signal, stdout: Buffer.concat(stdout), stderr })
    })
  })

  return {
    child,
    exited,
    stderr: () => stderr,
    waitForStderr: async (text, timeoutMs) => {
      const deadline = Date.now() + timeoutMs

      while (!stderr.includes(text)) {
        if (Date.now() >= deadline) {
          throw new Error(`The script's stderr didn't show ${JSON.stringify(text)} within ${timeoutMs} ms:\n${stderr}`)
        }

        await sleep(50)
      }
    },
  }
}

/**
 * The records of a JSON-lines file, none when it doesn't exist.
 *
 * @public
 */
export function readJsonLines(path: string): Record<string, unknown>[] {
  if (!existsSync(path)) {
    return []
  }

  return readFileSync(path, 'utf8')
    .split('\n')
    .filter((line) => line !== '')
    .map((line) => JSON.parse(line) as Record<string, unknown>)
}

/**
 * The URL of a Storybook that never answers, for a test whose Storybook must stay unreachable or fail to start.
 *
 * It is on port 2, below every system's range of ports it hands out for port 0, so no test can listen on it. A port
 * from `unusedPort` is free only when it's picked: another test file that runs at the same time can listen on it next,
 * and then the script sees a Storybook answer at the URL. Port 1 won't do, since `fetch` refuses it as a bad port
 * instead of trying to connect.
 *
 * @public
 */
export const unreachableUrl = urlOf(2)

/**
 * A port on `127.0.0.1` that nothing listens on when it's picked, for a fake Storybook to start on.
 *
 * @public
 */
export function unusedPort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer()

    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()

      server.close(() => {
        if (address === null || typeof address === 'string') {
          reject(new Error('The server has no port.'))
        } else {
          resolve(address.port)
        }
      })
    })
  })
}

/**
 * Whether the process `pid` is alive. One the test may not signal counts as alive.
 */
function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0)

    return true
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'EPERM'
  }
}

/**
 * Waits until every process of `processes` is gone, polling every 100 ms for up to `timeoutMs`. Returns the ones still
 * alive then, each as `<role> (pid <pid>)`.
 *
 * @public
 */
export async function waitUntilGone(processes: RecordedProcess[], timeoutMs: number): Promise<string[]> {
  const deadline = Date.now() + timeoutMs
  const alive = () => processes.filter((each) => isAlive(each.pid))

  while (Date.now() < deadline && alive().length > 0) {
    await sleep(100)
  }

  return alive().map((each) => `${each.role} (pid ${each.pid})`)
}

/**
 * The processes recorded in the JSON-lines file at `path`, with their roles: the fake CLI's calls (`pid`, `keeperPid`,
 * and a grandchild's `childPid`) or the fake Storybooks' starts (`pid`, and a grandchild's `childPid`).
 *
 * @public
 */
export function recordedProcessesIn(path: string): RecordedProcess[] {
  const processes: RecordedProcess[] = []
  let call = 0

  for (const record of readJsonLines(path)) {
    if (record.name === undefined && 'argv' in record) {
      call += 1
    }

    const owner = typeof record.name === 'string' ? `Storybook ${record.name}` : `CLI call ${call}`
    const roles: [unknown, string][] = [
      [record.pid, owner],
      [record.keeperPid, `keeper of ${owner}`],
      [record.childPid, `grandchild of ${owner}`],
    ]

    for (const [pid, role] of roles) {
      if (typeof pid === 'number') {
        processes.push({ pid, role })
      }
    }
  }

  return processes
}

/**
 * The pids recorded in the state files of the temp folders.
 */
function recordedPids(): number[] {
  const stateDirs = folders.map((folder) => join(folder, 'state')).filter((stateDir) => existsSync(stateDir))

  return stateDirs
    .flatMap((stateDir) => readdirSync(stateDir).flatMap((file) => recordedProcessesIn(join(stateDir, file))))
    .map((each) => each.pid)
}

/**
 * Kills every script the tests started and every process the fakes recorded, closes the index servers, then removes
 * the temp folders. For `afterEach`.
 *
 * @public
 */
export async function cleanUpScripts(): Promise<void> {
  for (const script of scripts.splice(0)) {
    if (script.exitCode === null && script.signalCode === null) {
      script.kill('SIGKILL')
    }
  }

  for (const pid of recordedPids()) {
    try {
      process.kill(pid, 'SIGKILL')
    } catch {
      // The process is already gone.
    }
  }

  await Promise.all(servers.splice(0).map((server) => (server.listening ? closeServer(server) : undefined)))

  for (const folder of folders.splice(0)) {
    rmSync(folder, { recursive: true, force: true, maxRetries: 5 })
  }
}
