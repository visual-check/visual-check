import { describe, expect, expectTypeOf, it } from 'vitest'
import { crossModes } from './cross-modes.js'
import { defineVisualCheck, type ModeDefinition, type Viewport } from './define-visual-check.js'

/**
 * The theme axis the tests cross.
 */
const themes = {
  dark: { globals: { theme: 'dark' } },
  light: { globals: { theme: 'light' } },
}

/**
 * The width axis the tests cross.
 */
const widths = {
  w375: { viewport: { width: 375, height: 667, deviceScaleFactor: 2, touch: true } },
  w768: { viewport: { width: 768 } },
  w1280: { viewport: { width: 1280 } },
}

/**
 * Types an axis as declared modes, for one a plain-JS project may write, which the types would reject.
 */
function untyped(axis: object): Record<string, ModeDefinition> {
  return axis as Record<string, ModeDefinition>
}

describe('crossModes', () => {
  it('declares one mode for every pair of modes from two axes', () => {
    expect(crossModes(themes, widths)).toEqual({
      'dark-w375': {
        globals: { theme: 'dark' },
        viewport: { width: 375, height: 667, deviceScaleFactor: 2, touch: true },
      },
      'dark-w768': { globals: { theme: 'dark' }, viewport: { width: 768 } },
      'dark-w1280': { globals: { theme: 'dark' }, viewport: { width: 1280 } },
      'light-w375': {
        globals: { theme: 'light' },
        viewport: { width: 375, height: 667, deviceScaleFactor: 2, touch: true },
      },
      'light-w768': { globals: { theme: 'light' }, viewport: { width: 768 } },
      'light-w1280': { globals: { theme: 'light' }, viewport: { width: 1280 } },
    })
  })

  it('orders the modes with the first axis outermost and the last innermost', () => {
    const crossed = crossModes({ a1: {}, a2: {} }, { b1: {}, b2: {} }, { c1: {}, c2: {} })

    expect(Object.keys(crossed)).toEqual([
      'a1-b1-c1',
      'a1-b1-c2',
      'a1-b2-c1',
      'a1-b2-c2',
      'a2-b1-c1',
      'a2-b1-c2',
      'a2-b2-c1',
      'a2-b2-c2',
    ])
  })

  it('merges each later axis over the earlier ones key by key, for globals and viewport alike', () => {
    const crossed = crossModes(
      { base: { globals: { theme: 'dark', density: 'compact' }, viewport: { width: 375, height: 667 } } },
      { over: { globals: { theme: 'light' }, viewport: { width: 768, touch: true } } },
      { last: { viewport: { deviceScaleFactor: 2 } } },
    )

    expect(crossed).toStrictEqual({
      'base-over-last': {
        globals: { theme: 'light', density: 'compact' },
        viewport: { width: 768, height: 667, touch: true, deviceScaleFactor: 2 },
      },
    })
  })

  it('leaves out globals and viewport when no mode of the combination sets them', () => {
    const crossed = crossModes(
      { plain: {} },
      { dark: { globals: { theme: 'dark' } } },
      untyped({ w375: { viewport: undefined } }),
    )

    expect(crossed).toStrictEqual({ 'plain-dark-w375': { globals: { theme: 'dark' } } })
  })

  it('carries a globals or viewport that is not a plain object over as it is, for visual-check to reject', () => {
    expect(crossModes(untyped({ dark: { globals: 'dark' } }), untyped({ w375: { viewport: 375 } }))).toStrictEqual({
      'dark-w375': { globals: 'dark', viewport: 375 },
    })
    expect(
      crossModes(untyped({ dark: { globals: { theme: 'dark' } } }), untyped({ none: { globals: null } })),
    ).toStrictEqual({
      'dark-none': { globals: null },
    })
    expect(
      crossModes(untyped({ list: { viewport: [375] } }), untyped({ w768: { viewport: { width: 768 } } })),
    ).toStrictEqual({
      'list-w768': { viewport: { width: 768 } },
    })
  })

  it('carries any other key over as it is, the later axis winning, for visual-check to reject', () => {
    const crossed = crossModes(
      untyped({ a: { globalz: { theme: 'dark' }, viewpor: 1 } }),
      untyped({ b: { viewpor: 2 } }),
    )

    expect(crossed).toStrictEqual({ 'a-b': { globalz: { theme: 'dark' }, viewpor: 2 } })
  })

  it('declares no mode when an axis is empty', () => {
    expect(crossModes(themes, {})).toStrictEqual({})
    expect(crossModes({}, widths, themes)).toStrictEqual({})
  })

  it('throws when two combinations make the same name, and names both', () => {
    expect(() => crossModes({ a: {}, 'a-b': {} }, { 'b-c': {}, c: {} })).toThrow(
      new Error(
        'visual-check: crossModes would declare the mode `a-b-c` twice: from `a` and `b-c`, and from `a-b` and `c`. Rename a mode in one of the axes.',
      ),
    )
    expect(() => crossModes({ a: {}, 'a-b': {} }, { b: {} }, { c: {} }, { 'b-c': {} })).not.toThrow()
    expect(() => crossModes({ a: {} }, { 'b-c': {}, b: {} }, { d: {}, 'c-d': {} }, { e: {} })).toThrow(
      new Error(
        'visual-check: crossModes would declare the mode `a-b-c-d-e` twice: from `a`, `b-c`, `d` and `e`, and from `a`, `b`, `c-d` and `e`. Rename a mode in one of the axes.',
      ),
    )
  })

  it('changes no axis, and returns modes that share no object with them', () => {
    const before = structuredClone({ themes, widths })
    const crossed = crossModes(themes, widths)

    expect({ themes, widths }).toStrictEqual(before)

    const inputs = [...Object.values(themes), ...Object.values(widths)].flatMap((mode) => [
      mode,
      ...Object.values(mode),
    ])
    const outputs = Object.values(crossed).flatMap((mode) => [mode, ...Object.values(mode)])

    for (const output of outputs) {
      expect(inputs).not.toContain(output)
    }
  })

  it('throws a TypeError for fewer than two axes', () => {
    // @ts-expect-error crossModes takes two or more axes.
    expect(() => crossModes(themes)).toThrow(
      new TypeError('visual-check: crossModes needs two or more axes to cross, and it was given 1.'),
    )
    // @ts-expect-error crossModes takes two or more axes.
    expect(() => crossModes()).toThrow(
      new TypeError('visual-check: crossModes needs two or more axes to cross, and it was given 0.'),
    )
  })

  it('declares the crossed modes through defineVisualCheck', () => {
    const visualCheck = defineVisualCheck({ modes: { ...themes, ...widths, ...crossModes(themes, widths) } })

    expect(visualCheck({ modes: ['dark-w768'] }).visualCheck.modes?.['dark-w768']).toEqual({
      globals: { theme: 'dark' },
      viewport: { width: 768 },
    })
  })
})

