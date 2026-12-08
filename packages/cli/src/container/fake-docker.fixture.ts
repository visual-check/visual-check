import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'

/**
 * The environment variables the fake `docker` reads.
 */
const fakeKeys = [
  'FAKE_DOCKER_DIR',
  'FAKE_DOCKER_PRESENT',
  'FAKE_DOCKER_HOLD_INSPECT',
  'FAKE_DOCKER_IMAGE_PLATFORM',
  'FAKE_DOCKER_ENGINE',
  'FAKE_DOCKER_PULL_EXIT',
  'FAKE_DOCKER_PULL_HANGS',
  'FAKE_DOCKER_KILL',
  'FAKE_DOCKER_CONTAINERS',
  'FAKE_DOCKER_INFO',
  'FAKE_DOCKER_INFO_EXIT',
  'FAKE_DOCKER_INFO_STDERR',
  'FAKE_DOCKER_INFO_STDOUT',
  'FAKE_DOCKER_INFO_DELAY',
]

/**
 * What the fake `docker` does, in the `docker` subcommands it handles.
 */
export interface FakeDockerBehaviour {
  /**
   * Whether `docker image inspect` finds the image. True by default.
   */
  imagePresent?: boolean
  /**
   * Whether the output of `docker image inspect` stays open after its process has exited, until `releaseInspect` is
   * called. False by default.
   */
  holdInspect?: boolean
  /**
   * The platform the present image is for. `linux/amd64` by default.
   */
  imagePlatform?: string
  /**
   * The engine's image store. `classic` holds one platform per image and answers `--platform` with it, or `/` when the
   * flag names another. `containerd` does too, but prints `/` without the flag and a warning on stderr. `old` rejects
   * the `--platform` flag. `classic` by default.
   */
  engine?: 'classic' | 'containerd' | 'old'
  /**
   * The exit code of `docker pull`. 0 by default.
   */
  pullExitCode?: number
  /**
   * Whether `docker pull` keeps running after its progress and ignores SIGTERM, as real Docker's does. False by default.
   */
  pullHangs?: boolean
  /**
   * What `docker kill` does: `stop` signals the matching `docker run`, which exits with 137 a moment later, as with
   * real Docker, `fail` exits 1 and leaves it running, and `ignore` exits 0 and leaves it running. `stop` by default.
   */
  kill?: 'stop' | 'fail' | 'ignore'
  /**
   * The IDs of the containers `docker inspect --type container` finds. Any other ID exits 1 with `No such container`.
   * None by default.
   */
  containers?: string[]
  /**
   * What `docker info` answers. A field left out keeps its default.
   */
  info?: {
    /**
     * The engine's CPUs. 4 by default.
     */
    cpus?: number
    /**
     * The engine's memory in bytes. 16 GiB by default.
     */
    memoryBytes?: number
    /**
     * The engine's container OS, `linux` or `windows`. `linux` by default.
     */
    osType?: string
    /**
     * The engine's operating system, such as `Docker Desktop` or `OrbStack`. `Ubuntu 24.04.1 LTS` by default.
     */
    operatingSystem?: string
    /**
     * The engine's CPU architecture, such as `x86_64` or `aarch64`. None by default.
     */
    architecture?: string
    /**
     * The exit code. 0 by default. A non-zero exit prints the zeroed answer, as real Docker does with its daemon
     * unreachable.
     */
    exitCode?: number
    /**
     * What it writes to stderr. Nothing by default.
     */
    stderr?: string
    /**
     * What it writes to stdout instead of its JSON answer, such as text that isn't JSON. An empty string writes
     * nothing.
     */
    stdout?: string
    /**
     * The `ServerErrors` its JSON answer holds, as older Docker CLIs report an unreachable daemon.
     */
    serverErrors?: string[]
    /**
     * How long it waits before it answers, in milliseconds. 0 by default.
     */
    delayMs?: number
  }
}

/**
 * A fake `docker` on PATH, and what it recorded.
 *
 * @public
 */
export interface FakeDocker {
  /**
   * Every call the fake received, as its arguments, oldest first.
   */
  calls: () => string[][]
  /**
   * Whether the process of the last `docker image inspect` is running. Fails when there was none.
   */
  inspectIsRunning: () => boolean
  /**
   * Lets the held output of `docker image inspect` end.
   */
  releaseInspect: () => void
  /**
   * Whether the process of the last `docker pull` is running. Fails when there was none.
   */
  pullIsRunning: () => boolean
  /**
   * Puts PATH back as it was and removes the fake, killing a pull that hangs.
   */
  remove: () => void
}

