import type { ModeDefinition, Viewport } from './define-visual-check.js'

/**
 * A mode as an axis holds it. It takes globals of any type, so that an axis typed by a globals generic fits too: the
 * declaration checks the crossed modes' globals.
 */
interface AxisMode {
  /**
   * The Storybook globals the mode sets.
   */
  readonly globals?: object
  /**
   * The viewport the mode sets.
   */
  readonly viewport?: Viewport
}

/**
 * One axis that `crossModes` crosses: modes by name, as a declaration's `modes` holds them.
 */
type ModeAxis = Readonly<Record<string, AxisMode>>

/**
 * The names of an axis's modes, numbers included, since an object's key may be one.
 */
type ModeNameOf<Axis> = keyof Axis & (string | number)

/**
 * The names `crossModes` makes from its axes: one mode name from each axis, in axis order, joined with `-`. When the
 * number of axes isn't fixed, as in `[A, B, ...C[]]`, the names are typed `string`.
 */
type CrossedName<Axes extends readonly unknown[]> = number extends Axes['length']
  ? string
  : Axes extends readonly [infer Axis, ...infer Rest]
    ? Rest extends readonly []
      ? `${ModeNameOf<Axis>}`
      : `${ModeNameOf<Axis>}-${CrossedName<Rest>}`
    : never

/**
 * Every mode of every axis, as a union.
 */
type ModeOf<Axes extends readonly unknown[]> = {
  [Index in keyof Axes]: Axes[Index][keyof Axes[Index]]
}[number]

/**
 * The globals the modes set, as a union. A mode that sets none adds nothing to it.
 */
type GlobalsOf<Mode> = Mode extends unknown ? Exclude<Mode['globals' & keyof Mode], undefined> : never

/**
 * A mode `crossModes` declares. Its globals are typed as the union of the axes' globals: a merged object holds every key
 * of the last mode that sets globals, with that mode's values, so it fits that mode's type. It's a type alias, not an
 * interface, so that a project's declaration file can spell it out, since it can't name it.
 */
type CrossedMode<Globals> = {
  /**
   * The globals of the combination's modes, each later axis's merged over the earlier ones'. Left out when none sets
   * globals.
   */
  globals?: Globals
  /**
   * The viewport of the combination's modes, each later axis's merged over the earlier ones'. Left out when none sets a
   * viewport.
   */
  viewport?: Viewport
}

/**
 * The modes `crossModes` declares for its axes, by name.
 */
type CrossedModes<Axes extends readonly unknown[]> = Record<CrossedName<Axes>, CrossedMode<GlobalsOf<ModeOf<Axes>>>>

/**
 * The modes of one combination, one from each axis so far, and their names.
 */
interface Combination {
  /**
   * The name of each mode, in axis order.
   */
  names: string[]
  /**
   * Each mode's definition, in axis order.
   */
  modes: AxisMode[]
}

/**
 * Crosses two or more axes of modes: it declares one mode for every combination that takes one mode from each axis.
 * Each axis is an object of modes, as a declaration's `modes` holds them, and the result is spread into the declaration
 * beside them:
 *
 * ```ts
 * const themes = { dark: { globals: { theme: 'dark' } } }
 * const widths = { w375: { viewport: { width: 375, height: 667 } }, w1280: { viewport: { width: 1280 } } }
 *
 * // Declares dark, w375, w1280, dark-w375 and dark-w1280.
 * export const visualCheck = defineVisualCheck({ modes: { ...themes, ...widths, ...crossModes(themes, widths) } })
 * ```
 *
 * A crossed mode is named by its modes' names, in axis order, joined with `-`, such as `dark-w375`. The names are typed
 * as literals, so the declaration checks a story's `modes` against them. The modes come in the same order: the first
 * axis outermost and the last innermost.
 *
 * Each later axis merges over the earlier ones key by key, for `globals` and `viewport` alike, so a later axis can
 * override a key on purpose. A crossed mode sets `globals` or `viewport` only when one of its modes sets it. A `globals`
 * or `viewport` that isn't a plain object, and any other key, is carried over as it is, the later axis's winning, so that
 * visual-check's validation still sees it. The axes are left as they are, and every crossed mode is a new object.
 *
 * With a globals generic, the declaration checks the crossed modes' global values, but not a misspelt global name beside
 * a declared one, since the crossed modes aren't written in the declaration. So declare each axis with
 * `satisfies Record<string, ModeDefinition<Globals>>`, which checks both.
 *
 * It sees only its axes, not the rest of the declaration. So when a mode declared by hand has the same name as a crossed
 * one, the one spread later wins, and nothing warns about it.
 *
 * @throws `TypeError` when it's given fewer than two axes.
 * @throws When two combinations make the same name, such as `a` with `b-c` and `a-b` with `c`. The message names the
 *   mode and both combinations.
 * @public
 */
