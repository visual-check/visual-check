import type { StoryContext } from 'storybook/internal/types'

/**
 * A value of a Storybook global: what a mode sets and what the story's URL carries.
 *
 * @public
 */
export type GlobalValue = string | number | boolean

/**
 * The size and device a story is laid out and captured at.
 *
 * @public
 */
export interface Viewport {
  /**
   * The width in CSS pixels.
   */
  width?: number
  /**
   * The height in CSS pixels.
   */
  height?: number
  /**
   * The device pixel ratio.
   */
  deviceScaleFactor?: number
  /**
   * Whether the browser emulates a touch device.
   */
  touch?: boolean
}

/**
 * How much a snapshot may differ from its baseline before it fails.
 *
 * @public
 */
export interface Tolerance {
  /**
   * How far a pixel's color may move and still count as unchanged, from 0 to 1 (pixelmatch's threshold).
   */
  color?: number
  /**
   * How many pixels may differ. A whole number of 0 or more counts differing CSS pixels: at device scale factor `s` it
   * allows `⌊pixels × s²⌋` image pixels. A string from `'0%'` to `'100%'` is a share of the image's own pixels.
   */
  pixels?: number | `${number}%`
}

/**
 * A region that is painted over before the capture, found by a CSS selector or by the host of its remote content.
 *
 * @public
 */
export type Mask = { selector: string; host?: never } | { host: string; selector?: never }

/**
 * One expected page error: a string or a regular expression, or `{ match, intermittent: true }` for an error a story
 * raises only some of the time, such as `ResizeObserver loop completed`, which never goes stale when a snapshot
 * doesn't raise it.
 *
 * @public
 */
export type ExpectedPageError =
  | string
  | RegExp
  | {
      /**
       * What the entry matches: a string or a regular expression, as a plain entry does.
       */
      readonly match: string | RegExp
      /**
       * Whether the story raises the error only some of the time, so a snapshot that didn't raise it isn't warned
       * about. Defaults to `false`.
       */
      readonly intermittent?: boolean | undefined
    }

/**
 * A mask as the helper writes it: both keys, the unused one `null`. Storybook merges two masks of the same name key by
 * key, so a mask that set only `selector` would pick up a `host` from a less specific level. With `null` in the unused
 * key, a more specific level always replaces the kind.
 *
 * @public
 */
export type WrittenMask = { selector: string; host: null } | { host: string; selector: null }

/**
 * What a generic that types a mode's globals must look like: global names that map to global values. It takes a `type`
 * alias and an `interface` alike.
 */
type GlobalsConstraint<Globals> = object & { [Name in keyof Globals]: GlobalValue }

/**
 * The shape of globals when no generic types them: any name, any global value.
 */
type GlobalsShape = Record<string, GlobalValue>

/**
 * The globals a mode may set. A typed `Globals` makes every global optional, since a mode sets some of them. The
 * untyped shape stays as it is, so that a global can't be set to `undefined`.
 */
type ModeGlobals<Globals> = string extends keyof Globals ? Globals : Partial<Globals>

/**
 * A named set of globals and viewport that a story can be captured in besides its default capture.
 *
 * @public
 */
export interface ModeDefinition<Globals extends GlobalsConstraint<Globals> = GlobalsShape> {
  /**
   * The Storybook globals the mode sets, which go into the story's URL. A mode sets some of the globals, not all.
   */
  globals?: ModeGlobals<Globals>
  /**
   * The viewport the mode sets. It merges over the story's own viewport, so the mode wins.
   */
  viewport?: Viewport
}

/**
 * The modes a Storybook declares, once, for its project.
 *
 * @public
 */
export interface VisualCheckDeclaration<
  ModeName extends string,
  Globals extends GlobalsConstraint<Globals> = GlobalsShape,
> {
  /**
   * The Storybook's modes by name. A name takes lowercase letters, digits and `-`.
   */
  modes: Record<ModeName, ModeDefinition<Globals>>
}

