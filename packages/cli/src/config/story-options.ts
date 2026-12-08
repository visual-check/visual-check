import {
  type Check,
  checkExpectedPageErrors,
  checkKeys,
  checksOf,
  clockRequirement,
  isPlainObject,
  join,
  meets,
  mustBe,
  nonEmptyString,
  objectOf,
  optional,
  pageErrorsRequirement,
  type Requirement,
  randomSeedRequirement,
  readyTimeoutRequirement,
  realRequestsRequirement,
  toleranceExample,
  toleranceRequirements,
  unknownKeyIssues,
  viewportExample,
  viewportRequirements,
  withoutUndefined,
} from './checks.js'
import type { ExpectedPageError, PageErrorCheck, RealRequestCheck, Tolerance, Viewport } from './define-config.js'

/**
 * A mode's definition: the globals and the viewport it sets.
 *
 * @public
 */
export interface ModeDefinition {
  /**
   * The Storybook globals the mode sets.
   */
  globals?: Record<string, string | number | boolean>
  /**
   * The viewport the mode sets.
   */
  viewport?: Viewport
}

/**
 * A region to paint over, found by a CSS selector or by the host of its remote content.
 */
type StoryMask = { selector: string } | { host: string }

/**
 * The options one story sets, as `parameters.visualCheck` holds them once validated. The `wait` hook runs in the page,
 * so it isn't here.
 *
 * @public
 */
export interface StoryOptions {
  /**
   * One entry per declared mode: its definition when the story captures it, `null` when it doesn't. An undeclared mode
   * the story lists, which the helper writes as `'undeclared'`, is an issue, so validated options never hold one.
   */
  modes?: Record<string, ModeDefinition | null>
  /**
   * Whether the story is captured without a mode too. `false` captures its listed modes only.
   */
  defaultCapture?: boolean
  /**
   * The default capture's viewport, which each mode's viewport merges over.
   */
  viewport?: Viewport
  /**
   * A CSS selector for the element to capture, or `null` for the full page.
   */
  element?: string | null
  /**
   * Whether a full-page capture grows the viewport's height to the page's first. `false` keeps the viewport's height.
   */
  growViewport?: boolean
  /**
   * Whether content the capture would cut doesn't break the story. Without it, or `false`, such a story is broken with
   * `overflows`.
   */
  allowOverflow?: boolean
  /**
   * The regions to paint over, by name, or `null` for none. A name set to `null` drops one mask.
   */
  masks?: Record<string, StoryMask | null> | null
  /**
   * How much a snapshot may differ from its baseline.
   */
  tolerance?: Tolerance
  /**
   * Whether to leave the story out.
   */
  disable?: boolean
  /**
   * What a page error that isn't expected does to the story's snapshots, in place of the config's.
   */
  pageErrors?: PageErrorCheck
  /**
   * The page errors the story raises on purpose, besides the config's.
   */
  expectedPageErrors?: ExpectedPageError[]
  /**
   * What a real network request to a host the config's `silenceHosts` doesn't match does to the story's snapshots in
   * `test`, in place of the config's.
   */
  realRequests?: RealRequestCheck
  /**
   * The story's limit, in ms, for the steps up to its capture, in place of the config's `readyTimeout`.
   */
  readyTimeout?: number
  /**
   * The time the story's `Date` starts at during capture, in place of the config's `clock`, or `false` for the real
   * clock.
   */
  clock?: string | false
  /**
   * The seed of the story's `Math.random` during capture, in place of the config's `randomSeed`, or `false` for the
   * browser's own.
   */
  randomSeed?: number | false
}

/**
 * The key path of `parameters.visualCheck` in an issue.
 */
const rootPath = 'visualCheck'

/**
 * What an issue for a key directly under `visualCheck` that the CLI doesn't know adds.
 */
const newerHelperHint = ' If a newer @visual-check/storybook wrote it, install @visual-check/cli at the same version.'

/**
 * Wraps a requirement as the check of a key that may be absent.
 */
function optionalKey(requirement: Requirement): Check {
  return optional(meets(requirement))
}

/**
 * Checks a key that takes `null` or a value meeting a requirement.
 */
