import { PassThrough } from 'node:stream'
import { finished } from 'node:stream/promises'
import type { BrowserProcess, PageSetup, ProcessExit, StartBrowser } from '../driver.js'

/**
 * A CDP command the fake browser received.
 */
export interface ReceivedCommand {
  /**
   * The command's id, which its reply carries back.
   */
  id: number
  /**
   * The called method, such as `Browser.getVersion`.
   */
  method: string
  /**
   * The command's parameters.
   */
  params: Record<string, unknown>
  /**
   * The page session the command addresses, or undefined for a browser-level command.
   */
  sessionId: string | undefined
}

/**
 * Handles one command the fake browser received: replies, fails it, emits events, exits, or does nothing.
 */
export type CommandHandler = (command: ReceivedCommand, browser: FakeBrowser) => void

/**
 * What the fake browser can be told at creation.
 */
export interface FakeBrowserOptions {
  /**
   * Whether the browser exits with code 0 when its CDP input ends, as Chromium does. True by default.
   */
  exitsOnInputEnd?: boolean
  /**
   * Whether `kill()` ends the process. True by default; false stands for a kill that doesn't work.
   */
  exitsOnKill?: boolean
  /**
   * Why the browser couldn't start. When given, its process has exited with this error as soon as it is started.
   */
  startError?: Error
  /**
   * Handlers by method, replacing the default ones. A method with no handler fails as unknown.
   */
  handlers?: Record<string, CommandHandler>
}

/**
 * The path of the document a page warms up on, which the fake loads itself.
 */
const warmUpPathOfFake = '/__visual-check-warm-up'

/**
 * The `Browser.getVersion` reply the fake browser gives by default.
 */
export const defaultVersionReply = {
  product: 'HeadlessChrome/157.0.8103.78',
  userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/157.0.8103.78',
  protocolVersion: '1.3',
  revision: '@0',
  jsVersion: '15.7.0',
}

/**
 * Answers the version call with the default reply.
 */
function answerVersion(command: ReceivedCommand, browser: FakeBrowser): void {
  browser.reply(command, defaultVersionReply)
}

/**
 * Replies to `Browser.close`, then exits with code 0, as Chromium does.
 */
function closeBrowser(command: ReceivedCommand, browser: FakeBrowser): void {
  browser.reply(command, {})
  browser.exit({ code: 0 })
}

/**
 * The setup the tests open pages with.
 */
export const pageSetup: PageSetup = {
  userAgentSuffix: ' StorybookTestRunner',
  timezone: 'Europe/Warsaw',
  locale: 'pl-PL',
  colorScheme: 'dark',
  initScript: 'window.__visualCheck = true',
  watchRequests: false,
}

/**
 * The layout viewport the fake browser reports for a page by default, in CSS pixels.
 */
const defaultLayoutViewport = { pageX: 0, pageY: 0, clientWidth: 800, clientHeight: 600 }

/**
 * The visual viewport the fake browser reports for a page by default, in CSS pixels: the layout viewport, unscrolled.
 */
const defaultVisualViewport = { ...defaultLayoutViewport, offsetX: 0, offsetY: 0, scale: 1, zoom: 1 }

/**
 * The content size the fake browser reports for a page by default, in CSS pixels.
 */
const defaultContentSize = { x: 0, y: 0, width: 800, height: 1200 }

/**
 * The bytes the fake browser captures a page as by default, base64-encoded as CDP sends them.
 */
export const defaultCaptureData = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).toString('base64')

/**
 * The security origin Chromium reports for a frame at this URL: the URL's origin, such as `http://storybook:6006`, or
 * `://` for an opaque one, such as that of `about:blank`, a `data:` URL or an error page.
 */
function securityOriginOf(url: string): string {
  const origin = URL.canParse(url) ? new URL(url).origin : 'null'

  return origin === 'null' ? '://' : origin
}

/**
 * The main frame of the page with this target id, committed at this URL by this loader, as `Page.frameNavigated`
 * describes it. In Chromium the main frame's id is its target's id. The URL goes without its fragment, and the
 * fragment on its own, as Chromium reports them.
 */