/**
 * A hook that runs after a story renders and before it is captured. The capture waits until it settles.
 *
 * It gets only the story's context as Storybook builds it, its `viewMode` and `canvasElement`, and, when the Storybook
 * has `storybook/test`, `canvas` and `userEvent` as `play` gets them. Its type is Storybook's `StoryContext`, which
 * names more than that.
 *
 * @public
 */
export type WaitHook = (context: StoryContext) => void | Promise<void>

/**
 * What a project sets for a Storybook, a stories file or a story. A key set to `undefined` counts as not set.
 *
 * @public
 */
export interface VisualCheckOptions<ModeName extends string> {
  /**
   * The modes to capture besides the default capture, as the exact set for these stories. `[]` captures the default
   * only.
   */
  modes?: readonly ModeName[] | undefined
  /**
   * Whether to take the default capture, the story with no mode. `false` captures the listed modes only, for a story
   * that exists to show them. Their viewport still merges over `viewport`, and their baselines keep their names.
   * Defaults to `true`. With `false`, list at least one mode, or set `disable: true`.
   */
  defaultCapture?: boolean | undefined
  /**
   * The default capture's viewport, which each mode's viewport merges over. Deep-merges over the inherited one.
   */
  viewport?: Viewport | undefined
  /**
   * A CSS selector for the element to capture instead of the full page. `null` returns to the full page.
   */
  element?: string | null | undefined
  /**
   * Whether a full-page capture first grows the viewport's height to the page's, so fixed and sticky elements sit where
   * they would on a screen as tall as the page. `false` keeps the viewport's height, so `100vh` stays it. Defaults to
   * `true`. An element's capture never grows it.
   */
  growViewport?: boolean | undefined
  /**
   * Whether the capture may cut content the page shows: wider than the viewport for the full page, or spilling past
   * the `element` box. Defaults to `false`, which makes such a story broken, `overflows`. Set it only when the cut is
   * intended.
   */
  allowOverflow?: boolean | undefined
  /**
   * The regions to paint over, by name. A name set to `null` drops the inherited mask. `null` drops them all.
   */
  masks?: Record<string, Mask | null> | null | undefined
  /**
   * How much a snapshot may differ from its baseline. Deep-merges over the inherited one.
   */
  tolerance?: Tolerance | undefined
  /**
   * Whether to leave the stories out. `false` on a story brings it back from a disabled file.
   */
  disable?: boolean | undefined
  /**
   * What a page error that isn't expected does to these stories' snapshots, in place of the config's: `'fail'` lists
   * it and fails `test`, `'warn'` lists it without failing, and `'off'` doesn't check page errors.
   */
  pageErrors?: 'fail' | 'warn' | 'off' | undefined
  /**
   * The page errors these stories raise on purpose, such as a mocked error response. A string matches a page error
   * whose text or printed line contains it, and a regular expression one whose text or line it matches. The text is
   * the message, or the URL for a load; an error's message is its stack, whose first line is `Name: message`. The line
   * is how `update` and `test` print it, such as `failed load http://localhost:6006/api · HTTP 404`: the kind in
   * words, the text's first line and a load's status or network error. The list replaces the inherited one, and the
   * config's list is always added to it. An entry that matches none of a snapshot's page errors is a warning, unless
   * it's `{ match, intermittent: true }`, for an error the story raises only some of the time.
   */
  expectedPageErrors?: readonly ExpectedPageError[] | undefined
  /**
   * What a real network request to a host the config's `silenceHosts` doesn't match does to these stories' snapshots in
   * `test`, in place of the config's: `'fail'` lists it and fails `test`, `'warn'` lists it without failing, and
   * `'off'` doesn't watch their requests. A story that reaches a host on purpose sets `'warn'` or `'off'`.
   */
  realRequests?: 'fail' | 'warn' | 'off' | undefined
  /**
   * The limit, in ms, for everything up to these stories' capture: loading, `play`, the `wait` hook and the waits for
   * images, fonts and the end state. It replaces the config's `readyTimeout` for these stories, such as a story whose
   * hook waits on slow data. A whole number from 1 to 2147483647.
   */
  readyTimeout?: number | undefined
  /**
   * The time these stories' `Date` starts at during capture, an ISO date and time with an offset, such as
   * `'2026-01-15T10:00:00Z'`, in place of the config's `clock`. The clock ticks on from there. `false` keeps the real
   * clock, though the config pins one.
   */
  clock?: string | false | undefined
  /**
   * The seed of these stories' `Math.random` during capture, a whole number from 0 to 4294967295, in place of the
   * config's `randomSeed`. `false` keeps the browser's own, though the config sets a seed.
   */
  randomSeed?: number | false | undefined
  /**
   * A hook to wait for before the capture. `null` turns an inherited hook off.
   */
  wait?: WaitHook | null | undefined
}

