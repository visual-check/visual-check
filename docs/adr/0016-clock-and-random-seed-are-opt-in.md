# The pinned clock and the seeded `Math.random` are opt-in

A story that shows today's date, or builds its data with `Math.random`, can't hold a baseline: the mantine trial rewrote 75 baselines an hour after the first `update`, and its 14 random-data stories and spartan's faker table broke as `unstable` ([#238](https://github.com/visual-check/visual-check/issues/238)). `clock` (an ISO time with an offset) and `randomSeed` (a 32-bit whole number) pin the page's `Date` and seed its `Math.random` at the start of every document of a capture page, before the page's own scripts, set in the config and replaceable through `parameters.visualCheck` ([ADR 0004](0004-per-story-options-in-storybook-parameters.md)). Both default to `false`. On by default, like `timezone`, lost: it would rewrite the baseline of every story that shows a date on upgrade, and a story would no longer compute what it does in plain Storybook ([ADR 0002](0002-capture-on-storybook-test-path.md)), so the project opts in once it has stories that need it.

## Consequences

- The clock ticks from the time it starts at instead of freezing, since a frozen `Date` breaks code that measures elapsed time. A capture moves it by milliseconds, so only a clock that shows seconds can still differ; that needs a mask.
- `Math.random` becomes mulberry32 with the seed, reset in every document, so each load of a story runs through the same sequence. faker, which seeds itself from `Math.random`, follows.
- `crypto.getRandomValues` and `crypto.randomUUID` stay random: their values rarely reach pixels.
- Only capture pages are pinned. Storybook's manager, and the page that reads per-story options, keep the real clock.
- A capture page is set up once, so a story pinned otherwise than the open page gets a fresh page. Projects that pin per story pay a page per change of pinning.
- `clock` and `randomSeed` are one value for local runs and CI, like every key that changes pixels ([ADR 0005](0005-only-reachability-and-speed-differ-between-environments.md)).