export function mainFrame(targetId: string, url: string, loaderId: string): Record<string, unknown> {
  const hash = url.indexOf('#')
  const frame = { id: targetId, loaderId, securityOrigin: securityOriginOf(url) }

  return hash === -1 ? { ...frame, url } : { ...frame, url: url.slice(0, hash), urlFragment: url.slice(hash) }
}

/**
 * A child frame of the main frame of the page with this target id, committed at this URL, as `Page.frameNavigated`
 * describes it.
 */
export function childFrame(targetId: string, url: string): Record<string, unknown> {
  return { id: 'child-frame', parentId: targetId, loaderId: 'child-loader', url, securityOrigin: securityOriginOf(url) }
}

/**
 * The main world of a document of the frame with this id, as `Runtime.executionContextCreated` describes it, or of
 * another world when `isDefault` is false.
 */
export function executionContext(id: number, frameId: string, isDefault = true): Record<string, unknown> {
  return {
    context: {
      id,
      origin: '',
      name: isDefault ? '' : 'isolated',
      uniqueId: `context-${id}`,
      auxData: { isDefault, type: isDefault ? 'default' : 'isolated', frameId },
    },
  }
}

/**
 * Replies to a command with an empty result.
 */
function answerEmpty(command: ReceivedCommand, browser: FakeBrowser): void {
  browser.reply(command, {})
}

/**
 * Creates a browser context, named `context-1` for the first, `context-2` for the next, and so on.
 */
function createBrowserContext(command: ReceivedCommand, browser: FakeBrowser): void {
  browser.reply(command, { browserContextId: `context-${browser.timesReceived(command.method)}` })
}

/**
 * Creates a target, named `target-1` for the first, `target-2` for the next, and so on.
 */
function createTarget(command: ReceivedCommand, browser: FakeBrowser): void {
  browser.reply(command, { targetId: `target-${browser.timesReceived(command.method)}` })
}

/**
 * Attaches to a target in a session, named `session-1` for the first, `session-2` for the next, and so on.
 */
function attachToTarget(command: ReceivedCommand, browser: FakeBrowser): void {
  const sessionId = `session-${browser.timesReceived(command.method)}`

  browser.sessionTargets.set(sessionId, String(command.params.targetId))
  browser.reply(command, { sessionId })
}

/**
 * Answers the init script with its identifier.
 */
function addInitScript(command: ReceivedCommand, browser: FakeBrowser): void {
  browser.reply(command, { identifier: '1' })
}

/**
 * Navigates the main frame the way Chromium does when the page loads: `Page.frameNavigated`, the creation of the new
 * document's main world, the reply, then `Page.loadEventFired`, all in the command's session. Its loader is `loader-1`
 * and its main world's context is 1 for the first navigation, `loader-2` and 2 for the next, and so on.
 */
function navigateAndLoad(command: ReceivedCommand, browser: FakeBrowser): void {
  const targetId = browser.sessionTargets.get(String(command.sessionId)) ?? ''
  const navigation = browser.timesReceived(command.method)
  const loaderId = `loader-${navigation}`

  browser.emit(
    'Page.frameNavigated',
    { frame: mainFrame(targetId, String(command.params.url), loaderId) },
    command.sessionId,
  )
  browser.emit('Runtime.executionContextCreated', executionContext(navigation, targetId), command.sessionId)
  browser.reply(command, { frameId: targetId, loaderId })
  browser.emit('Page.loadEventFired', { timestamp: 1 }, command.sessionId)
}

/**
 * Turns request interception on for the patterns' URLs, replacing any before.
 */
function enableFetch(command: ReceivedCommand, browser: FakeBrowser): void {
  const patterns = Array.isArray(command.params.patterns) ? command.params.patterns : []

  browser.interceptedUrls = patterns.map((pattern: unknown) => String((pattern as { urlPattern?: unknown }).urlPattern))
  browser.reply(command, {})
}