/**
 * What the helper writes into `parameters.visualCheck`. The same keys as the options, except two. `modes` lists every
 * declared mode: its definition when the level names it, `null` when it doesn't. A name the level lists that the
 * declaration lacks is written as `'undeclared'`, so visual-check rejects it. Each mask is written with both keys, the
 * unused one `null` (see `WrittenMask`).
 *
 * @public
 */
export interface VisualCheckParameter {
  /**
   * One entry per declared mode, in the declaration's key order, then `'undeclared'` for each listed name the
   * declaration lacks.
   */
  modes?: Record<string, ModeDefinition | null | 'undeclared'>
  /**
   * Whether to take the default capture.
   */
  defaultCapture?: boolean
  /**
   * The default capture's viewport.
   */
  viewport?: Viewport
  /**
   * A CSS selector for the element to capture, or `null` for the full page.
   */
  element?: string | null
  /**
   * Whether a full-page capture first grows the viewport's height to the page's.
   */
  growViewport?: boolean
  /**
   * Whether the capture may cut content the page shows.
   */
  allowOverflow?: boolean
  /**
   * The regions to paint over, by name, or `null` for none.
   */
  masks?: Record<string, WrittenMask | null> | null
  /**
   * How much a snapshot may differ from its baseline.
   */
  tolerance?: Tolerance
  /**
   * Whether to leave the stories out.
   */
  disable?: boolean
  /**
   * What a page error that isn't expected does to the snapshots.
   */
  pageErrors?: 'fail' | 'warn' | 'off'
  /**
   * The page errors the stories raise on purpose, besides the config's.
   */
  expectedPageErrors?: readonly ExpectedPageError[]
  /**
   * What a real network request does to the snapshots in `test`.
   */
  realRequests?: 'fail' | 'warn' | 'off'
  /**
   * The limit, in ms, for everything up to the capture, in place of the config's `readyTimeout`.
   */
  readyTimeout?: number
  /**
   * The time `Date` starts at during capture, or `false` for the real clock, in place of the config's `clock`.
   */
  clock?: string | false
  /**
   * The seed of `Math.random` during capture, or `false` for the browser's own, in place of the config's `randomSeed`.
   */
  randomSeed?: number | false
  /**
   * A hook to wait for before the capture, or `null` for none.
   */
  wait?: WaitHook | null
}

/**
 * The function that writes `parameters.visualCheck` for one level, with mode names checked against the declaration.
 *
 * @public
 */
export type VisualCheck<ModeName extends string> = (options: VisualCheckOptions<NoInfer<ModeName>>) => {
  visualCheck: VisualCheckParameter
}