/**
 * The fake `docker` program. It records its arguments and acts per subcommand, steered by environment variables: as a
 * browser, `run` echoes its stdin to stdout, writes a line to stderr and exits when its stdin ends.
 */
const script = `#!/usr/bin/env node
const fs = require('node:fs')
const path = require('node:path')
const { spawn } = require('node:child_process')
const args = process.argv.slice(2)
const dir = process.env.FAKE_DOCKER_DIR
fs.appendFileSync(path.join(dir, 'calls.log'), JSON.stringify(args) + '\\n')

if (args[0] === 'image' && args[1] === 'inspect') {
  fs.writeFileSync(path.join(dir, 'inspect.pid'), String(process.pid))
  if (process.env.FAKE_DOCKER_HOLD_INSPECT === '1') {
    const hold = path.join(dir, 'inspect.hold')
    const waitForRelease = 'setInterval(() => require("node:fs").existsSync(process.argv[1]) || process.exit(), 20)'
    fs.writeFileSync(hold, '')
    spawn(process.execPath, ['-e', waitForRelease, hold], { stdio: ['ignore', 'inherit', 'ignore'] })
  }
  const engine = process.env.FAKE_DOCKER_ENGINE
  const platformFlag = args.indexOf('--platform')
  const held = process.env.FAKE_DOCKER_IMAGE_PLATFORM
  let answer = held
  let exitCode = 0

  if (process.env.FAKE_DOCKER_PRESENT !== '1') {
    exitCode = 1
    answer = ''
  } else if (platformFlag !== -1) {
    if (engine === 'old') {
      process.stderr.write('unknown flag: --platform\\n')
      exitCode = 1
      answer = ''
    } else if (args[platformFlag + 1] !== held) {
      answer = '/'
    }
  } else if (engine === 'containerd') {
    answer = '/'
  }

  if (engine === 'containerd') {
    process.stderr.write('warning: multi-platform image\\n')
  }
  process.stdout.write(answer === '' ? '' : answer + '\\n', () => process.exit(exitCode))
} else if (args[0] === 'inspect') {
  const id = args[args.length - 1]
  const known = (process.env.FAKE_DOCKER_CONTAINERS || '').split(',').includes(id)

  if (known) {
    process.stdout.write(id + '\\n', () => process.exit(0))
  } else {
    process.stderr.write('Error: No such container: ' + id + '\\n', () => process.exit(1))
  }
} else if (args[0] === 'info') {
  const exitCode = Number(process.env.FAKE_DOCKER_INFO_EXIT)
  const info = JSON.parse(process.env.FAKE_DOCKER_INFO)
  const answer = exitCode === 0 ? info : { NCPU: 0, MemTotal: 0, OSType: '', ServerErrors: info.ServerErrors }
  const stdout = process.env.FAKE_DOCKER_INFO_STDOUT
  setTimeout(() => {
    process.stderr.write(process.env.FAKE_DOCKER_INFO_STDERR)
    process.stdout.write(stdout === undefined ? JSON.stringify(answer) + '\\n' : stdout, () => process.exit(exitCode))
  }, Number(process.env.FAKE_DOCKER_INFO_DELAY))
} else if (args[0] === 'pull') {
  fs.writeFileSync(path.join(dir, 'pull.pid'), String(process.pid))
  if (process.env.FAKE_DOCKER_PULL_HANGS === '1') {
    process.on('SIGTERM', () => undefined)
    setInterval(() => undefined, 1000)
  }
  process.stdout.write('pull progress 1\\npull progress 2\\n')
  process.stderr.write('pull progress 3\\n', () => {
    if (process.env.FAKE_DOCKER_PULL_HANGS !== '1') {
      process.exit(Number(process.env.FAKE_DOCKER_PULL_EXIT))
    }
  })
} else if (args[0] === 'run') {
  const name = args[args.indexOf('--name') + 1]
  fs.writeFileSync(path.join(dir, name + '.pid'), String(process.pid))
  process.on('SIGTERM', () => setTimeout(() => process.exit(137), 100))
  process.stdin.pipe(process.stdout)
  process.stderr.write('browser started\\n')
} else if (args[0] === 'kill') {
  const mode = process.env.FAKE_DOCKER_KILL
  if (mode === 'fail') {
    process.exit(1)
  }
  if (mode === 'stop') {
    const pid = Number(fs.readFileSync(path.join(dir, args[1] + '.pid'), 'utf8'))
    process.kill(pid, 'SIGTERM')
  }
  process.exit(0)
}
`

/**
 * Builds the environment variables that steer the fake `docker info`, leaving out the stdout override when none is given.
 */