/**
 * Turns request interception off.
 */
function disableFetch(command: ReceivedCommand, browser: FakeBrowser): void {
  browser.interceptedUrls = []
  browser.reply(command, {})
}

/**
 * Answers a request the browser paused, and loads the warm-up waiting for it, if one is.
 */
function fulfillRequest(command: ReceivedCommand, browser: FakeBrowser): void {
  browser.reply(command, {})
  browser.loadWarmUp(String(command.params.requestId))
}

/**
 * Answers an evaluation whose value is `undefined`.
 */
function evaluateToUndefined(command: ReceivedCommand, browser: FakeBrowser): void {
  browser.reply(command, { result: { type: 'undefined' } })
}

/**
 * Answers with the default layout and visual viewports and content size.
 */
function answerLayoutMetrics(command: ReceivedCommand, browser: FakeBrowser): void {
  browser.reply(command, {
    cssLayoutViewport: defaultLayoutViewport,
    cssVisualViewport: defaultVisualViewport,
    cssContentSize: defaultContentSize,
  })
}

/**
 * Answers a capture with the default bytes.
 */
function answerCapture(command: ReceivedCommand, browser: FakeBrowser): void {
  browser.reply(command, { data: defaultCaptureData })
}

/**
 * The handlers the fake browser starts with.
 */
const defaultHandlers: Record<string, CommandHandler> = {
  'Browser.getVersion': answerVersion,
  'Browser.close': closeBrowser,
  'Target.setDiscoverTargets': answerEmpty,
  'Target.createBrowserContext': createBrowserContext,
  'Target.createTarget': createTarget,
  'Target.attachToTarget': attachToTarget,
  'Target.disposeBrowserContext': answerEmpty,
  'Target.closeTarget': answerEmpty,
  'Browser.setDownloadBehavior': answerEmpty,
  'Browser.grantPermissions': answerEmpty,
  'Page.enable': answerEmpty,
  'Network.enable': answerEmpty,
  'Page.handleJavaScriptDialog': answerEmpty,
  'Inspector.enable': answerEmpty,
  'Emulation.setUserAgentOverride': answerEmpty,
  'Emulation.setTimezoneOverride': answerEmpty,
  'Emulation.setLocaleOverride': answerEmpty,
  'Emulation.setEmulatedMedia': answerEmpty,
  'Emulation.setFocusEmulationEnabled': answerEmpty,
  'Runtime.enable': answerEmpty,
  'Runtime.addBinding': answerEmpty,
  'Log.enable': answerEmpty,
  'Page.addScriptToEvaluateOnNewDocument': addInitScript,
  'Emulation.setDeviceMetricsOverride': answerEmpty,
  'Emulation.setTouchEmulationEnabled': answerEmpty,
  'Fetch.enable': enableFetch,
  'Fetch.disable': disableFetch,
  'Fetch.fulfillRequest': fulfillRequest,
  'Page.navigate': navigateAndLoad,
  'Runtime.evaluate': evaluateToUndefined,
  'Page.getLayoutMetrics': answerLayoutMetrics,
  'Page.captureScreenshot': answerCapture,
  'Storage.clearCookies': answerEmpty,
  'Storage.clearDataForOrigin': answerEmpty,
  'DOMStorage.clear': answerEmpty,
}

/**
 * A browser process made of in-memory streams that speaks CDP over its pipe, for tests that need no Docker and no
 * Chromium. It records the arguments it was started with and every command it receives, and answers commands from its
 * handlers.
 */
export class FakeBrowser {
  /**
   * The arguments the browser was started with, or undefined before it started.
   */
  browserArguments: readonly string[] | undefined

  /**
   * Every command the browser received, in order.
   */
  readonly received: ReceivedCommand[] = []

  /**
   * Every warm-up navigation the browser received, in order: a `Page.navigate` to a page's warm-up URL. The fake loads
   * each itself, as Chromium does, and keeps it out of `received`, so a test's `Page.navigate` handler and its counts
   * see only the navigations of the `goto`s themselves.
   */
  readonly warmUps: ReceivedCommand[] = []

