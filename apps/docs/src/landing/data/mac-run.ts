// The Mac numbers the landing page cites, measured 2026-12-01 on an Apple M4 Pro with Docker Desktop, whose memory
// limit gave the CLI 7 workers. The published CLI 0.2.1 ran `visual-check test --all` on the sb11 test app of
// visual-check/test-apps at ad15a5f, against the 108 baselines Linux CI wrote (test-apps 16e4a02), 3 times on each
// platform: these are the medians of the times `test` printed. The browser ran in
// ghcr.io/visual-check/chromium:157.0.0@sha256:08815c78a05c2f5530c89dab7bde9c8012851b9368f8ef256dde5e88c8e8a7c5, the
// digest `chromium.json` pins: `linux/amd64`, the default, under Rosetta (platform manifest sha256:bf2458be…), and
// `linux/arm64` natively (sha256:e5c8b65c…). Every run passed all 108. On amd64 the Mac's `update` wrote baselines
// byte-identical to CI's, all 108 in all 6 runs; on arm64, 106 were identical and 2 differed by 1 of 255 in one channel,
// within the default tolerance. The update figures are the medians of 3 runs that wrote those 108 baselines into an
// empty folder, timed around the CLI, since `update` prints no duration.

/**
 * The Mac run beside the CI run (`ciRun`) in the features' "same snapshots" figure, and the platform figures the FAQ
 * cites. Times are in seconds.
 * @public
 */
export const macRun = {
  date: '2026-12-01',
  runs: 3,
  workers: 7,
  passed: 108,
  amd64: 8.5,
  arm64: 2.8,
  amd64Update: 26.8,
  arm64Update: 21.0,
} as const