/**
 * Declares a Storybook's modes once and returns the function that writes `parameters.visualCheck`.
 *
 * The project calls it in `<configDir>/visual-check.ts` and exports the result as `visualCheck`. Stories files import
 * that `visualCheck`, not this package, and spread its result into `parameters` of `preview`, a meta or a story:
 * `parameters: { ...visualCheck({ modes: ['dark'] }) }`. Mode names are checked against the declaration.
 *
 * To type the globals a mode sets, pass them as a generic and call the result: `defineVisualCheck<Globals>()({ modes })`.
 *
 * Storybook merges the three levels, and the most specific level wins:
 *
 * - `modes`: the most specific list.
 * - `viewport` and `tolerance`: merged key by key.
 * - `masks`: merged by name. A name set to `null` drops one mask, and `masks: null` drops all of them.
 * - `defaultCapture`, `wait`, `element`, `growViewport`, `allowOverflow`, `disable`, `pageErrors`, `realRequests`,
 *   `readyTimeout`, `clock` and `randomSeed`: the most specific value.
 * - `expectedPageErrors`: the most specific list, since Storybook replaces arrays: a story's list replaces its meta's or
 *   `preview`'s. The config's list is then added to it, so put the entries every story needs in the config.
 *
 * A key set to `undefined` is left out, so it never hides an inherited value. `null` is kept, and turns one off. The
 * helper checks nothing at run time. visual-check validates the merged options before it captures.
 *
 * @public
 */
export function defineVisualCheck<const ModeName extends string>(
  declaration: VisualCheckDeclaration<ModeName>,
): VisualCheck<ModeName>
/**
 * Types the globals a mode sets. It takes no argument and returns the function that takes the declaration, because
 * TypeScript can't infer the mode names when it is given only the generic. To type the globals, pass them as a generic
 * and call the result: `defineVisualCheck<Globals>()({ modes })`.
 *
 * @public
 */
export function defineVisualCheck<Globals extends GlobalsConstraint<Globals>>(): <const ModeName extends string>(
  declaration: VisualCheckDeclaration<ModeName, Globals>,
) => VisualCheck<ModeName>
/**
 * Implements both call forms: without a declaration it returns the declarer, with one it declares the modes.
 *
 * @public
 */
export function defineVisualCheck(declaration?: VisualCheckDeclaration<string>): unknown {
  if (declaration === undefined) {
    return declareModes
  }

  return declareModes(declaration)
}

/**
 * Returns the function that writes `parameters.visualCheck` for the declared modes.
 */
function declareModes(declaration: VisualCheckDeclaration<string>): VisualCheck<string> {
  /**
   * Writes the parameter for one level.
   */
  return function visualCheck(options) {
    const { modes, masks, ...rest } = options
    const parameter: Record<string, unknown> = {}

    for (const [key, value] of Object.entries(rest)) {
      if (value !== undefined) {
        parameter[key] = value
      }
    }

    if (modes !== undefined) {
      parameter.modes = writeModes(declaration.modes, modes)
    }

    if (masks !== undefined) {
      parameter.masks = masks === null ? null : writeMasks(masks)
    }

    return { visualCheck: parameter as VisualCheckParameter }
  }
}

/**
 * Writes one entry per declared mode, in the key order of the declaration: the definition when the list names the mode,
 * `null` when it doesn't. Then writes `'undeclared'` for each listed name the declaration lacks, in list order, so that
 * a typo or a name only a `preview.js` or generated code holds reaches visual-check's validation instead of being
 * dropped.
 */
function writeModes(
  declared: Record<string, ModeDefinition>,
  listed: readonly string[],
): Record<string, ModeDefinition | null | 'undeclared'> {
  const names = new Set<string>(listed)
  const written: Record<string, ModeDefinition | null | 'undeclared'> = {}

  for (const [name, definition] of Object.entries(declared)) {
    written[name] = names.has(name) ? definition : null
  }

  for (const name of names) {
    if (!Object.hasOwn(declared, name)) {
      written[name] = 'undeclared'
    }
  }

  return written
}

/**
 * Writes each mask with both keys, the unused one `null`, and keeps a `null` mask as it is. It keeps extra keys and a
 * two-kind mask as they are, so that visual-check's validation sees them.
 */
function writeMasks(masks: Record<string, Mask | null>): Record<string, WrittenMask | null> {
  const written: Record<string, WrittenMask | null> = {}

  for (const [name, mask] of Object.entries(masks)) {
    written[name] =
      mask === null ? null : ({ ...mask, selector: mask.selector ?? null, host: mask.host ?? null } as WrittenMask)
  }

  return written
}
