# Changelog

## [0.2.9](https://github.com/visual-check/visual-check/compare/cli-v0.2.8...cli-v0.2.9) (2027-01-02)


### Features

* **cli:** Chromium 159 in the browser range, with the browser package 159.0.0 ([#378](https://github.com/visual-check/visual-check/issues/378)) ([3e6d082](https://github.com/visual-check/visual-check/commit/3e6d082e2e438b4ff2bd0a65e6e9c8a05294d03e))


### Bug Fixes

* **cli:** a story's first load at scale 2 matches its retry when it has date or time inputs ([#376](https://github.com/visual-check/visual-check/issues/376)) ([853ac27](https://github.com/visual-check/visual-check/commit/853ac2762cbf35776a7c58f99a65a6d183bde26a))

## [0.2.8](https://github.com/visual-check/visual-check/compare/cli-v0.2.7...cli-v0.2.8) (2026-12-16)


### Bug Fixes

* the published packages can be found on npm and in storybook's addon catalog ([#371](https://github.com/visual-check/visual-check/issues/371)) ([fc98462](https://github.com/visual-check/visual-check/commit/fc98462bda54d5e1d4b805059ae3100ccdce078d))

## [0.2.7](https://github.com/visual-check/visual-check/compare/cli-v0.2.6...cli-v0.2.7) (2026-12-10)


### Bug Fixes

* **cli:** run Fallow from the project's folder when it sits below git's top level ([#360](https://github.com/visual-check/visual-check/issues/360)) ([272076c](https://github.com/visual-check/visual-check/commit/272076c2ce16bc369a8cc25ffca5a1092b52b51f))

## [0.2.6](https://github.com/visual-check/visual-check/compare/cli-v0.2.5...cli-v0.2.6) (2026-12-09)


### Features

* **cli:** hint at fewer workers when many snapshots time out, and halve 'auto' under emulation ([#344](https://github.com/visual-check/visual-check/issues/344)) ([b5e1231](https://github.com/visual-check/visual-check/commit/b5e1231a76dd2db826a4e581c9fdc3f91867746b))
* **cli:** test retries a story that timed out, with the browser to itself ([#342](https://github.com/visual-check/visual-check/issues/342)) ([88241dd](https://github.com/visual-check/visual-check/commit/88241dd3f9062c308629a30d31e0d0ce127cf18d))
* **cli:** write JavaScript config and modes files in a JavaScript project ([#352](https://github.com/visual-check/visual-check/issues/352)) ([e4eae8c](https://github.com/visual-check/visual-check/commit/e4eae8c1f287220b675aaa29aa89b9e83cec2954)), closes [#349](https://github.com/visual-check/visual-check/issues/349)
* mark an expected page error intermittent so it never goes stale ([#343](https://github.com/visual-check/visual-check/issues/343)) ([66ff0ed](https://github.com/visual-check/visual-check/commit/66ff0edc6fc5418fd2a5c9ad7a3b117eb8f1d009)), closes [#335](https://github.com/visual-check/visual-check/issues/335)


### Bug Fixes

* **cli:** count a video's source as remote content and point video changes at a selector mask ([#345](https://github.com/visual-check/visual-check/issues/345)) ([485b4ad](https://github.com/visual-check/visual-check/commit/485b4ad903f77c6e92a28e09f52e7ee8e6637610))
* **cli:** follow a svelte-package library's dist back to src/lib in affected stories ([#354](https://github.com/visual-check/visual-check/issues/354)) ([3393990](https://github.com/visual-check/visual-check/commit/33939904ac475b7e687885577d06fbc0d8eaa6b0)), closes [#280](https://github.com/visual-check/visual-check/issues/280)
* **cli:** init points an installed package the graph can't enter to affected.selectAll ([#341](https://github.com/visual-check/visual-check/issues/341)) ([3fe1031](https://github.com/visual-check/visual-check/commit/3fe10315ceb8d222232d4c1472fad9fe61197851))
* **cli:** say when the capture's own resize changed a story's page ([#353](https://github.com/visual-check/visual-check/issues/353)) ([df0ab38](https://github.com/visual-check/visual-check/commit/df0ab381d307c1697960ca76b0db6bc9ec0eecf3)), closes [#350](https://github.com/visual-check/visual-check/issues/350)

## [0.2.5](https://github.com/visual-check/visual-check/compare/cli-v0.2.4...cli-v0.2.5) (2026-12-07)


### Features

* **cli:** init starts a Storybook through an Nx run-commands target that runs storybook dev ([#310](https://github.com/visual-check/visual-check/issues/310)) ([7e7acdd](https://github.com/visual-check/visual-check/commit/7e7acdd6ff2491792008cb72517bab8ef39cb75f)), closes [#297](https://github.com/visual-check/visual-check/issues/297)
* **cli:** leave stories files out with storybooks.&lt;name&gt;.exclude ([#321](https://github.com/visual-check/visual-check/issues/321)) ([39c0ae9](https://github.com/visual-check/visual-check/commit/39c0ae90dd1224f60b4f7116d913d81eff57dd14))
* **cli:** retry a story whose play threw under retries ([#323](https://github.com/visual-check/visual-check/issues/323)) ([8e62dd0](https://github.com/visual-check/visual-check/commit/8e62dd09a5df62a267797c9f28b0dabf6c41bc1d))
* **storybook:** ready-made waitForQuietDom wait helper for script-driven motion ([#325](https://github.com/visual-check/visual-check/issues/325)) ([de16bd6](https://github.com/visual-check/visual-check/commit/de16bd671a34cb941811beaa99edd95b943cb5bb))


### Bug Fixes

* **cli:** count only imports the chosen storybooks reach in init's can't-follow-imports warning ([#309](https://github.com/visual-check/visual-check/issues/309)) ([ee08e95](https://github.com/visual-check/visual-check/commit/ee08e9521b1b0fc3d1b439a7dbb266096b6f66af)), closes [#283](https://github.com/visual-check/visual-check/issues/283) [#287](https://github.com/visual-check/visual-check/issues/287)
* **cli:** give each stories file its own readyTimeout when reading options ([#308](https://github.com/visual-check/visual-check/issues/308)) ([e4a64c0](https://github.com/visual-check/visual-check/commit/e4a64c0e6a4b2f01f23f7bc3d2da84bcce6692ee))
* **cli:** install on yarn 4 before 4.17.1 ([#299](https://github.com/visual-check/visual-check/issues/299)) ([587bef6](https://github.com/visual-check/visual-check/commit/587bef6ad1db21be90a247f1bff06ea7bfe655df))
* **cli:** keep remote content hosts on a story update breaks ([#301](https://github.com/visual-check/visual-check/issues/301)) ([ef4592f](https://github.com/visual-check/visual-check/commit/ef4592f22206774966425dc3f14e4b88f8b1762b))
* **cli:** keep the agent skill when .claude/skills links to .agents/skills ([#303](https://github.com/visual-check/visual-check/issues/303)) ([f3a58cf](https://github.com/visual-check/visual-check/commit/f3a58cf9b799bbbc5abe6e3c1b256e806546974c))
* **cli:** match expected page errors against the printed line as well as the text ([#305](https://github.com/visual-check/visual-check/issues/305)) ([68483dd](https://github.com/visual-check/visual-check/commit/68483dd09c6be24421a35b7abd0cb0e9bb444adb))
* **cli:** run a storybook binary the package gets only through another dependency by its path under Yarn 2+ ([#307](https://github.com/visual-check/visual-check/issues/307)) ([bfd9522](https://github.com/visual-check/visual-check/commit/bfd95225e398496df7e30ec36659364d55d518cc))
* **cli:** say update still writes every missing baseline whatever the selection ([#322](https://github.com/visual-check/visual-check/issues/322)) ([ff85db6](https://github.com/visual-check/visual-check/commit/ff85db69308c5b5c682b93c50c4f5beb9b13bfbc)), closes [#298](https://github.com/visual-check/visual-check/issues/298)
* **cli:** start a Storybook with no start script in its package's folder ([#304](https://github.com/visual-check/visual-check/issues/304)) ([5a10b0a](https://github.com/visual-check/visual-check/commit/5a10b0a3e856d9b4273bf943f29eca6ae9fc9403)), closes [#279](https://github.com/visual-check/visual-check/issues/279)
* **cli:** take a remote frame still showing its initial about:blank as remote content ([#302](https://github.com/visual-check/visual-check/issues/302)) ([ce531c4](https://github.com/visual-check/visual-check/commit/ce531c46e25bc72b5e3e6c36644b850a822fe8a2))

## [0.2.4](https://github.com/visual-check/visual-check/compare/cli-v0.2.3...cli-v0.2.4) (2026-12-05)


### Features

* **cli:** warn in init when a newer release is out ([#272](https://github.com/visual-check/visual-check/issues/272)) ([f67f9fb](https://github.com/visual-check/visual-check/commit/f67f9fb13b70d317e3047686051a003ca7d6de87))


### Bug Fixes

* **cli:** a looping animation with a negative delay is parked on its first keyframe ([#269](https://github.com/visual-check/visual-check/issues/269)) ([00129a7](https://github.com/visual-check/visual-check/commit/00129a7049aa0e7d3f0fd051d719087a848e6574))
* **cli:** put storybook 11.0.0-beta.4 and later on their test path ([#271](https://github.com/visual-check/visual-check/issues/271)) ([30f1727](https://github.com/visual-check/visual-check/commit/30f172750abb4679eea350074a3c9c93cb05af5b))
* **cli:** turn addon-a11y's automatic scan off on the pages visual-check captures ([#273](https://github.com/visual-check/visual-check/issues/273)) ([8dcd621](https://github.com/visual-check/visual-check/commit/8dcd62137936d2b15270ec268afbcb1fef1a42f4))

## [0.2.3](https://github.com/visual-check/visual-check/compare/cli-v0.2.2...cli-v0.2.3) (2026-12-04)


### Bug Fixes

* **cli:** init sets dir to the workspace root for a storybook an nx executor target starts ([#260](https://github.com/visual-check/visual-check/issues/260)) ([9333912](https://github.com/visual-check/visual-check/commit/9333912bc15a1978ff7ebc63b0a61c349c2a9377)), closes [#246](https://github.com/visual-check/visual-check/issues/246)
* **cli:** run storybook add where the addon's package.json is ([#257](https://github.com/visual-check/visual-check/issues/257)) ([61e5255](https://github.com/visual-check/visual-check/commit/61e5255d658b9d078d2146be5e27c6c845f52ca9)), closes [#244](https://github.com/visual-check/visual-check/issues/244)
* **cli:** select every story of an angular storybook whose builder styles change ([#259](https://github.com/visual-check/visual-check/issues/259)) ([687deb3](https://github.com/visual-check/visual-check/commit/687deb3b419e434329e659c96278fd3780c52959))

## [0.2.2](https://github.com/visual-check/visual-check/compare/cli-v0.2.1...cli-v0.2.2) (2026-12-04)


### Features

* **cli:** Chromium 158 in the browser range, with the browser package 158.0.0 ([#223](https://github.com/visual-check/visual-check/issues/223)) ([68113ee](https://github.com/visual-check/visual-check/commit/68113ee2a5e2a642117911d054c63fb53dc6f013))
* **cli:** pin the page's clock and seed Math.random during capture, with clock and randomSeed ([#249](https://github.com/visual-check/visual-check/issues/249)) ([8c8a8fc](https://github.com/visual-check/visual-check/commit/8c8a8fc247dc3bef5ab48572a42419fede91d3b5))
* **docs:** docs site, design system package and its Storybooks ([#212](https://github.com/visual-check/visual-check/issues/212)) ([f32bd49](https://github.com/visual-check/visual-check/commit/f32bd49a6c328a9dfb8e365bf5854f26d684d587))


### Bug Fixes

* **cli:** a page warms up on the story's origin first, so no story gets the browser's pointer at (0,0) ([#256](https://github.com/visual-check/visual-check/issues/256)) ([2beeed8](https://github.com/visual-check/visual-check/commit/2beeed8808e87a83194c8158e0c93882abe6e4ac))
* **cli:** init warns only about imports visual-check can't follow ([#250](https://github.com/visual-check/visual-check/issues/250)) ([079a3fe](https://github.com/visual-check/visual-check/commit/079a3fe8a5e3c7e7dc75010b4e867cee12f6f970)), closes [#239](https://github.com/visual-check/visual-check/issues/239)
* **cli:** update's remote content warning links its docs page, and the grid, animations, wait hook, remote content, flaky and broken stories docs pages ([#217](https://github.com/visual-check/visual-check/issues/217)) ([5ded523](https://github.com/visual-check/visual-check/commit/5ded5236d7ff861eef1fd5cca2b0333c8f729096))

## [0.2.1](https://github.com/visual-check/visual-check/compare/cli-v0.2.0...cli-v0.2.1) (2026-11-29)


### Bug Fixes

* **cli:** a full-page capture lets the page's height settle before measuring it again after its wait hook ([#208](https://github.com/visual-check/visual-check/issues/208)) ([cdafe40](https://github.com/visual-check/visual-check/commit/cdafe402a42583b97d9161e60ecf9a4a005cfebc)), closes [#207](https://github.com/visual-check/visual-check/issues/207)

## [0.2.0](https://github.com/visual-check/visual-check/compare/cli-v0.1.2...cli-v0.2.0) (2026-11-28)


### ⚠ BREAKING CHANGES

* **cli:** test fails on page errors that aren't expected ([#190](https://github.com/visual-check/visual-check/issues/190))

### Features

* a story can set its own readyTimeout ([#204](https://github.com/visual-check/visual-check/issues/204)) ([e08d28b](https://github.com/visual-check/visual-check/commit/e08d28beccdbc254b39df2206d8b4a9eb8bb0ddd)), closes [#191](https://github.com/visual-check/visual-check/issues/191)
* a story with defaultCapture false is captured in its modes only ([#198](https://github.com/visual-check/visual-check/issues/198)) ([5b42b71](https://github.com/visual-check/visual-check/commit/5b42b71c8c2ab998d3d2eaa07c5fb6fae6307964)), closes [#180](https://github.com/visual-check/visual-check/issues/180)
* **cli:** a broken story whose page couldn't load Storybook's files says so, with a hint about the server ([611a42e](https://github.com/visual-check/visual-check/commit/611a42ede6606d216554f4e3a46ec92c3f990adc))
* **cli:** a story whose capture would cut its content is broken as overflows ([#189](https://github.com/visual-check/visual-check/issues/189)) ([46c8df3](https://github.com/visual-check/visual-check/commit/46c8df3d2239800087c20b8ab0c4e2d8276a99bb)), closes [#179](https://github.com/visual-check/visual-check/issues/179)
* **cli:** a Storybook whose story page redirects exits 2, naming the redirect ([#205](https://github.com/visual-check/visual-check/issues/205)) ([e469e38](https://github.com/visual-check/visual-check/commit/e469e3842f1ec06b02f362b71e3a9ff649af0c7a)), closes [#196](https://github.com/visual-check/visual-check/issues/196)
* **cli:** a test's step summary says how to update the baselines locally ([8e571a7](https://github.com/visual-check/visual-check/commit/8e571a74ce8c434b7cacafa9c0f46ca719ea57af))
* **cli:** init pins the browser exactly and warns about an ignored skill, and a test's results explain failed loads and how to update ([#184](https://github.com/visual-check/visual-check/issues/184)) ([8ec8ac8](https://github.com/visual-check/visual-check/commit/8ec8ac88319983cd8660e6f27e8de9f1ea5f12fa)), closes [#173](https://github.com/visual-check/visual-check/issues/173)
* **cli:** init reads main.* back after storybook add ([#203](https://github.com/visual-check/visual-check/issues/203)) ([07b8342](https://github.com/visual-check/visual-check/commit/07b834287d23989413e21201b817809ab0024d57))
* **cli:** init warns when git ignores the agent skill ([a802ae6](https://github.com/visual-check/visual-check/commit/a802ae670ba2e3c9b2b0d633215705ebef0caae5))
* **cli:** say when a baseline is a Git LFS pointer ([#206](https://github.com/visual-check/visual-check/issues/206)) ([3811e27](https://github.com/visual-check/visual-check/commit/3811e27af361d31f2e1fab8bfbc30389f17a52df)), closes [#194](https://github.com/visual-check/visual-check/issues/194)
* **cli:** test checks real network requests, with silenceHosts as the allow list ([#199](https://github.com/visual-check/visual-check/issues/199)) ([bf778de](https://github.com/visual-check/visual-check/commit/bf778de000acc66953650f6f40a148a8025c4771)), closes [#178](https://github.com/visual-check/visual-check/issues/178)
* **cli:** test fails on page errors that aren't expected ([#190](https://github.com/visual-check/visual-check/issues/190)) ([a1526a6](https://github.com/visual-check/visual-check/commit/a1526a6e019f43f3680a279b6869e29a8b50294a)), closes [#177](https://github.com/visual-check/visual-check/issues/177)
* **cli:** update keeps the images of a story it marks broken ([#200](https://github.com/visual-check/visual-check/issues/200)) ([aaf17fe](https://github.com/visual-check/visual-check/commit/aaf17fed99745c2e503120ee1c11fcc188be2b09))


### Bug Fixes

* a mode a story lists but its Storybook doesn't declare is an invalid option ([#201](https://github.com/visual-check/visual-check/issues/201)) ([69bee36](https://github.com/visual-check/visual-check/commit/69bee3627198c4c935fc72bc65c5a84e5ed6e31a))
* **cli:** a full-page capture measures the page again after its wait hook ([0fd376d](https://github.com/visual-check/visual-check/commit/0fd376dca323e631c74333bb7b63e5b27f7a625c))
* **cli:** a full-page capture measures the page again after its wait hook ([#187](https://github.com/visual-check/visual-check/issues/187)) ([a7f2209](https://github.com/visual-check/visual-check/commit/a7f220953f3126bd6889ab23e5e967c8d5907c4a)), closes [#174](https://github.com/visual-check/visual-check/issues/174)
* **cli:** a text that gets shorter no longer leaves a pixel of the old one in the snapshot ([#186](https://github.com/visual-check/visual-check/issues/186)) ([36bae94](https://github.com/visual-check/visual-check/commit/36bae946df1a4c96d8689c95a21b89100c582835))
* **cli:** init adds @visual-check/chromium at the exact version the CLI was released with ([f0c26f5](https://github.com/visual-check/visual-check/commit/f0c26f587ab5c3c6a580f48275f29b5511289906))
* the storybook and cli packages' types resolve under moduleResolution node10 ([#188](https://github.com/visual-check/visual-check/issues/188)) ([ad1416b](https://github.com/visual-check/visual-check/commit/ad1416b51114d5983007002b351f90610b5c3bd6)), closes [#175](https://github.com/visual-check/visual-check/issues/175)

## [0.1.2](https://github.com/visual-check/visual-check/compare/cli-v0.1.1...cli-v0.1.2) (2026-11-27)


### Bug Fixes

* **cli:** once the viewport grows, the page reacts to it before the capture ([#170](https://github.com/visual-check/visual-check/issues/170)) ([9c831bb](https://github.com/visual-check/visual-check/commit/9c831bb4884fd6c8e0067ae115b060f524026085)), closes [#169](https://github.com/visual-check/visual-check/issues/169)

## [0.1.1](https://github.com/visual-check/visual-check/compare/cli-v0.1.0...cli-v0.1.1) (2026-11-26)


### Bug Fixes

* a full-page capture grows the viewport to the page, so fixed and sticky elements sit where the page puts them ([#166](https://github.com/visual-check/visual-check/issues/166)) ([42c5d7b](https://github.com/visual-check/visual-check/commit/42c5d7bffcfb84786b8d3fc18f88f1f32119882b)), closes [#164](https://github.com/visual-check/visual-check/issues/164)
* **cli:** a capture that fits the viewport no longer resizes the page ([#168](https://github.com/visual-check/visual-check/issues/168)) ([39bef3a](https://github.com/visual-check/visual-check/commit/39bef3a6d823e1043e1fada57805f8ec6e3fc0e8)), closes [#165](https://github.com/visual-check/visual-check/issues/165)

## 0.1.0 (2026-11-26)


### Features

* affected stories for files outside the graph ([#78](https://github.com/visual-check/visual-check/issues/78)) ([#135](https://github.com/visual-check/visual-check/issues/135)) ([c2eb058](https://github.com/visual-check/visual-check/commit/c2eb0587ee5b237eed13c76900eed21995d59f38))
* affected stories through the Fallow graph ([#77](https://github.com/visual-check/visual-check/issues/77)) ([#134](https://github.com/visual-check/visual-check/issues/134)) ([4344c03](https://github.com/visual-check/visual-check/commit/4344c037ed85327ffb88e46928a0053551053af1))
* baselines and what update writes ([#125](https://github.com/visual-check/visual-check/issues/125)) ([7a494b4](https://github.com/visual-check/visual-check/commit/7a494b4c94d0e4c05ec9973e73fc54304a2b61a7))
* capture area, masks and the remote content search ([#124](https://github.com/visual-check/visual-check/issues/124)) ([7770dd3](https://github.com/visual-check/visual-check/commit/7770dd37e9309d191e411bc2ad9fa6c4b45acb7f))
* **cli:** a live reporter that draws one progress line and failures as they happen ([c607b6f](https://github.com/visual-check/visual-check/commit/c607b6f3f26916892ece3461c89747a5faebb2d9))
* **cli:** a terminal-ui module on Ink, with the brand theme and init's components ([cd5b08b](https://github.com/visual-check/visual-check/commit/cd5b08b34b9f82574772b281a7d8e8d713188d25))
* **cli:** accept or dismiss dialogs, close popups and deny downloads and permissions ([96c6d1c](https://github.com/visual-check/visual-check/commit/96c6d1ce153c68ac3c778c644d9df831d94bb1b2))
* **cli:** add --reporter, and print the report's JSON document with --reporter json ([b74e834](https://github.com/visual-check/visual-check/commit/b74e834c33b498c3dc442bd1ec7ef626b25ebcb1))
* **cli:** add --workers to override workers for one run ([674aa1f](https://github.com/visual-check/visual-check/commit/674aa1f6333e162d8177b96c6ec523ec66dd8f2e))
* **cli:** add a checklist question to init's prompter and terminal UI ([1c89d1c](https://github.com/visual-check/visual-check/commit/1c89d1ca7fb07a3b1107dea4e548e1764a8cdeb4))
* **cli:** add a mode's globals to the story URL ([2322a76](https://github.com/visual-check/visual-check/commit/2322a76b7ae6db531db86dace747a03197bb426e))
* **cli:** add a SOCKS5 proxy that connects from the CLI's machine ([57ef7bf](https://github.com/visual-check/visual-check/commit/57ef7bf17af5c63d26da4622d39fc038e788c077))
* **cli:** add defineConfig and the config types ([ca8300b](https://github.com/visual-check/visual-check/commit/ca8300b250114a22688997ecfef4437de062f001))
* **cli:** add init, test and update with their flags and exit codes ([f5313c5](https://github.com/visual-check/visual-check/commit/f5313c5d386dceb8dca1202bb67bb6c7d328ac4e))
* **cli:** add test --consistency, which runs only the consistency check ([095bcc5](https://github.com/visual-check/visual-check/commit/095bcc5ccac0e77610de3d4195ebbb3e8e55f68a))
* **cli:** ask Fallow once for the import graph, with visual-check's own config ([b81c3f0](https://github.com/visual-check/visual-check/commit/b81c3f0ca8d9fa00593bb02f94fc33c99d037d55))
* **cli:** ask init's questions ([ee0767a](https://github.com/visual-check/visual-check/commit/ee0767a11839ecb7182af6f0dbf3e849c277f41a))
* **cli:** ask which Storybooks and addons to set up in a workspace ([1b9c375](https://github.com/visual-check/visual-check/commit/1b9c375d482ca18cd7b455d99bfafd4d9721d09e))
* **cli:** ask yes or no for the addon when one Storybook qualifies ([c8ac8b4](https://github.com/visual-check/visual-check/commit/c8ac8b4e959f53f31c7c3b90a8139fc42a1d1ab4))
* **cli:** break a story whose grid is wider than the viewport or too tall to capture ([7e52154](https://github.com/visual-check/visual-check/commit/7e5215475fc40533c5bfd4cf57def292b0841ae8))
* **cli:** bring animations to their end state at capture ([fd81ea0](https://github.com/visual-check/visual-check/commit/fd81ea074d2f4630adc992cfaf88827e59476db3))
* **cli:** bring back the remote content a capture shows when asked ([057a1f4](https://github.com/visual-check/visual-check/commit/057a1f4fdcdff75e15d5edbe9f276830955cbb86))
* **cli:** bring the page to its end state at capture ([#121](https://github.com/visual-check/visual-check/issues/121)) ([2265bc9](https://github.com/visual-check/visual-check/commit/2265bc927dfbb0eb5dc4565ada486faaabc60174))
* **cli:** build the files init writes ([1fb0595](https://github.com/visual-check/visual-check/commit/1fb05956dc8a224156550708c43a88c893477e27))
* **cli:** call init's progress label Step n of N ([cbd88a9](https://github.com/visual-check/visual-check/commit/cbd88a904b1d46f438db343c3f29eac1fd91e623))
* **cli:** capture a box or the full page, and make captures over 32,767 device pixels too-tall ([4bd2586](https://github.com/visual-check/visual-check/commit/4bd2586c1b5bbd6a1e15add8365a7aa1b7651f12))
* **cli:** capture a story's snapshot through the driver ([1b596ab](https://github.com/visual-check/visual-check/commit/1b596abe607e379ed53a6f7468e3429c347a16d1))
* **cli:** capture each listed mode as its own snapshot ([df6269a](https://github.com/visual-check/visual-check/commit/df6269a9ab1a3e64e12c5d39a00ef998d48c3248))
* **cli:** capture each story's element and paint its masks ([f39bc67](https://github.com/visual-check/visual-check/commit/f39bc6799da2e6047d1914fbe1496353b2a624a4))
* **cli:** capture every selected story in test and update ([41772e3](https://github.com/visual-check/visual-check/commit/41772e35cffa147b7e16603ea05fe50a9d03b6e0))
* **cli:** capture in parallel with one pool of workers per run ([51ed005](https://github.com/visual-check/visual-check/commit/51ed00503be05b739ca2ed6c1053db3dfff245e8))
* **cli:** capture sessions can capture the same page again ([979dcbd](https://github.com/visual-check/visual-check/commit/979dcbd7cfdfca6a8784dab40b74f40420f96619))
* **cli:** carry CDP messages over the browser's pipe ([12a4e1b](https://github.com/visual-check/visual-check/commit/12a4e1bf753a745e0e8a82f79390dbd8a648b01f))
* **cli:** carry what the report lists in each snapshot's result ([c7c5fb0](https://github.com/visual-check/visual-check/commit/c7c5fb08878dc1455ba2369397b5df8c0df7f1d1))
* **cli:** check --url when the command line is read ([ddb6843](https://github.com/visual-check/visual-check/commit/ddb6843f637d09fcc84c3637b04e91dc4002bd90))
* **cli:** check one story, its missing baselines' snapshots included ([d06d21f](https://github.com/visual-check/visual-check/commit/d06d21f3ba5e747e3c23381acfead4fdf51ebb88))
* **cli:** check only the Storybooks a local affected run requires ([6c05c1a](https://github.com/visual-check/visual-check/commit/6c05c1a3ceeeeec50bac2391d752a6c690940427))
* **cli:** check the mode rules of a Storybook's stories ([d351232](https://github.com/visual-check/visual-check/commit/d351232f42909ab26215a5d270373f873c09b8e0))
* **cli:** check the storybook version installed in each Storybook's dir ([1646acd](https://github.com/visual-check/visual-check/commit/1646acd77efb45f03dd25120682c870a00bbd3f7))
* **cli:** clear cookies and storage between captures on a worker's page ([e1bb0d9](https://github.com/visual-check/visual-check/commit/e1bb0d9f4d353331ba39562158fd2f1e9afaaa1b))
* **cli:** compare each snapshot with its baseline by the story's tolerance ([c8a135e](https://github.com/visual-check/visual-check/commit/c8a135ec7e9f27fb43485c1853941d261eb85c66))
* **cli:** compare snapshots by tolerance with sharp and pixelmatch ([f3b5454](https://github.com/visual-check/visual-check/commit/f3b54546f847ee685110916eb5539fbcab47e0d1))
* **cli:** cover only the affected stories when CI is unset ([ca3a47a](https://github.com/visual-check/visual-check/commit/ca3a47a8c470db103ff45a28befb363ec64ff804))
* **cli:** describe the report's JSON document and write it ([d24d8f4](https://github.com/visual-check/visual-check/commit/d24d8f4ce43ddb7b00357185cdcc715e3babda5f))
* **cli:** detect the package manager, Storybooks, start commands and ports for init ([69915b8](https://github.com/visual-check/visual-check/commit/69915b857f5e79f2467cc610810675e5694bc6dc))
* **cli:** detect the workspace and its packages for init ([5d2c61b](https://github.com/visual-check/visual-check/commit/5d2c61bd1c87007c5d9a018933d09b0fb5bef994))
* **cli:** download a file over HTTPS through the proxy, hashing it as it arrives ([fb05042](https://github.com/visual-check/visual-check/commit/fb05042eba728868b7f6a135fd9c27b177ac312d))
* **cli:** download, check and cache the headless shell for platform host ([6bf8b2c](https://github.com/visual-check/visual-check/commit/6bf8b2c4a856450f6bfc47c5c626e34ae394b27b))
* **cli:** empty the pause stylesheets Storybook 9.1 and 10 add on the test path ([8e14a0c](https://github.com/visual-check/visual-check/commit/8e14a0c206b96a3573a99b1188c7469e3cea25d5))
* **cli:** emulate touch and mobile for a touch viewport ([0f57ff1](https://github.com/visual-check/visual-check/commit/0f57ff1328e923a95786087450803faad4039b4e))
* **cli:** end each test with its failures, flaky snapshots, counts and time ([db90eb1](https://github.com/visual-check/visual-check/commit/db90eb1079f3062ac1b6d72159968a00a6a7e206))
* **cli:** every test replaces the report folder and writes report.json ([9ff1a9c](https://github.com/visual-check/visual-check/commit/9ff1a9c810b34c4d081b3cf8c8eea8413f09341e))
* **cli:** exit 2 when the browser can't reach the proxy ([5e65e0a](https://github.com/visual-check/visual-check/commit/5e65e0a164942c72d0bbeb6259e212c44fffd055))
* **cli:** exit 2 when this machine can't run the platform ([5a47206](https://github.com/visual-check/visual-check/commit/5a47206fed3a95a79132a480565b6e9a77a9f003))
* **cli:** exit 2 with a message when a snapshot can't be decoded or the visual diff can't run ([01fe360](https://github.com/visual-check/visual-check/commit/01fe360e0d4196311eb355d37bd6aec67ce4bc44))
* **cli:** export the report's types from @visual-check/cli ([9e80eb1](https://github.com/visual-check/visual-check/commit/9e80eb18bc58115b5d0934b3650331cae7568584))
* **cli:** fill in config defaults and resolve paths and local/CI values ([8980079](https://github.com/visual-check/visual-check/commit/8980079cf35a0fb48b4b7fdf7f41299cc2edbfb9))
* **cli:** find and load visual-check.config through jiti ([46aff20](https://github.com/visual-check/visual-check/commit/46aff2092f21d701f5b829adfaaf09cc320c2058))
* **cli:** find every Storybook in a workspace and match it to its package ([df14a27](https://github.com/visual-check/visual-check/commit/df14a278f3f48afdaceb2c8593edfa7588ebebff))
* **cli:** find the base and the changed files from git, read-only ([48e6d28](https://github.com/visual-check/visual-check/commit/48e6d288b66ec092081cf0a110838fa57670857d))
* **cli:** freeze video, inline SVG and GIFs at capture ([2a43b30](https://github.com/visual-check/visual-check/commit/2a43b3039b1baf672cc2efabd7672db7a66f3aa4))
* **cli:** give each Storybook's package its own scripts in a monorepo ([7187712](https://github.com/visual-check/visual-check/commit/718771292ab17fafca054f636bbc9e4732ed6929))
* **cli:** give every broken story a reason code ([57eb78f](https://github.com/visual-check/visual-check/commit/57eb78f66f540ca2d73af0df1326283fa4ed9c77))
* **cli:** give the driver each OS's font table and say when a launch exited ([dc81d16](https://github.com/visual-check/visual-check/commit/dc81d16b09e8b626093418852d78dc63e31010cd))
* **cli:** hint at a mask when a snapshot differs only inside remote content ([5567e93](https://github.com/visual-check/visual-check/commit/5567e936cc953499168d194f57a476780c50af6e))
* **cli:** init asks its questions in an Ink terminal UI ([682b4cf](https://github.com/visual-check/visual-check/commit/682b4cf819868c8b216f69940c73fc86c7f68703))
* **cli:** init ends with a short summary and the commands to run next ([9514fbd](https://github.com/visual-check/visual-check/commit/9514fbd86a270d8eadd0ad0fbc189126baf0821a))
* **cli:** init replaces a script that has one of its names ([865f44d](https://github.com/visual-check/visual-check/commit/865f44d892dfc32105ed8cbc9cc70617f392bb4d))
* **cli:** init sets up a single-package project ([4109442](https://github.com/visual-check/visual-check/commit/41094424b4523c8a190e2b9c5317bce24ccb97d4))
* **cli:** init shows its setup steps and summary in the terminal UI ([c906f9a](https://github.com/visual-check/visual-check/commit/c906f9a9dcb32c769c91b7ef8e822937648b25ff))
* **cli:** init's checks and warnings, and Fallow's unlisted dependencies ([843db12](https://github.com/visual-check/visual-check/commit/843db1281b0c802c885976f5e6abb739d4347dcb))
* **cli:** init's notes, warnings and hints say less ([f2f6d26](https://github.com/visual-check/visual-check/commit/f2f6d26c29356b641e8cdbce150e63e37c795dc8))
* **cli:** install exact versions in every package manager and workspace ([48a7efc](https://github.com/visual-check/visual-check/commit/48a7efc5050079387a3f40625e4ce009917101b2))
* **cli:** install init's dependencies and the Storybook addon ([ae64105](https://github.com/visual-check/visual-check/commit/ae64105fdaff863c484a63a8acd1b6533da31b01))
* **cli:** install the agent skill from init ([ac14879](https://github.com/visual-check/visual-check/commit/ac14879b57b5339aaeb41ec494232a1f2e173058))
* **cli:** join the network of the container the CLI runs in when Docker knows it ([019c687](https://github.com/visual-check/visual-check/commit/019c6873654d8302a2b2802fc23a9b4ef551def0))
* **cli:** keep a baseline within tolerance in update ([ceff709](https://github.com/visual-check/visual-check/commit/ceff709167a1c3addb9f20c4c241eb7baa3aadf4))
* **cli:** keep a broken story's details and an image of its page ([3390cca](https://github.com/visual-check/visual-check/commit/3390cca3295a989f86442f6bfcd8bbbf62bf2446))
* **cli:** keep a browser warm between launches, and stop a pull ([ff83c4f](https://github.com/visual-check/visual-check/commit/ff83c4f969c3cb98d9ef60ddb45ebd0a71825a5a))
* **cli:** keep each capture's console messages, also when the story navigates away ([ec01893](https://github.com/visual-check/visual-check/commit/ec01893ea8509bcb87099720c4915461e0cb334e))
* **cli:** know which packages the package manager lists ([e14b54c](https://github.com/visual-check/visual-check/commit/e14b54c594f398ab74ea5bc065c0daae1cdf83cc))
* **cli:** launch Chromium over raw CDP and read its version ([9f361a4](https://github.com/visual-check/visual-check/commit/9f361a42bef2da11a834f7e3212c472468ca603b))
* **cli:** leave a report holding the error when test exits 2 ([f19c96e](https://github.com/visual-check/visual-check/commit/f19c96e4eeb364fecc115ed947a5e7ac73f4c17b))
* **cli:** let the CDP driver watch a page's real network requests ([5472f75](https://github.com/visual-check/visual-check/commit/5472f7577cfb1ffe567ec5665a5024441e60a4da))
* **cli:** link the agent skill for Claude Code, and copy it on Windows ([9efe084](https://github.com/visual-check/visual-check/commit/9efe084dd2b10fd63dc4ed8abc7aa3977efede55))
* **cli:** list the hosts a story sends requests to and shows remote content from ([6ddb457](https://github.com/visual-check/visual-check/commit/6ddb457aef43405fa0e7cdc5fc0bddf1a6ba5438))
* **cli:** load the config of a Storybook by its config folder, afresh ([02ba002](https://github.com/visual-check/visual-check/commit/02ba0024906a2eb05dd3dec27da5c4d7c37f6603))
* **cli:** name a package's Storybook after its package ([94111f7](https://github.com/visual-check/visual-check/commit/94111f785ecae8a056359f0cba48467d344b69e0))
* **cli:** name a Storybook from its config folder, for the addon's static builds ([69901ff](https://github.com/visual-check/visual-check/commit/69901ff3b9ea5372390e0e1f2bff90a978323e97))
* **cli:** name each Storybook by its folder, in colour ([93b6d50](https://github.com/visual-check/visual-check/commit/93b6d50a647cd0e240f0c25fd406c6a1e32ddb0c))
* **cli:** name init's test script visual:check ([9159512](https://github.com/visual-check/visual-check/commit/9159512b811ff836b09070a01b66b9ab2497d8f0))
* **cli:** name the reporters' defaults in --help ([49ea844](https://github.com/visual-check/visual-check/commit/49ea844f34050c6aea7c15cd406752ed00185b95))
* **cli:** name the workspace folder init sets up ([90325d1](https://github.com/visual-check/visual-check/commit/90325d19ccbda27b8da525c2a41fbcc8f5b1cbe6))
* **cli:** narrow the config to --storybook and apply --url before the URL check ([0e6173c](https://github.com/visual-check/visual-check/commit/0e6173c20a1239888c8593c79e0b3d01782b6ea0))
* **cli:** open pages on the CDP driver and capture the full page ([c408404](https://github.com/visual-check/visual-check/commit/c4084042cf5eda93cf5c6d509aa3ae35223d5c09))
* **cli:** page hazards and broken stories from the driver ([#118](https://github.com/visual-check/visual-check/issues/118)) ([29315de](https://github.com/visual-check/visual-check/commit/29315de21911d50d6715801ba764c9badd90633c))
* **cli:** paint masks, hide the caret and capture the element's box ([bff5cd2](https://github.com/visual-check/visual-check/commit/bff5cd2b9d556de5c7d6d5ecc55ff928d441b0ec))
* **cli:** parse init --yes ([8b78fad](https://github.com/visual-check/visual-check/commit/8b78fad175ebabb6e323cf41a4b919c0203cf728))
* **cli:** parse test --shard k/n ([12bb675](https://github.com/visual-check/visual-check/commit/12bb67543398889faa29747fa27145be5bf1cb58))
* **cli:** pick the reporter from --reporter, CI and the terminal ([6a564cc](https://github.com/visual-check/visual-check/commit/6a564ccc5c7c9cd039244b0be57d46564c514036))
* **cli:** platform: 'host' ([#117](https://github.com/visual-check/visual-check/issues/117)) ([9a1d731](https://github.com/visual-check/visual-check/commit/9a1d731ca8ea91d5da704c74552ba183f102e2b0))
* **cli:** print each snapshot's line as it finishes, through the run's progress stream ([75b5411](https://github.com/visual-check/visual-check/commit/75b5411d2f5ef69dc5e94e26ef75098feca7e9ba))
* **cli:** print update's JSON document with --reporter json ([e2ed03e](https://github.com/visual-check/visual-check/commit/e2ed03e7be5d2bb21d81e2a45e38adcf6954c056))
* **cli:** probe Docker with docker info before capturing ([2da784b](https://github.com/visual-check/visual-check/commit/2da784b8665dff728903f8bcabd56bec15f175f0))
* **cli:** reach every Storybook and read its stories from index.json ([4af5603](https://github.com/visual-check/visual-check/commit/4af560341399a20c7eae204a37518389e546282f))
* **cli:** reach the Storybook through the SOCKS proxy on Docker Desktop and outside Linux ([a5335cf](https://github.com/visual-check/visual-check/commit/a5335cfdc3c30b8aaa860e0de6b19ca0152e9edd))
* **cli:** read each Storybook's stories globs with its own Storybook ([6269517](https://github.com/visual-check/visual-check/commit/6269517b6d01725818f4fe9e7b2612997349f5b8))
* **cli:** read Fallow's import graph and walk it back from changed files ([720688d](https://github.com/visual-check/visual-check/commit/720688ddd6bcb92541cb9d75667a756fdbc5a377))
* **cli:** read per-story options in the run's browser ([09d5ce2](https://github.com/visual-check/visual-check/commit/09d5ce2218bf1fa87cd135a7685c6950158fc816))
* **cli:** read per-story options through the preview's loadStory ([5099e81](https://github.com/visual-check/visual-check/commit/5099e81f9b825388371ebdef643ab86ef2bc9ed9))
* **cli:** read the headless shell's checksums and map the machine to its download ([7609749](https://github.com/visual-check/visual-check/commit/7609749ebee147d41a3a35b7af96dbaecfab33f7))
* **cli:** read, write and compare baselines byte for byte ([ebed444](https://github.com/visual-check/visual-check/commit/ebed444cf46bdabc7cb288e57b76b51a65742d10))
* **cli:** refresh the agent skill on local runs after an upgrade ([2670dd1](https://github.com/visual-check/visual-check/commit/2670dd183e3133f518dfec6a2d1d4a1971f7bcab))
* **cli:** reject Storybook URLs with a login and name a Storybook that asks for one ([dc5c21c](https://github.com/visual-check/visual-check/commit/dc5c21c6a1970ba6e09d02176e07fb9dd21c5dbd))
* **cli:** relaunch the browser once after it exits mid-run ([980784d](https://github.com/visual-check/visual-check/commit/980784db6934afade5d84b00b2e8de73c428786a))
* **cli:** report a story that navigates away from every page call ([1396397](https://github.com/visual-check/visual-check/commit/1396397c750db729049b86a93f5d973957a495aa))
* **cli:** require @visual-check/chromium in the CLI's range at startup ([3358dc9](https://github.com/visual-check/visual-check/commit/3358dc98015e229c838f4ac0a25ca29bc4824023))
* **cli:** retry a snapshot that differs and list flaky snapshots ([92b74d9](https://github.com/visual-check/visual-check/commit/92b74d95a92dc58b8f23334dde102a377181cd74))
* **cli:** retry a story that navigates away twice before it's broken ([575bc08](https://github.com/visual-check/visual-check/commit/575bc08a43fbb7f91cc7ea6b61b7ec810528c673))
* **cli:** rewrite a baseline within tolerance, and keep one identical to the capture ([3cf0146](https://github.com/visual-check/visual-check/commit/3cf0146a712f91ba6240193f138225c92a9f5125))
* **cli:** run each story's wait hook before capturing ([be637d3](https://github.com/visual-check/visual-check/commit/be637d384ace236da9c02f11de36ea8a661e4857))
* **cli:** run the browser in visual-check's container ([4ee0a1f](https://github.com/visual-check/visual-check/commit/4ee0a1f74864ce04ad6ee79dce081c40075b2e03))
* **cli:** run the browser on the host, with Chromium's sandbox where the OS allows it ([6efc6f2](https://github.com/visual-check/visual-check/commit/6efc6f2d5804ee7a4a9648183eaa6ee731bc6b4f))
* **cli:** run the CLI through the agent skill's runner script ([4e78e91](https://github.com/visual-check/visual-check/commit/4e78e91907369bde2b0f5a037c2b1e8f434d6cd5))
* **cli:** run the consistency check in every test, and stop a CI test before capturing when it finds anything ([6ae1a4b](https://github.com/visual-check/visual-check/commit/6ae1a4bef617fb2e9b9dfe5cc057e2607ccc8618))
* **cli:** say the checklist's a key toggles all or none ([f33077c](https://github.com/visual-check/visual-check/commit/f33077ce7c1f9da9e4f10f8c16ad646e8a6400cf))
* **cli:** search the page for remote content ([0219e24](https://github.com/visual-check/visual-check/commit/0219e24cc4006876d55b925a64a031b07ae61876))
* **cli:** select stories from changed files outside the graph ([0c9a632](https://github.com/visual-check/visual-check/commit/0c9a6329c46e811f1dca51a3ae42eb792988d644))
* **cli:** shorten long baseline names and stop on two snapshots that share one ([ac492d7](https://github.com/visual-check/visual-check/commit/ac492d7361faeb5cb79676f6f27a9f7f05e6eee8))
* **cli:** show how far through init's questions the person is ([2aa044a](https://github.com/visual-check/visual-check/commit/2aa044abe521d46fb5c20b6803ee5a3ae2df725c))
* **cli:** skip disabled stories and break the stories of files that fail to load ([aa09092](https://github.com/visual-check/visual-check/commit/aa090926203fee7103b6472f51f3a2e90dd10116))
* **cli:** SOCKS proxy for Docker Desktop, OrbStack and Colima ([#116](https://github.com/visual-check/visual-check/issues/116)) ([2a11df6](https://github.com/visual-check/visual-check/commit/2a11df6093b78fb7abe3b6f76f40a6ec409bf549))
* **cli:** start the browser directly inside visual-check's image ([9fde6b3](https://github.com/visual-check/visual-check/commit/9fde6b3d86e5c9475090887071f6fc62f606f22e))
* **cli:** start the headless shell directly as a child process ([772816d](https://github.com/visual-check/visual-check/commit/772816dedff9c084125b2f537d70d7ab48ad81b7))
* **cli:** start the Storybooks a run needs from the runner script, and stop them ([dc10717](https://github.com/visual-check/visual-check/commit/dc10717b9c364cab561b3b873a34b616ffa7b935))
* **cli:** Storybook adapter and the readiness wait ([#119](https://github.com/visual-check/visual-check/issues/119)) ([099039b](https://github.com/visual-check/visual-check/commit/099039b4c8bc43ad1deaa0273de691c56e49efd8))
* **cli:** tell whether a visual diff's differing pixels lie inside given regions ([72cf829](https://github.com/visual-check/visual-check/commit/72cf8296d2dc3365ffc5d2dd7d52e9edd2797588))
* **cli:** test --shard runs one shard's share of the stories files ([fd75f50](https://github.com/visual-check/visual-check/commit/fd75f50fffa02d5bd0dec53a2b44b4e09278e677))
* **cli:** the addon's child process updates a story ([a0314ea](https://github.com/visual-check/visual-check/commit/a0314eaff4d790af0eb48f469b4d1efd2277c3ba))
* **cli:** the child process the Storybook addon runs checks in ([7290707](https://github.com/visual-check/visual-check/commit/72907076f43203346974b31812347e367bd933cd))
* **cli:** turn the placeholder into @visual-check/cli with a visual-check binary ([3b4e454](https://github.com/visual-check/visual-check/commit/3b4e4547c5750ebdaf17fe6e1ecaa4d3ba0ad8d9))
* **cli:** update checks a story renders the same way twice before writing ([d732164](https://github.com/visual-check/visual-check/commit/d732164dd03f6a2dc89c2a829effe839a7921530))
* **cli:** update one story's baselines, those within tolerance too ([ac5dd2a](https://github.com/visual-check/visual-check/commit/ac5dd2a78a704cba3094e470e18573f5fa84c880))
* **cli:** validate modes against the Storybook's globals before capturing ([822b96e](https://github.com/visual-check/visual-check/commit/822b96e1fea8f59e5e85c0d9cc84b21f252282ea))
* **cli:** validate per-story options ([8332447](https://github.com/visual-check/visual-check/commit/8332447a9959e6ed520be2a0f549d4854315dc14))
* **cli:** validate the config and name every invalid key ([bfdfa92](https://github.com/visual-check/visual-check/commit/bfdfa922a8f176a14ce335aa1ad2b2a8737532df))
* **cli:** wait for images and fonts before capturing ([cb28ed3](https://github.com/visual-check/visual-check/commit/cb28ed3d07a602fcf817301be110a2000d1b990d))
* **cli:** wait for storyFinished while watching Storybook's error events ([4e3a5da](https://github.com/visual-check/visual-check/commit/4e3a5da5346f5eb0ce8bc22218f5ef35ef74d929))
* **cli:** walk the graph back from every file of some folders ([bf34b6a](https://github.com/visual-check/visual-check/commit/bf34b6a538320a0dc9c6e1c53f802634841f0694))
* **cli:** warn at the end of update about real network requests and remote content ([89b79b1](https://github.com/visual-check/visual-check/commit/89b79b1b1117dce2d9970748a981f1bb3ba04c42))
* **cli:** warn on Windows about baseline paths over 260 characters ([4f307f7](https://github.com/visual-check/visual-check/commit/4f307f7b442f0f9c9c4202c2e5cb981a36567fdd))
* **cli:** warn when a Storybook ignores the test path ([3f1e30a](https://github.com/visual-check/visual-check/commit/3f1e30a13cc27a794315417eac81b60f3f45d0ae))
* **cli:** warn when a typed start command's port doesn't match the URL ([b4233c0](https://github.com/visual-check/visual-check/commit/b4233c0952b5e3ee67bf4d92e8a6d8b23c7241b7))
* **cli:** work out a shard's stories files from index.json and the baselines ([8e39afb](https://github.com/visual-check/visual-check/commit/8e39afb8d29913e18632512d1bbe96b6442412c2))
* **cli:** work out each Storybook's affected stories files from the changed files ([5ecaa11](https://github.com/visual-check/visual-check/commit/5ecaa11159551ae645323ac54c4007ec4aa9e7d4))
* **cli:** work out the agent skill's commands, which never download ([1abb048](https://github.com/visual-check/visual-check/commit/1abb0489fdf92c77829108dda9ac9f132541a564))
* **cli:** worker pool and the Docker probe ([#115](https://github.com/visual-check/visual-check/issues/115)) ([b82d3ef](https://github.com/visual-check/visual-check/commit/b82d3efbad531217a35c03b6fb509d38b858ff72))
* **cli:** write a GitHub step summary of every test and update ([233d05c](https://github.com/visual-check/visual-check/commit/233d05cd40bb52fe3745f13fc06b34370ef7dc35))
* **cli:** write every missing baseline and delete orphans in update ([d8085a9](https://github.com/visual-check/visual-check/commit/d8085a974f4f3a46a36592a5b9848af2f63e2677))
* **cli:** write the agent skill's SKILL.md ([071ee55](https://github.com/visual-check/visual-check/commit/071ee5544cd7a4d443144152d5048e29a526dd94))
* grid stories with Combinations from @visual-check/storybook/react ([#89](https://github.com/visual-check/visual-check/issues/89)) ([#151](https://github.com/visual-check/visual-check/issues/151)) ([382328f](https://github.com/visual-check/visual-check/commit/382328fa31d9e16de3c27c97528b01e878c24aa4))
* hold SVG with SMIL animation shown as a CSS image at time 0 ([3a6445c](https://github.com/visual-check/visual-check/commit/3a6445cfa84e91532e921109ce4993e34190efbf))
* hold SVG with SMIL animation shown as a CSS image at time 0 ([#143](https://github.com/visual-check/visual-check/issues/143)) ([#146](https://github.com/visual-check/visual-check/issues/146)) ([7f3ac66](https://github.com/visual-check/visual-check/commit/7f3ac6662b6925835cfbc37461318bf594beabc9))
* init for a single-package project ([#131](https://github.com/visual-check/visual-check/issues/131)) ([58158be](https://github.com/visual-check/visual-check/commit/58158be305af140e74c123a5459a106c774d3adb))
* init for monorepos and every package manager ([#80](https://github.com/visual-check/visual-check/issues/80)) ([#136](https://github.com/visual-check/visual-check/issues/136)) ([5162663](https://github.com/visual-check/visual-check/commit/5162663955bb71d1744957296387804759bcc467))
* modes and viewport ([#122](https://github.com/visual-check/visual-check/issues/122)) ([829712b](https://github.com/visual-check/visual-check/commit/829712b4eaf64a31671156c0f684e5237874b5ef))
* per-story options: reading, validation, `disable` and `wait` ([#120](https://github.com/visual-check/visual-check/issues/120)) ([66098c5](https://github.com/visual-check/visual-check/commit/66098c5f77089756c8fccb1005d345e15dbdb03e))
* retries, flaky snapshots and the remote-content hint ([#126](https://github.com/visual-check/visual-check/issues/126)) ([9c36d27](https://github.com/visual-check/visual-check/commit/9c36d270c0e0f2dd81dcf41d3318d98fc65dffc3))
* start only the Storybooks a local affected run needs ([#137](https://github.com/visual-check/visual-check/issues/137)) ([#138](https://github.com/visual-check/visual-check/issues/138)) ([45ef3b2](https://github.com/visual-check/visual-check/commit/45ef3b2ff4fc384a640e5e29241c3ea6fac6fe5d))
* terminal reporters and the GitHub step summary ([#76](https://github.com/visual-check/visual-check/issues/76)) ([#133](https://github.com/visual-check/visual-check/issues/133)) ([84869ef](https://github.com/visual-check/visual-check/commit/84869ef35f4e95a5b617d8b48c555c6ef578ad70))
* test --shard k/n (sharding) ([#130](https://github.com/visual-check/visual-check/issues/130)) ([5e98f74](https://github.com/visual-check/visual-check/commit/5e98f74f41df529038b189f95e61625c45e5a154))
* the agent skill's runner script ([#81](https://github.com/visual-check/visual-check/issues/81)) ([#140](https://github.com/visual-check/visual-check/issues/140)) ([9a9daed](https://github.com/visual-check/visual-check/commit/9a9daed6f2de48e9ec72972027e71229b841a157))
* the agent skill's SKILL.md, install and refresh ([#82](https://github.com/visual-check/visual-check/issues/82)) ([#141](https://github.com/visual-check/visual-check/issues/141)) ([f5cf47b](https://github.com/visual-check/visual-check/commit/f5cf47b1ab836a552c575d05c022dd4a94c37d0b))
* the consistency check ([#129](https://github.com/visual-check/visual-check/issues/129)) ([ab247ab](https://github.com/visual-check/visual-check/commit/ab247ab470afb28748cf62b146b8a7c2d29ed8f5))
* the report folder and its JSON ([#75](https://github.com/visual-check/visual-check/issues/75)) ([#132](https://github.com/visual-check/visual-check/issues/132)) ([7a51254](https://github.com/visual-check/visual-check/commit/7a512542b9fdb0110906047a915f72474c1f3cf2))
* the Storybook addon checks the current story ([#87](https://github.com/visual-check/visual-check/issues/87)) ([#148](https://github.com/visual-check/visual-check/issues/148)) ([117ab54](https://github.com/visual-check/visual-check/commit/117ab54b00db8745cd9fbc04c99aeefc0b894183))
* the Storybook addon updates a story's baselines, and static builds show the commands ([#88](https://github.com/visual-check/visual-check/issues/88)) ([#150](https://github.com/visual-check/visual-check/issues/150)) ([76e1a41](https://github.com/visual-check/visual-check/commit/76e1a413b960478fa7ca04a975bebb75cc13fb3e))
* update's network warnings ([#127](https://github.com/visual-check/visual-check/issues/127)) ([bc211d2](https://github.com/visual-check/visual-check/commit/bc211d2b4542197d8d3f1dd5d06df079cf5de051))
* update's stability checks ([#128](https://github.com/visual-check/visual-check/issues/128)) ([eddcdb7](https://github.com/visual-check/visual-check/commit/eddcdb709b480792a48838ab457d0b12184ea7aa))
* visual diff and tolerance ([#123](https://github.com/visual-check/visual-check/issues/123)) ([f534596](https://github.com/visual-check/visual-check/commit/f53459621ec2b9bf59a7673994495b38d8264460))


### Bug Fixes

* **cli:** break a story whose masks can't be painted ([f799bbd](https://github.com/visual-check/visual-check/commit/f799bbdad9a61e776fab8480bd5c31267fa3fd9b))
* **cli:** bring animations and media in same-origin frames to their end state ([9190993](https://github.com/visual-check/visual-check/commit/91909933d30a2d3e2062811e279399dc4e1ccac6)), closes [#144](https://github.com/visual-check/visual-check/issues/144)
* **cli:** bring animations and media in same-origin frames to their end state ([#145](https://github.com/visual-check/visual-check/issues/145)) ([166df02](https://github.com/visual-check/visual-check/commit/166df02a83d0111bb5e63fef0e3fcc3a4517ec87))
* **cli:** clamp the element's box to the page and search frames' closed shadow roots ([490ce96](https://github.com/visual-check/visual-check/commit/490ce9697044e4c6def08c68116661d71fc93f04))
* **cli:** flush each stream before writing the next ([57d0746](https://github.com/visual-check/visual-check/commit/57d0746569ec0ef874a18e942b7d6d23d16bbb36))
* **cli:** give every cache write failure of the host download the same fix ([e5c131c](https://github.com/visual-check/visual-check/commit/e5c131c7c686c844d850682327218ed616a0d440))
* **cli:** init's next steps keep a default start command in the column ([6bad609](https://github.com/visual-check/visual-check/commit/6bad609debece793aee52381fc3ed2f5c1d32adc))
* **cli:** init's next steps stack on a narrow terminal ([d42032d](https://github.com/visual-check/visual-check/commit/d42032dc10d30dcc9cc026aef0f9c3180cbe9347))
* **cli:** init's review fixes for script names and the terminal UI ([465c5a3](https://github.com/visual-check/visual-check/commit/465c5a386381759817c3fe9b2c59121d0841bb03))
* **cli:** init's summary review fixes ([572df9d](https://github.com/visual-check/visual-check/commit/572df9d68fd471863d7022b1acd64598d0b3ec7d))
* **cli:** init's summary wraps its command and replaced lines cleanly ([7b97e04](https://github.com/visual-check/visual-check/commit/7b97e04a4ba46c4bf5aa11bdcb38f371f99ef868))
* **cli:** keep what a run printed before an error that is a bug ([1db4f4c](https://github.com/visual-check/visual-check/commit/1db4f4c8d63cd0fc20f01275a823ba963a84e726))
* **cli:** let end events of animations the page finished run before pinning ([43b348a](https://github.com/visual-check/visual-check/commit/43b348ac6a9ea23a9e970e50ad7a1ad8bf48a4a0))
* **cli:** load the preview again when it reloads itself while options are read ([cabde93](https://github.com/visual-check/visual-check/commit/cabde93e8d88d4b101f96f7ab2a8990d04fd89cf))
* **cli:** match an affected glob that starts with ./ ([183446c](https://github.com/visual-check/visual-check/commit/183446c678f5dc6dc005c255f3cdd92b7ebf9270))
* **cli:** match orphans by exact name and let the file system decide the rest ([2c1b755](https://github.com/visual-check/visual-check/commit/2c1b755d2049fbcb0d6ab7ee82765a3ae8cb6a6c))
* **cli:** measure a page with the fonts it is captured with ([174c575](https://github.com/visual-check/visual-check/commit/174c57535ff9184a4c44bef48f47b52d6a2e66f0))
* **cli:** name the checklist keys plainly ([0259b6f](https://github.com/visual-check/visual-check/commit/0259b6f68910791be03408cf885dd88429604295))
* **cli:** never take a baseline of a Storybook outside the run for an image ([595b834](https://github.com/visual-check/visual-check/commit/595b8349e084e389b6eec974615e9e3b1bb6a205))
* **cli:** note Yarn Plug'n'Play, where init can't read Storybook's version ([5110402](https://github.com/visual-check/visual-check/commit/5110402a1b5d88f43fc1993308d883ead30bb837))
* **cli:** print a JSON document for every test and update with --reporter json ([9208dff](https://github.com/visual-check/visual-check/commit/9208dffaddb25806a9635f6a40d5ca1b3040e44b))
* **cli:** print the report's path as the run's last line ([21b42ca](https://github.com/visual-check/visual-check/commit/21b42ca3262b5a9bf267dc77b912b8ff5f5c1f07))
* **cli:** reject global numbers Storybook can't read back from the URL ([122ce8d](https://github.com/visual-check/visual-check/commit/122ce8d3111e4628fafab0f47480b9efaf2263b0))
* **cli:** replace the report for any test command line that fails to parse ([5145462](https://github.com/visual-check/visual-check/commit/51454625d7a99db454ab6510ce5f3e94049e9080))
* **cli:** report a story outside the filter whose stories file fails to load and has no baseline ([d7d555f](https://github.com/visual-check/visual-check/commit/d7d555f1684d76e6ff89943a67fffb4bf79b61a1))
* **cli:** require Node 22.17, where path.matchesGlob doesn't warn ([bcbae32](https://github.com/visual-check/visual-check/commit/bcbae32513c126ddba92a1dc03fb274bc65b9deb))
* **cli:** run npm and other batch shims by a bare name on Windows ([5c00ff0](https://github.com/visual-check/visual-check/commit/5c00ff037b4787635bd10571ab8bad49ec2982d8))
* **cli:** run the storybook binary under Yarn, not a script of that name ([fc8244b](https://github.com/visual-check/visual-check/commit/fc8244b155167bdb7a92a8b0e206db0903b14811))
* **cli:** say where to run init's next steps when it runs inside a package ([2be8f30](https://github.com/visual-check/visual-check/commit/2be8f30e414ab9f6889abd4bc30afab79a0d2058))
* **cli:** send the human lines to stderr with --reporter json ([ed05afc](https://github.com/visual-check/visual-check/commit/ed05afc85cf9992a23a7c8d5098cc0d52b05c8af))
* **cli:** settle the animations that freezing media starts ([d291c7b](https://github.com/visual-check/visual-check/commit/d291c7b1755585cab649f48dd321c72001b142ff))
* **cli:** stop the runner script's trees on Windows when the script is killed ([e213a5d](https://github.com/visual-check/visual-check/commit/e213a5d33472c0e1248d3f52a5f01a61a7b73a90))
* **cli:** tell Yarn 2 and later from Yarn 1 by yarn.lock too ([3b3b39d](https://github.com/visual-check/visual-check/commit/3b3b39d790d28b741bf9193afe1c315d466044e7))
* **cli:** walk only the packages that count, once the graph has answered ([52bc12a](https://github.com/visual-check/visual-check/commit/52bc12ad6d781d032d142d68e838973657f6601d))
* **cli:** write baseline names in NFC and fold them as macOS does ([4ea6c23](https://github.com/visual-check/visual-check/commit/4ea6c23206821cd034907d170c9de2111702a2f8))