function infoEnvironmentOf(info: FakeDockerBehaviour['info'] = {}): Record<string, string> {
  return {
    FAKE_DOCKER_INFO: JSON.stringify({
      NCPU: info.cpus ?? 4,
      MemTotal: info.memoryBytes ?? 16 * 2 ** 30,
      OSType: info.osType ?? 'linux',
      OperatingSystem: info.operatingSystem ?? 'Ubuntu 24.04.1 LTS',
      Architecture: info.architecture,
      ServerErrors: info.serverErrors,
    }),
    FAKE_DOCKER_INFO_EXIT: String(info.exitCode ?? 0),
    FAKE_DOCKER_INFO_STDERR: info.stderr ?? '',
    FAKE_DOCKER_INFO_DELAY: String(info.delayMs ?? 0),
    ...(info.stdout === undefined ? {} : { FAKE_DOCKER_INFO_STDOUT: info.stdout }),
  }
}

/**
 * Whether the process with this ID is running.
 */
function isRunning(pid: number): boolean {
  try {
    return process.kill(pid, 0)
  } catch {
    return false
  }
}

/**
 * Kills the fake pull of the folder when it's running.
 */
function killPullOf(dir: string): void {
  const pidFile = join(dir, 'pull.pid')

  if (!existsSync(pidFile)) {
    return
  }

  const pid = Number(readFileSync(pidFile, 'utf8'))

  if (isRunning(pid)) {
    process.kill(pid, 'SIGKILL')
  }
}

/**
 * Puts a fake `docker` first on PATH, acting as `behaviour` says. The test calls `remove` afterwards.
 *
 * @public
 */
export function installFakeDocker(behaviour: FakeDockerBehaviour = {}): FakeDocker {
  const dir = mkdtempSync(join(tmpdir(), 'fake-docker-'))
  const program = join(dir, 'docker')
  const oldPath = process.env.PATH

  writeFileSync(program, script)
  chmodSync(program, 0o755)
  writeFileSync(join(dir, 'calls.log'), '')

  process.env.FAKE_DOCKER_DIR = dir
  process.env.FAKE_DOCKER_PRESENT = behaviour.imagePresent === false ? '0' : '1'
  process.env.FAKE_DOCKER_HOLD_INSPECT = behaviour.holdInspect === true ? '1' : '0'
  process.env.FAKE_DOCKER_IMAGE_PLATFORM = behaviour.imagePlatform ?? 'linux/amd64'
  process.env.FAKE_DOCKER_ENGINE = behaviour.engine ?? 'classic'
  process.env.FAKE_DOCKER_PULL_EXIT = String(behaviour.pullExitCode ?? 0)
  process.env.FAKE_DOCKER_PULL_HANGS = behaviour.pullHangs === true ? '1' : '0'
  process.env.FAKE_DOCKER_KILL = behaviour.kill ?? 'stop'
  process.env.FAKE_DOCKER_CONTAINERS = (behaviour.containers ?? []).join(',')
  Object.assign(process.env, infoEnvironmentOf(behaviour.info))
  process.env.PATH = `${dir}${delimiter}${oldPath ?? ''}`

  return {
    calls: () =>
      readFileSync(join(dir, 'calls.log'), 'utf8')
        .split('\n')
        .filter((line) => line !== '')
        .map((line) => JSON.parse(line) as string[]),
    inspectIsRunning: () => isRunning(Number(readFileSync(join(dir, 'inspect.pid'), 'utf8'))),
    releaseInspect: () => rmSync(join(dir, 'inspect.hold')),
    pullIsRunning: () => isRunning(Number(readFileSync(join(dir, 'pull.pid'), 'utf8'))),
    remove: () => {
      if (oldPath === undefined) {
        delete process.env.PATH
      } else {
        process.env.PATH = oldPath
      }

      for (const key of fakeKeys) {
        delete process.env[key]
      }

      // A pull that doesn't hang has exited by itself, and its ID may be another process's by now.
      if (behaviour.pullHangs === true) {
        killPullOf(dir)
      }

      rmSync(dir, { recursive: true, force: true })
    },
  }
}

/**
 * Makes PATH hold an empty folder only, so no `docker` is found. The returned function puts PATH back.
 */
export function removeDockerFromPath(): () => void {
  const dir = mkdtempSync(join(tmpdir(), 'no-docker-'))
  const oldPath = process.env.PATH

  process.env.PATH = dir

  return () => {
    if (oldPath === undefined) {
      delete process.env.PATH
    } else {
      process.env.PATH = oldPath
    }

    rmSync(dir, { recursive: true, force: true })
  }
}