describe('crossModes types', () => {
  type Globals = { theme: 'light' | 'dark'; density: 'compact' | 'comfortable' }

  it('names each crossed mode with a literal', () => {
    expectTypeOf<keyof ReturnType<typeof crossModes<[typeof themes, typeof widths]>>>().toEqualTypeOf<
      'dark-w375' | 'dark-w768' | 'dark-w1280' | 'light-w375' | 'light-w768' | 'light-w1280'
    >()

    const crossed = crossModes({ a1: {}, a2: {} }, { b1: {} }, { 3: {}, c4: {} })

    expectTypeOf<keyof typeof crossed>().toEqualTypeOf<'a1-b1-3' | 'a1-b1-c4' | 'a2-b1-3' | 'a2-b1-c4'>()
    expectTypeOf<keyof ReturnType<typeof crossModes<[typeof themes, Record<never, never>]>>>().toBeNever()
  })

  it('names the crossed modes with any string when the number of axes is not fixed', () => {
    const axes: [typeof themes, typeof widths, ...(typeof widths)[]] = [themes, widths, widths]
    const crossed = crossModes(...axes)

    expectTypeOf<keyof typeof crossed>().toEqualTypeOf<string>()
    expect(Object.keys(crossed)).toContain('dark-w375-w1280')
  })

  it('types the crossed globals and viewport by the axes', () => {
    const crossed = crossModes(themes, widths)

    expectTypeOf(crossed['dark-w375'].globals).toEqualTypeOf<{ theme: string } | undefined>()
    expectTypeOf(crossed['dark-w375'].viewport).toEqualTypeOf<Viewport | undefined>()
  })

  it('checks the crossed names against the declaration', () => {
    const visualCheck = defineVisualCheck({ modes: { ...themes, ...widths, ...crossModes(themes, widths) } })

    visualCheck({ modes: ['dark', 'w375', 'dark-w375', 'light-w1280'] })
    // @ts-expect-error 'dark-w999' is not a declared mode.
    visualCheck({ modes: ['dark-w999'] })
    // @ts-expect-error 'w375-dark' is not a declared mode: the first axis comes first.
    visualCheck({ modes: ['w375-dark'] })
  })

  it('checks the crossed globals by a globals generic', () => {
    const typedThemes = {
      dark: { globals: { theme: 'dark' } },
      dense: { globals: { theme: 'light', density: 'compact' } },
    } satisfies Record<string, ModeDefinition<Globals>>
    const typedWidths = { w375: { viewport: { width: 375 } } } satisfies Record<string, ModeDefinition<Globals>>
    const visualCheck = defineVisualCheck<Globals>()({
      modes: { ...typedThemes, ...typedWidths, ...crossModes(typedThemes, typedWidths) },
    })

    visualCheck({ modes: ['dark-w375', 'dense-w375'] })
    // @ts-expect-error 'dark-w999' is not a declared mode.
    visualCheck({ modes: ['dark-w999'] })

    defineVisualCheck<Globals>()({ modes: crossModes({ dark: { globals: { theme: 'dark' } } }, typedWidths) })
    // @ts-expect-error 'blue' is not a value of theme.
    defineVisualCheck<Globals>()({ modes: crossModes({ blue: { globals: { theme: 'blue' } } }, typedWidths) })
    // @ts-expect-error The axis's globals set no declared global, only 'contrast'.
    defineVisualCheck<Globals>()({ modes: crossModes(typedWidths, { high: { globals: { contrast: 'high' } } }) })
  })

  it('takes axes typed as declared modes', () => {
    const typedThemes: Record<'dark' | 'light', ModeDefinition<Globals>> = {
      dark: { globals: { theme: 'dark' } },
      light: { globals: { theme: 'light' } },
    }
    const typedWidths: Record<'w375', ModeDefinition<Globals>> = { w375: { viewport: { width: 375 } } }

    defineVisualCheck<Globals>()({ modes: crossModes(typedThemes, typedWidths) })
    expectTypeOf<keyof ReturnType<typeof crossModes<[typeof typedThemes, typeof typedWidths]>>>().toEqualTypeOf<
      'dark-w375' | 'light-w375'
    >()
    expectTypeOf(crossModes(typedThemes, typedWidths)['dark-w375'].globals).toEqualTypeOf<
      Partial<Globals> | undefined
    >()
  })

  it('rejects an axis that is not an object of modes', () => {
    // @ts-expect-error An axis holds modes by name.
    crossModes(themes, ['w375'])
    // @ts-expect-error A viewport's width is a number.
    crossModes(themes, { w375: { viewport: { width: '375' } } })
  })
})