function orNull(requirement: Requirement): Check {
  return optional((value, path) => (value === null ? [] : meets(requirement)(value, path)))
}

/**
 * The entries of a plain object that are set, as `[key, value]` pairs.
 */
function setEntries(value: Record<string, unknown>): [string, unknown][] {
  return Object.entries(value).filter(([, entry]) => entry !== undefined)
}

/**
 * Checks a viewport with the config's rules.
 */
const checkViewport: Check = optional(objectOf(checksOf(viewportRequirements, optionalKey), viewportExample))

/**
 * Checks a tolerance with the config's rules.
 */
const checkTolerance: Check = optional(objectOf(checksOf(toleranceRequirements, optionalKey), toleranceExample))

/**
 * What a global's value must be.
 */
const globalValue: Requirement = {
  text: 'a string, a finite number or a boolean',
  accepts: (value) =>
    typeof value === 'string' || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value)),
}

/**
 * Checks the globals of a mode.
 */
const checkGlobals: Check = optional((value, path) => {
  if (!isPlainObject(value)) {
    return [mustBe(path, "an object of globals, such as { theme: 'dark' }", value)]
  }

  return setEntries(value).flatMap(([name, entry]) => meets(globalValue)(entry, join(path, name)))
})

/**
 * The keys of a mode's definition.
 */
const modeKeys = { globals: checkGlobals, viewport: checkViewport } satisfies Record<keyof ModeDefinition, Check>

/**
 * Checks one mode's definition, or `null` for a mode the level leaves out. `'undeclared'`, which the helper writes for a
 * listed name the declaration lacks, is an issue naming the mode.
 */
function checkModeEntry(value: unknown, path: string, name: string): string[] {
  if (value === null) {
    return []
  }

  if (value === 'undeclared') {
    return [
      `${path}: the story lists ${name}, which <configDir>/visual-check.ts doesn't declare, so it would have no snapshot in it. Declare ${name} there, or fix the name where the story, its meta or the preview lists it.`,
    ]
  }

  if (!isPlainObject(value)) {
    return [mustBe(path, "a mode definition such as { globals: { theme: 'dark' } }, or null", value)]
  }

  return checkKeys(modeKeys, value, path)
}

/**
 * Checks `modes`: one entry per declared mode. Mode names and the mode rules are another check's job. The types inside
 * the modes are checked here.
 */
const checkModes: Check = optional((value, path) => {
  if (!isPlainObject(value)) {
    return [mustBe(path, 'an object with one entry per declared mode, as visualCheck({ modes: [...] }) writes', value)]
  }

  return setEntries(value).flatMap(([name, entry]) => checkModeEntry(entry, join(path, name), name))
})

/**
 * The keys of a mask.
 */
const maskKeys = ['selector', 'host']

/**
 * Whether a plain object names exactly one kind of mask: one of `selector` and `host` is a non-empty string, and the
 * other is absent or `null`.
 */
function namesOneKind(mask: Record<string, unknown>): boolean {
  const { selector, host } = mask
  const unused = (key: unknown): boolean => key === undefined || key === null

  return (nonEmptyString.accepts(selector) && unused(host)) || (nonEmptyString.accepts(host) && unused(selector))
}

/**
 * Checks one mask, or `null` to drop it. A mask with unknown keys reports only the unknown-key issues.
 */
function checkMask(value: unknown, path: string): string[] {
  if (value === null) {
    return []
  }

  const unknownIssues = isPlainObject(value) ? unknownKeyIssues(maskKeys, value, path) : []

  if (unknownIssues.length > 0) {
    return unknownIssues
  }

  return isPlainObject(value) && namesOneKind(value)
    ? []
    : [mustBe(path, "{ selector: '<selector>' } or { host: '<host>' }, or null to drop it", value)]
}

/**
 * Checks `masks`: `null`, or masks by name.
 */
const checkMasks: Check = optional((value, path) => {
  if (value === null) {
    return []
  }

  if (!isPlainObject(value)) {
    return [mustBe(path, 'an object of masks by name, or null', value)]
  }

  return setEntries(value).flatMap(([name, entry]) => checkMask(entry, join(path, name)))
})