  /**
   * The URLs request interception is on for, from the last `Fetch.enable`, none once `Fetch.disable` came.
   */
  interceptedUrls: string[] = []

  /**
   * The target each page session is attached to, by session id.
   */
  readonly sessionTargets = new Map<string, string>()

  /**
   * Whether the process was killed.
   */
  killed = false

  /**
   * Whether the browser's CDP input has ended.
   */
  inputEnded = false

  /**
   * The process the browser runs as, which `start` hands out.
   */
  readonly process: BrowserProcess

  /**
   * Starts the browser: records the arguments and returns its process.
   */
  readonly start: StartBrowser = (browserArguments) => {
    this.browserArguments = browserArguments

    if (this.startError !== undefined) {
      this.exit({ error: this.startError })
    }

    return this.process
  }

  /**
   * The handlers by method.
   */
  private readonly handlers: Record<string, CommandHandler>

  /**
   * Whether the browser exits when its CDP input ends.
   */
  private readonly exitsOnInputEnd: boolean

  /**
   * Whether `kill()` ends the process.
   */
  private readonly exitsOnKill: boolean

  /**
   * Why the browser couldn't start, or undefined when it starts.
   */
  private readonly startError: Error | undefined

  /**
   * The CDP stream to the browser, which the fake reads.
   */
  private readonly toBrowser = new PassThrough()

  /**
   * The CDP stream from the browser, which the fake writes.
   */
  private readonly fromBrowser = new PassThrough()

  /**
   * The browser's own output, which the fake writes.
   */
  private readonly output = new PassThrough()

  /**
   * Text read from the CDP input whose NUL byte hasn't arrived yet.
   */
  private partial = ''

  /**
   * Whether the process has begun to exit.
   */
  private exiting = false

  /**
   * Settles the process's `exited` promise.
   */
  private settleExit: (exit: ProcessExit) => void = () => undefined

  /**
   * Builds the browser's process and starts reading its CDP input.
   */
  constructor(options: FakeBrowserOptions = {}) {
    this.handlers = { ...defaultHandlers, ...options.handlers }
    this.exitsOnInputEnd = options.exitsOnInputEnd ?? true
    this.exitsOnKill = options.exitsOnKill ?? true
    this.startError = options.startError
    this.process = {
      toBrowser: this.toBrowser,
      fromBrowser: this.fromBrowser,
      output: this.output,
      exited: new Promise((resolve) => {
        this.settleExit = resolve
      }),
      kill: () => {
        this.killed = true

        if (this.exitsOnKill) {
          this.exit({ signal: 'SIGKILL' })
        }
      },
    }
    this.toBrowser.setEncoding('utf8')
    this.toBrowser.on('data', (chunk: string) => this.read(chunk))
    this.toBrowser.on('end', () => {
      this.inputEnded = true

      if (this.exitsOnInputEnd) {
        this.exit({ code: 0 })
      }
    })
  }

  /**
   * Replies to a command with its result.
   */
  reply(command: ReceivedCommand, result: Record<string, unknown>): void {
    this.send({ id: command.id, result })
  }

  /**
   * Replies to a command with a result written as JSON text, which can carry what `JSON.stringify` can't, such as
   * `1e999`, which parses as Infinity.
   */
  replyWithJson(command: ReceivedCommand, resultJson: string): void {
    if (!this.exiting) {
      this.fromBrowser.write(`{"id":${command.id},"result":${resultJson}}\0`)
    }
  }

  /**
   * Fails a command with a CDP error.
   */
  fail(command: ReceivedCommand, code: number, message: string): void {
    this.send({ id: command.id, error: { code, message } })
  }

  /**
   * Sends an event, for a page session when `sessionId` is given.
   */
  emit(method: string, params: Record<string, unknown> = {}, sessionId?: string): void {
    this.send(sessionId === undefined ? { method, params } : { method, params, sessionId })
  }