export function crossModes<const Axes extends readonly [ModeAxis, ModeAxis, ...ModeAxis[]]>(
  ...axes: Axes
): CrossedModes<Axes> {
  if (axes.length < 2) {
    throw new TypeError(`visual-check: crossModes needs two or more axes to cross, and it was given ${axes.length}.`)
  }

  const crossed: Record<string, ModeDefinition> = {}
  const namesOf = new Map<string, string[]>()

  for (const combination of combinationsOf(axes)) {
    const name = combination.names.join('-')
    const earlier = namesOf.get(name)

    if (earlier !== undefined) {
      throw new Error(
        `visual-check: crossModes would declare the mode \`${name}\` twice: from ${listNames(earlier)}, and from ${listNames(combination.names)}. Rename a mode in one of the axes.`,
      )
    }

    namesOf.set(name, combination.names)
    crossed[name] = mergeModes(combination.modes)
  }

  return crossed as CrossedModes<Axes>
}

/**
 * Every combination that takes one mode from each axis, with the first axis outermost and the last innermost.
 */
function combinationsOf(axes: readonly ModeAxis[]): Combination[] {
  let combinations: Combination[] = [{ names: [], modes: [] }]

  for (const axis of axes) {
    combinations = combinations.flatMap((combination) =>
      Object.entries(axis).map(([name, mode]) => ({
        names: [...combination.names, name],
        modes: [...combination.modes, mode],
      })),
    )
  }

  return combinations
}

/**
 * Merges a combination's modes into one new mode, each over the ones before it. A key set to `undefined` counts as not
 * set.
 */
function mergeModes(modes: readonly AxisMode[]): ModeDefinition {
  const merged: Record<string, unknown> = {}

  for (const mode of modes) {
    for (const [key, value] of Object.entries(mode)) {
      if (value !== undefined) {
        merged[key] = mergedValue(key, merged[key], value)
      }
    }
  }

  return merged
}

/**
 * The value a key takes when a mode sets `value` over an `earlier` one. A `globals` or `viewport` that is a plain object
 * merges key by key into a new object, over the earlier one when that is a plain object too. Any other value, and any
 * other key's, takes over as it is, so that visual-check's validation sees a bad one.
 */
function mergedValue(key: string, earlier: unknown, value: unknown): unknown {
  if ((key !== 'globals' && key !== 'viewport') || !isPlainObject(value)) {
    return value
  }

  return { ...(isPlainObject(earlier) ? earlier : undefined), ...value }
}

/**
 * Whether a value is a plain object, as an object literal makes, and not a string, a number, `null` or an array.
 */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && [Object.prototype, null].includes(Object.getPrototypeOf(value))
}

/**
 * Lists two or more mode names in code spans, as a sentence does: `a`, `b` and `c`.
 */
function listNames(names: readonly string[]): string {
  const spans = names.map((name) => `\`${name}\``)

  return `${spans.slice(0, -1).join(', ')} and ${spans.at(-1)}`
}
