# Changelog

## [0.2.9](https://github.com/visual-check/visual-check/compare/storybook-v0.2.8...storybook-v0.2.9) (2026-12-17)


### Miscellaneous Chores

* **storybook:** Synchronize visual-check versions

## [0.2.8](https://github.com/visual-check/visual-check/compare/storybook-v0.2.7...storybook-v0.2.8) (2026-12-16)


### Features

* **storybook:** cross modes from axes with crossModes ([#364](https://github.com/visual-check/visual-check/issues/364)) ([12af55e](https://github.com/visual-check/visual-check/commit/12af55efa3edfc36fb0497bb6008ade03ed1c1ec))


### Bug Fixes

* the published packages can be found on npm and in storybook's addon catalog ([#371](https://github.com/visual-check/visual-check/issues/371)) ([fc98462](https://github.com/visual-check/visual-check/commit/fc98462bda54d5e1d4b805059ae3100ccdce078d))

## [0.2.7](https://github.com/visual-check/visual-check/compare/storybook-v0.2.6...storybook-v0.2.7) (2026-12-10)


### Miscellaneous Chores

* **storybook:** Synchronize visual-check versions

## [0.2.6](https://github.com/visual-check/visual-check/compare/storybook-v0.2.5...storybook-v0.2.6) (2026-12-09)


### Features

* mark an expected page error intermittent so it never goes stale ([#343](https://github.com/visual-check/visual-check/issues/343)) ([66ff0ed](https://github.com/visual-check/visual-check/commit/66ff0edc6fc5418fd2a5c9ad7a3b117eb8f1d009)), closes [#335](https://github.com/visual-check/visual-check/issues/335)

## [0.2.5](https://github.com/visual-check/visual-check/compare/storybook-v0.2.4...storybook-v0.2.5) (2026-12-07)


### Features

* **storybook:** ready-made waitForQuietDom wait helper for script-driven motion ([#325](https://github.com/visual-check/visual-check/issues/325)) ([de16bd6](https://github.com/visual-check/visual-check/commit/de16bd671a34cb941811beaa99edd95b943cb5bb))


### Bug Fixes

* **cli:** match expected page errors against the printed line as well as the text ([#305](https://github.com/visual-check/visual-check/issues/305)) ([68483dd](https://github.com/visual-check/visual-check/commit/68483dd09c6be24421a35b7abd0cb0e9bb444adb))

## [0.2.4](https://github.com/visual-check/visual-check/compare/storybook-v0.2.3...storybook-v0.2.4) (2026-12-05)


### Miscellaneous Chores

* **storybook:** Synchronize visual-check versions

## [0.2.3](https://github.com/visual-check/visual-check/compare/storybook-v0.2.2...storybook-v0.2.3) (2026-12-04)


### Miscellaneous Chores

* **storybook:** Synchronize visual-check versions

## [0.2.2](https://github.com/visual-check/visual-check/compare/storybook-v0.2.1...storybook-v0.2.2) (2026-12-04)


### Features

* **cli:** pin the page's clock and seed Math.random during capture, with clock and randomSeed ([#249](https://github.com/visual-check/visual-check/issues/249)) ([8c8a8fc](https://github.com/visual-check/visual-check/commit/8c8a8fc247dc3bef5ab48572a42419fede91d3b5))

## [0.2.1](https://github.com/visual-check/visual-check/compare/storybook-v0.2.0...storybook-v0.2.1) (2026-11-29)


### Miscellaneous Chores

* **storybook:** Synchronize visual-check versions

## [0.2.0](https://github.com/visual-check/visual-check/compare/storybook-v0.1.2...storybook-v0.2.0) (2026-11-28)


### ⚠ BREAKING CHANGES

* **cli:** test fails on page errors that aren't expected ([#190](https://github.com/visual-check/visual-check/issues/190))

### Features

* a story can set its own readyTimeout ([#204](https://github.com/visual-check/visual-check/issues/204)) ([e08d28b](https://github.com/visual-check/visual-check/commit/e08d28beccdbc254b39df2206d8b4a9eb8bb0ddd)), closes [#191](https://github.com/visual-check/visual-check/issues/191)
* a story with defaultCapture false is captured in its modes only ([#198](https://github.com/visual-check/visual-check/issues/198)) ([5b42b71](https://github.com/visual-check/visual-check/commit/5b42b71c8c2ab998d3d2eaa07c5fb6fae6307964)), closes [#180](https://github.com/visual-check/visual-check/issues/180)
* **cli:** a story whose capture would cut its content is broken as overflows ([#189](https://github.com/visual-check/visual-check/issues/189)) ([46c8df3](https://github.com/visual-check/visual-check/commit/46c8df3d2239800087c20b8ab0c4e2d8276a99bb)), closes [#179](https://github.com/visual-check/visual-check/issues/179)
* **cli:** test checks real network requests, with silenceHosts as the allow list ([#199](https://github.com/visual-check/visual-check/issues/199)) ([bf778de](https://github.com/visual-check/visual-check/commit/bf778de000acc66953650f6f40a148a8025c4771)), closes [#178](https://github.com/visual-check/visual-check/issues/178)
* **cli:** test fails on page errors that aren't expected ([#190](https://github.com/visual-check/visual-check/issues/190)) ([a1526a6](https://github.com/visual-check/visual-check/commit/a1526a6e019f43f3680a279b6869e29a8b50294a)), closes [#177](https://github.com/visual-check/visual-check/issues/177)
* **storybook:** ready-made waitForRequests wait helper ([#202](https://github.com/visual-check/visual-check/issues/202)) ([78ed51d](https://github.com/visual-check/visual-check/commit/78ed51da1c8c52f41cacfb20109bbaae34821739))


### Bug Fixes

* a mode a story lists but its Storybook doesn't declare is an invalid option ([#201](https://github.com/visual-check/visual-check/issues/201)) ([69bee36](https://github.com/visual-check/visual-check/commit/69bee3627198c4c935fc72bc65c5a84e5ed6e31a))
* the storybook and cli packages' types resolve under moduleResolution node10 ([#188](https://github.com/visual-check/visual-check/issues/188)) ([ad1416b](https://github.com/visual-check/visual-check/commit/ad1416b51114d5983007002b351f90610b5c3bd6)), closes [#175](https://github.com/visual-check/visual-check/issues/175)

## [0.1.2](https://github.com/visual-check/visual-check/compare/storybook-v0.1.1...storybook-v0.1.2) (2026-11-27)


### Miscellaneous Chores

* **storybook:** Synchronize visual-check versions

## [0.1.1](https://github.com/visual-check/visual-check/compare/storybook-v0.1.0...storybook-v0.1.1) (2026-11-26)


### Bug Fixes

* a full-page capture grows the viewport to the page, so fixed and sticky elements sit where the page puts them ([#166](https://github.com/visual-check/visual-check/issues/166)) ([42c5d7b](https://github.com/visual-check/visual-check/commit/42c5d7bffcfb84786b8d3fc18f88f1f32119882b)), closes [#164](https://github.com/visual-check/visual-check/issues/164)

## 0.1.0 (2026-11-26)


### Features

* Angular grid port ([#93](https://github.com/visual-check/visual-check/issues/93)) ([#155](https://github.com/visual-check/visual-check/issues/155)) ([c9bec99](https://github.com/visual-check/visual-check/commit/c9bec998f914a5551c59ac7c27fabac53d3f9b53))
* **cli:** bring the page to its end state at capture ([#121](https://github.com/visual-check/visual-check/issues/121)) ([2265bc9](https://github.com/visual-check/visual-check/commit/2265bc927dfbb0eb5dc4565ada486faaabc60174))
* **cli:** launch Chromium over raw CDP and read its version ([9f361a4](https://github.com/visual-check/visual-check/commit/9f361a42bef2da11a834f7e3212c472468ca603b))
* **cli:** run each story's wait hook before capturing ([be637d3](https://github.com/visual-check/visual-check/commit/be637d384ace236da9c02f11de36ea8a661e4857))
* forced states in grid stories, and forceStates ([#90](https://github.com/visual-check/visual-check/issues/90)) ([#152](https://github.com/visual-check/visual-check/issues/152)) ([f99bbbd](https://github.com/visual-check/visual-check/commit/f99bbbdc27d481934780fcd95c4edb24e3a8b343))
* grid stories with Combinations from @visual-check/storybook/react ([#89](https://github.com/visual-check/visual-check/issues/89)) ([#151](https://github.com/visual-check/visual-check/issues/151)) ([382328f](https://github.com/visual-check/visual-check/commit/382328fa31d9e16de3c27c97528b01e878c24aa4))
* modes and viewport ([#122](https://github.com/visual-check/visual-check/issues/122)) ([829712b](https://github.com/visual-check/visual-check/commit/829712b4eaf64a31671156c0f684e5237874b5ef))
* per-story options: reading, validation, `disable` and `wait` ([#120](https://github.com/visual-check/visual-check/issues/120)) ([66098c5](https://github.com/visual-check/visual-check/commit/66098c5f77089756c8fccb1005d345e15dbdb03e))
* plain-DOM grid port ([#91](https://github.com/visual-check/visual-check/issues/91)) ([#153](https://github.com/visual-check/visual-check/issues/153)) ([27cd998](https://github.com/visual-check/visual-check/commit/27cd99840b88614a556d35e6cddd0ab132e78067))
* **storybook:** add defineVisualCheck for per-story options ([de95495](https://github.com/visual-check/visual-check/commit/de954956795565a2f2fe195c9c9890488c790b8d))
* **storybook:** add the @visual-check/storybook package ([0d8fcc6](https://github.com/visual-check/visual-check/commit/0d8fcc67ad6455ed3e65dbd037583769cb27ee6e))
* **storybook:** draw state columns and the header row in React, and force their states while the grid is shown ([857a4ab](https://github.com/visual-check/visual-check/commit/857a4abb48646997ba3d911db4453b937be8d5c5))
* **storybook:** draw the grid in Angular with combinations() from @visual-check/storybook/angular ([1485426](https://github.com/visual-check/visual-check/commit/14854268669fa42287f4e27e50f57c27bb9738d8))
* **storybook:** draw the grid in plain DOM with combinations() from @visual-check/storybook ([0302b2b](https://github.com/visual-check/visual-check/commit/0302b2b1d10d44f284449477abf295446f173429))
* **storybook:** draw the grid in React with Combinations from @visual-check/storybook/react ([30d5ee7](https://github.com/visual-check/visual-check/commit/30d5ee7079f45fd20d17c4b73e8e7ff1faeb83c7))
* **storybook:** draw the grid in Vue with Combinations from @visual-check/storybook/vue ([74238ac](https://github.com/visual-check/visual-check/commit/74238acab6506b2fd01fcda327ad15b7ae09200b))
* **storybook:** force a plain-DOM grid's states from when it's drawn until it leaves the page ([dc40548](https://github.com/visual-check/visual-check/commit/dc405480cd6a75ff62b7b9eb1d41e2da710f6064))
* **storybook:** force a Vue grid's states from just before it mounts until it unmounts ([1a6e9b2](https://github.com/visual-check/visual-check/commit/1a6e9b2bc239f0279a80aa295ff12737ac38956c))
* **storybook:** force an Angular grid's states from when its element is created until it's destroyed ([3025c51](https://github.com/visual-check/visual-check/commit/3025c513931d499ed9eabb2848bd7ce3785737c9))
* **storybook:** force states on a page with forceStates, through every stylesheet and shadow root, as styles change ([ad91374](https://github.com/visual-check/visual-check/commit/ad9137410bca8a6f28919d4e1b4e280502ca8c5c))
* **storybook:** give each stylesheet rule that uses a forced state a twin selector at the same specificity ([a81ec39](https://github.com/visual-check/visual-check/commit/a81ec390e643dabf818dd3d88b2784930f85c48b))
* **storybook:** rewrite a stylesheet's rules in place for forced states, grouped, nested and imported rules included ([2b605e3](https://github.com/visual-check/visual-check/commit/2b605e3460e1fdeae4413991c849d65039111966))
* **storybook:** type a mode's globals with a generic ([1722275](https://github.com/visual-check/visual-check/commit/1722275fa5236a914087c1cac874f8c0d37e4077))
* **storybook:** work out a grid's rows, captions and inline styles without a framework ([84d6109](https://github.com/visual-check/visual-check/commit/84d6109f47cf8527407284e731df5a85a73d8347))
* **storybook:** work out a grid's state columns, header row and state classes ([22e7b17](https://github.com/visual-check/visual-check/commit/22e7b17a94e65bcec361055c151f4d4b728b9d29))
* Vue grid port ([#92](https://github.com/visual-check/visual-check/issues/92)) ([#154](https://github.com/visual-check/visual-check/issues/154)) ([dcdf4d2](https://github.com/visual-check/visual-check/commit/dcdf4d2cd000abde4e4a871f3aa1d25f7a336673))