  /**
   * How many commands calling `method` the browser has received, the one being handled included.
   */
  timesReceived(method: string): number {
    return this.received.filter((command) => command.method === method).length
  }

  /**
   * Writes to the browser's own output and resolves once the write has been taken in.
   */
  writeOutput(text: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.output.write(text, (error) => (error ? reject(error) : resolve()))
    })
  }

  /**
   * Ends the process the way a real one goes: its streams end, and `exited` settles once they have been read to the
   * end. What isn't given of the exit is null, or undefined for `error`. Exiting again does nothing.
   */
  exit(how: Partial<ProcessExit>): void {
    if (this.exiting) {
      return
    }

    const exit: ProcessExit = { code: null, signal: null, error: undefined, ...how }

    this.exiting = true
    this.fromBrowser.end()
    this.output.end()
    Promise.all([finished(this.fromBrowser), finished(this.output)]).then(
      () => this.settleExit(exit),
      () => this.settleExit(exit),
    )
  }

  /**
   * Loads the warm-up whose request the browser paused as `requestId`, as Chromium does once the request is answered:
   * `Page.frameNavigated` with the loader `warm-up-<n>`, the reply to its `Page.navigate`, then `Page.loadEventFired`.
   * Does nothing for any other request.
   */
  loadWarmUp(requestId: string): void {
    const index = Number(requestId.replace('warm-up-', '')) - 1
    const command = requestId.startsWith('warm-up-') ? this.warmUps[index] : undefined

    if (command === undefined) {
      return
    }

    const targetId = this.sessionTargets.get(String(command.sessionId)) ?? ''
    const loaderId = `warm-up-loader-${index + 1}`

    this.emit(
      'Page.frameNavigated',
      { frame: mainFrame(targetId, String(command.params.url), loaderId) },
      command.sessionId,
    )
    this.reply(command, { frameId: targetId, loaderId })
    this.emit('Page.loadEventFired', { timestamp: 1 }, command.sessionId)
  }

  /**
   * Starts a warm-up navigation: pauses its request for the page to answer when interception is on for its URL, as
   * `Fetch.requestPaused` with the id `warm-up-<n>`, and otherwise fails it, as a server with no such page would.
   */
  private startWarmUp(command: ReceivedCommand): void {
    this.warmUps.push(command)

    const requestId = `warm-up-${this.warmUps.length}`

    if (this.interceptedUrls.includes(String(command.params.url))) {
      this.emit('Fetch.requestPaused', { requestId, request: { url: command.params.url } }, command.sessionId)
    } else {
      this.reply(command, { frameId: '', loaderId: requestId, errorText: 'net::ERR_HTTP_RESPONSE_CODE_FAILURE' })
    }
  }

  /**
   * Writes one message to the CDP output, unless the process is exiting.
   */
  private send(message: Record<string, unknown>): void {
    if (!this.exiting) {
      this.fromBrowser.write(`${JSON.stringify(message)}\0`)
    }
  }

  /**
   * Takes in CDP input and handles each command it completes.
   */
  private read(chunk: string): void {
    const parts = `${this.partial}${chunk}`.split('\0')

    this.partial = parts.pop() ?? ''
    for (const part of parts) {
      this.handle(JSON.parse(part) as Omit<ReceivedCommand, 'sessionId'> & { sessionId?: string })
    }
  }

  /**
   * Records a command and runs its handler, or fails it as unknown when it has none.
   */
  private handle(message: Omit<ReceivedCommand, 'sessionId'> & { sessionId?: string }): void {
    const command: ReceivedCommand = {
      id: message.id,
      method: message.method,
      params: message.params,
      sessionId: message.sessionId,
    }
    const handler = this.handlers[command.method]

    if (command.method === 'Page.navigate' && String(command.params.url).endsWith(warmUpPathOfFake)) {
      this.startWarmUp(command)

      return
    }

    this.received.push(command)

    if (handler === undefined) {
      this.fail(command, -32601, `'${command.method}' wasn't found`)
    } else {
      handler(command, this)
    }
  }
}