/**
 * The keys of a story's options, in the order `VisualCheckOptions` declares them. `wait` is checked but not returned.
 */
const storyKeys = {
  modes: checkModes,
  defaultCapture: optionalKey({ text: 'true or false', accepts: (value) => typeof value === 'boolean' }),
  viewport: checkViewport,
  element: orNull({ ...nonEmptyString, text: 'a non-empty string, or null' }),
  growViewport: optionalKey({ text: 'true or false', accepts: (value) => typeof value === 'boolean' }),
  allowOverflow: optionalKey({ text: 'true or false', accepts: (value) => typeof value === 'boolean' }),
  masks: checkMasks,
  tolerance: checkTolerance,
  disable: optionalKey({ text: 'true or false', accepts: (value) => typeof value === 'boolean' }),
  pageErrors: optionalKey(pageErrorsRequirement),
  expectedPageErrors: optional(checkExpectedPageErrors),
  realRequests: optionalKey(realRequestsRequirement),
  readyTimeout: optionalKey(readyTimeoutRequirement),
  clock: optionalKey(clockRequirement),
  randomSeed: optionalKey(randomSeedRequirement),
  wait: orNull({
    text: "a function that takes the story's context, or null to turn an inherited one off",
    accepts: (value) => typeof value === 'function',
  }),
} satisfies Record<keyof StoryOptions | 'wait', Check>

/**
 * Writes a validated mask as `{ selector }` or `{ host }`, without the unused key. `null` stays `null`.
 */
function normalizeMask(mask: Record<string, unknown> | null): StoryMask | null {
  if (mask === null) {
    return null
  }

  if (typeof mask.selector === 'string') {
    return { selector: mask.selector }
  }

  return typeof mask.host === 'string' ? { host: mask.host } : null
}

/**
 * Copies validated options without the `undefined` keys and without `wait`, and writes each mask with one key.
 */
function toOptions(value: Record<string, unknown>): StoryOptions {
  const entries = Object.entries(withoutUndefined(value) as Record<string, unknown>).filter(([key]) => key !== 'wait')
  const options = Object.fromEntries(entries)

  if (isPlainObject(options.masks)) {
    options.masks = Object.fromEntries(
      Object.entries(options.masks).map(([name, mask]) => [name, normalizeMask(isPlainObject(mask) ? mask : null)]),
    )
  }

  // The checks guarantee that every key is one `StoryOptions` declares, holding a value of its declared type.
  return options as StoryOptions
}

/**
 * Gives the issue of options that would leave a story with no snapshot: `defaultCapture: false` on a story that isn't
 * disabled and lists no mode. None otherwise.
 */
function noSnapshotIssues({ defaultCapture, disable, modes = {} }: StoryOptions): string[] {
  const listsMode = Object.values(modes).some((definition) => definition !== null)

  if (defaultCapture !== false || disable === true || listsMode) {
    return []
  }

  return [
    `${join(rootPath, 'defaultCapture')}: false leaves the story with no snapshot, since it lists no mode. List a mode in its modes, or set disable: true to leave it out.`,
  ]
}

/**
 * Checks one story's merged `parameters.visualCheck` and returns its options, or every issue. Each issue starts with
 * its key path, which starts at `visualCheck`. The caller adds the story. Once every type is right, options that would
 * leave the story with no snapshot are an issue too.
 *
 * @public
 */
export function checkStoryOptions(value: unknown): { options: StoryOptions } | { issues: string[] } {
  if (value === undefined) {
    return { options: {} }
  }

  if (!isPlainObject(value)) {
    const text = 'an object, as visualCheck({ ... }) from <configDir>/visual-check.ts writes'

    return { issues: [mustBe(rootPath, text, value)] }
  }

  const typeIssues = checkKeys(storyKeys, value, rootPath, newerHelperHint)

  if (typeIssues.length > 0) {
    return { issues: typeIssues }
  }

  const options = toOptions(value)
  const issues = noSnapshotIssues(options)

  return issues.length > 0 ? { issues } : { options }
}
