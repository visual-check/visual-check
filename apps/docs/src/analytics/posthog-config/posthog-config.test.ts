import { describe, expect, it } from 'vitest'
import { cookielessOptions, posthogOptions, posthogRewrites } from './posthog-config'

describe('posthogOptions', () => {
  it.each([[undefined], ['']])('starts no PostHog without a key (%j)', (key) => {
    expect(posthogOptions(key)).toBeNull()
  })

  it('sends events through the site to the EU region, with links to the EU app', () => {
    const config = posthogOptions('phc_test')

    expect(config?.key).toBe('phc_test')
    expect(config?.options).toMatchObject({ api_host: '/ingest', ui_host: 'https://eu.posthog.com' })
  })

  it('stores and sends nothing before a choice, and never opts visitors out by default', () => {
    const options = posthogOptions('phc_test')?.options

    expect(options?.cookieless_mode).toBe('on_reject')
    expect(options).not.toHaveProperty('opt_out_capturing_by_default')
    expect(options).not.toHaveProperty('persistence')
    expect(options?.advanced_disable_flags).toBe(true)
    expect(options?.disable_external_dependency_loading).toBe(true)
  })

  it('records page views on every navigation, page leaves and dead clicks', () => {
    expect(posthogOptions('phc_test')?.options).toMatchObject({
      capture_pageview: 'history_change',
      capture_pageleave: true,
      autocapture: true,
      capture_dead_clicks: true,
    })
  })

  it("keeps the defaults date's rage click ignore lists", () => {
    const options = posthogOptions('phc_test')?.options

    expect(options?.defaults).toBe('2026-08-30')
    expect(options).not.toHaveProperty('rageclick')
  })

  it('records no sessions and turns off what the site does not use', () => {
    expect(posthogOptions('phc_test')?.options).toMatchObject({
      disable_session_recording: true,
      disable_surveys: true,
      disable_product_tours: true,
      disable_conversations: true,
      capture_heatmaps: false,
      capture_exceptions: false,
      capture_performance: false,
    })
  })
})

describe('cookielessOptions', () => {
  it('sends through the site, cookieless, and keeps nothing in the browser', () => {
    expect(cookielessOptions()).toMatchObject({
      api_host: '/ingest',
      ui_host: 'https://eu.posthog.com',
      defaults: '2026-08-30',
      cookieless_mode: 'always',
      persistence: 'memory',
    })
  })

  it('turns off what the site does not use, as the main instance does', () => {
    expect(cookielessOptions()).toMatchObject({
      advanced_disable_flags: true,
      disable_external_dependency_loading: true,
      disable_session_recording: true,
      disable_surveys: true,
      disable_product_tours: true,
      disable_conversations: true,
    })
  })

  it('records nothing on its own and sends each event at once', () => {
    expect(cookielessOptions()).toMatchObject({
      capture_pageview: false,
      capture_pageleave: false,
      autocapture: false,
      capture_dead_clicks: false,
      rageclick: false,
      request_batching: false,
      internal_or_test_user_hostname: null,
    })
  })
})

describe('posthogRewrites', () => {
  it("sends everything under /ingest to PostHog's EU API", () => {
    expect(posthogRewrites()).toEqual([{ source: '/ingest/:path*', destination: 'https://eu.i.posthog.com/:path*' }])
  })
})
