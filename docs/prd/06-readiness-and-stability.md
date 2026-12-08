# Readiness and stability

Part of the [v1 PRD](README.md). Terms come from the [glossary](../../GLOSSARY.md).

A story runs under visual-check as it does in plain Storybook. visual-check waits until the story has finished, brings the page to its end state only at capture, and treats a story that can't be captured as a broken story. Where stability and speed conflict, stability wins.

## Supported Storybooks

- v1 supports Storybook 9.1, 10 and 11.
- 9.1 is the floor for good. 7, 8 and 9.0 are never supported, not even behind an adapter.
- A major stays supported while Storybook still ships fixes for it. It's dropped only in a visual-check major after that, so 9 stays until Storybook 12 is stable.
- The addon supports 10 only in v1 ([Storybook addon](15-storybook-addon.md)).
- Every run checks the version of the `storybook` package installed in each Storybook's folder:
  - below 9.1, it exits 2 and names the version and the minimum;
  - above 11, it warns once and carries on;
  - with no install to read, it skips the check.

## The Storybook adapter

- One internal adapter holds every Storybook internal the engine touches. The addon doesn't use it.
- It wraps:
  - `index.json`;
  - `iframe.html?id=<id>&viewMode=story`, with a mode's globals in the URL;
  - addon-a11y's `a11y` global: when the Storybook declares it, every story URL sets `a11y.manual:!true` before a mode's globals, so the addon's `afterEach` skips its axe scan, which changes no pixel and which visual-check never reads. In 9.1, 10 and 11 the scan runs on every story shown with `viewMode=story` unless `parameters.a11y.disable`, `parameters.a11y.test: 'off'` or `globals.a11y.manual` is set, and it can take seconds on a large story. A Storybook that doesn't declare the global gets nothing, since Storybook warns about a URL global it doesn't declare;
  - the preview's `ready()`, `loadStory()` and preview store;
  - the channel events `storyFinished`, `playFunctionThrewException`, `storyThrewException`, `storyErrored` and `unhandledErrorsWhilePlaying`, and the render steps.
- It checks for behaviour, not only for major numbers, because patch releases have changed behaviour.
- `index.json` entries with `subtype: 'test'` (CSF Next's `.test()`) aren't stories. They're never captured, selected or counted.
- What it absorbs per version:
  - **9.1 and 10:** it empties the pause stylesheets that Storybook's test path adds after `play`, as they're added.
  - **11:** Storybook finishes finite CSS animations and transitions itself, and parks infinite ones on their first frame. visual-check waits for the end events its `finish()` leaves pending, and pins what it parked as it pins its own.
  - **11:** globals are seeded from `initialGlobals` only. A mode's global counts as declared exactly when that Storybook would accept it from the URL.
  - **11:** the `wait` hook's context loses `kind` and `story`, as `play`'s does. Unlike `play`'s, it still holds `argTypes`.

## Storybook's test path

- Every page's user agent ends in `StorybookTestRunner`, and every document gets a `__vitest_browser__` global set to `true` before its own scripts, as in Vitest's browser mode, always. Storybook 9.1 to 11.0.0-beta.3 read either; 11.0.0-beta.4 and later read only the global. Storybook then skips a fixed 100 ms wait per story: a story is ready in about 80 ms instead of 170 ms.
- If a Storybook ignores both, snapshots stay correct and each capture is about 100 ms slower.
- visual-check sees this from the gap between Storybook's "completing" and "completed" render steps. At the end of a run, it warns once for each Storybook whose median gap is 50 ms or more, naming the Storybook and its version. It never fails for it.

## Each capture, in order

1. Set the viewport, scale and touch, then `goto` the story.
2. Wait for `storyFinished`, which comes after `play` and `afterEach`. The four error events are watched too, because `storyFinished` can report success when `play` threw.
3. In the page: make lazy images eager, decode every image, and wait for `document.fonts.ready`.
4. For a full-page capture, grow the viewport's height to the page's ([Per-story options](07-per-story-options.md#capture-area)). When it grew, let two frames pass, so what the page does in reaction to the new size (its `IntersectionObserver`, `ResizeObserver` and `resize` callbacks, and the render they cause) is done, then check images and fonts again.
5. Run the `wait` hook, if the story has one. When it ran, check images and fonts again, then, for a full-page capture that grows the viewport, measure the page again ([ADR 0012](../adr/0012-full-page-capture-grows-the-viewport.md)): when the viewport grew before the hook, set the story's own viewport again, let two frames pass and wait until the page's height has stayed the same for 200 ms, for at most 1 s, so the page has reacted to it; then grow its height to the page's when the page is taller, let two frames pass when it grew, and check images and fonts again. So a page the hook made shorter has no blank band, and one it made taller has its fixed and sticky elements at its bottom. It happens once, with no loop.
6. Bring the page to its end state.
7. Paint the masks and hide the caret, after the end state and its check of images and fonts. The caret is hidden in every document, shadow root and same-origin frame.
8. Capture once.

Rules:

- Readiness never waits for the network. Late content is the `wait` hook's job.
- `test` has no loop that captures until two images match. What noise is left is tolerance's job.
- One known case: a rounded `position: fixed` element over a translucent fixed layer, such as a modal dialog with rounded corners over its backdrop, can rasterize its antialiased corners one level differently between captures. Tolerance absorbs it.
- `readyTimeout` (10 s by default) is one limit for everything up to the capture, the end-state step included. A story can set its own in `parameters.visualCheck.readyTimeout`, which replaces the config's for that story once its options are read ([Per-story options](07-per-story-options.md)). Running out makes a broken story. The message says which step it was in and names the limit that ran out and where it was set, the config or the story's `parameters.visualCheck`, and the details carry both as `timeoutMs` and `timeoutSetIn`.

## The `wait` hook

- `parameters.visualCheck.wait` is a function, set in `preview`, in a stories file's meta or on a story. The most specific one wins, and `wait: null` turns an inherited hook off.
- It runs in the browser, only under visual-check, after images and fonts and before the end state.
- When it ran, a full-page capture measures the page again after it (step 5 above), so the content it waited for sets the snapshot's height.
- It gets the story's context and `canvasElement`, like `play`. Its type is `(context: StoryContext) => void | Promise<void>`, with the project's own Storybook `StoryContext`.
- It counts toward `readyTimeout`. A throw makes a broken story.
- visual-check never detects particular libraries. v1 ships two ready-made wait helpers in `@visual-check/storybook`. The first is for stories that load data through mocked requests, as with MSW, after `storyFinished`:
  - `watchRequests()`, called in `preview` as it loads, counts the page's open `fetch` and XHR calls from then on, so requests a story starts on its first render count. The hook alone can't see requests already open when it starts. A `fetch` counts until its promise settles, an XHR from `send` until its `loadend`. The page's calls behave as before, and calling it again does nothing.
  - `waitForRequests({ quietMs = 500, maxMs = 5_000 })`, awaited in a `wait` hook, resolves once no request has been open for `quietMs`, or at `maxMs`, since a mock that never answers never goes quiet. Reaching `maxMs` isn't an error. Called before `watchRequests`, it throws, so the story is broken, `wait-threw`.
- The second helper is for motion a script drives, such as a chart a timer or `requestAnimationFrame` grows, and for content that swaps in late, such as an avatar's image:
  - `waitForQuietDom({ quietMs = 300, maxMs = 5_000 })`, awaited in a `wait` hook, resolves once `document.body` has had no DOM change (a node added or removed, an attribute changed or a text changed) for `quietMs`, counting from when it's called, or at `maxMs`, since an endless animation never goes quiet. Reaching `maxMs` isn't an error. It needs no setup.
  - It doesn't see changes inside shadow roots or inside frames.
- Awaiting both in one hook, `await waitForRequests(); await waitForQuietDom()`, covers data that arrives and then animates.

## End state

A snapshot shows finite animations and transitions as finished, and infinite animations and media on their first frame. It's always on, with no option ([ADR 0002](../adr/0002-capture-on-storybook-test-path.md)).

At capture, after the `wait` hook:

1. Call `finish()` on every running finite animation, CSS or script, in the document, in every shadow root and in every same-origin or `srcdoc` frame, nested ones too. Animations the page paused itself and scroll-driven ones are left alone.
2. Let a frame pass, so end events run page logic. The browser sends the end events of an animation finished by a call, the page's, Storybook's or visual-check's, only at its next rendering update, so they count as pending until two animation frames have passed since the latest call. A check that finds them pending lets a frame pass too.
3. Repeat until two checks a frame apart find nothing finite running and no end events pending, for at most 20 rounds. Each check that finds either counts as a round.
4. Put every animation still running on its first keyframe: infinite ones, finite ones whose `finish()` throws, such as one with a playback rate of 0, and any still starting after 20 rounds. A negative `animation-delay` or effect delay is cleared first, since at time 0 it keeps an animation that far into its first iteration: a page that keeps several spinners in step sets it from the time each mounts, so it would differ on every load. Storybook 11 parks an animation at 0 without clearing it, so step 5 clears it on those too.
5. Pin what Chromium might paint stale. Every animation step 4 put on its first keyframe, every one Storybook 11 parked, and every finished animation whose fill mode still holds its end, is written into the element's inline style and then cancelled. A pseudo-element can't take an inline style, so its animation stays as it is.
6. Freeze media:
   - Pause every video and stop it playing on its own. One that was playing, away from 0 or seeking goes back to frame 0. A paused video at 0 stays as it is, so it keeps its poster. A video that hasn't loaded anything, or has no seekable range, such as a live stream or a MediaStream in `srcObject`, is only paused.
   - Pause the animations of every outermost inline SVG at 0. Every SVG has a running clock, so only one holding SMIL animation elements counts as a change.
   - Give every GIF in an `<img>` its first frame as its only `srcset` candidate, at the density that keeps its size. A GIF is told by its URL: a path ending in `.gif`, or a `data:image/gif` URL. A still GIF is redrawn too, as there's no cheap way to tell it from an animated one.
   - Hold every SVG with SMIL animation that an element, or its `::before` or `::after`, shows as a CSS image: in `background-image`, `border-image-source`, `content`, `list-style-image` or `mask-image`, by a `data:image/svg+xml` URL or a URL whose path ends in `.svg`. An SVG image runs a clock no script reaches: drawing it on a canvas gives its current frame, and CDP's `Animation.setPlaybackRate(0)` doesn't stop SMIL. So the SVG is fetched with the browser's own `fetch` and rewritten, each URL once, with every animation discrete, about 31 years long and without `end`, `repeatDur` or `max`, so it holds the value it starts with. The rewritten SVG, as a data URL, replaces the original through a sheet the element's root adopts, since a pseudo-element takes no inline style. Its rules are `!important` in a layer, so they win over the page's own unlayered `!important` ones. An animation that begins later, such as at `begin="1s"`, shows the page's value until it begins, so the SVG is at time 0 only when every animation begins at 0.
7. When step 6 changed anything, let a frame pass so media events run page logic, such as a player's controls fading in when its video pauses, then repeat steps 1 to 5 once, until two checks a frame apart find nothing finite running and no end events pending.
8. When steps 1 to 7 changed anything, let two more frames pass, as a change made just before capture can still be rastering on a busy machine. Waiting for pending end events counts as a change, as page logic ran on them.
9. When they changed anything, check images and fonts again, making newly revealed lazy images eager first. Otherwise nothing can have been revealed.

Notes:

- `play` sees real durations and every end event. A story with nothing running and nothing pending pays nothing: its first check ends step 3, no frame passes, and images and fonts aren't checked again.
- Closed shadow roots are reached because `attachShadow` is wrapped at document start, in a frame too when the page script ran there. Declarative shadow roots are reached only when open.
- `Animation.prototype.finish` is wrapped at document start too, to know when end events are pending. Both wrappers pass `this`, the arguments, the result and any error through, so the page sees no difference. Only calls made in the top document count: visual-check's own calls on a frame's animations still wait for two quiet checks a frame apart.
- An animation Storybook 11 parked is told by behaviour: a CSS animation or transition on the document's timeline, paused at 0. One the page itself paused at 0 matches too, and pinning leaves it looking the same.
- Left to the project, through a mask or a `wait` hook:
  - SVG in `<img>`;
  - SVG with SMIL animation as a CSS image behind a URL whose path doesn't end in `.svg`, cross-origin without CORS, or in another property or pseudo-element, and CSS animations inside an SVG image;
  - GIFs as CSS backgrounds, cross-origin without CORS, or at a URL without `.gif` or `data:image/gif`, and a GIF picked by a `<source>` in `<picture>`;
  - a video that hasn't loaded anything;
  - APNG, animated WebP, canvas, Lottie and other script-driven motion;
  - animations and media inside cross-origin frames, which aren't reached.

## Retries and flaky snapshots

- A snapshot beyond tolerance, or of a different size, is captured again with a fresh `goto`, up to `retries` more times. So is a story whose `play` threw ([ADR 0017](../adr/0017-a-play-that-throws-is-retried.md)) or that timed out ([ADR 0018](../adr/0018-a-story-that-times-out-is-retried-alone.md)).
- `retries` is one config key for the whole project, `1` by default. It's the same number for every story, and `0` turns retries off.
- As soon as one capture passes, the story passes and the snapshot is flaky. The report keeps the first attempt's images.
- If every capture fails, the story fails.
- A retry that comes back broken ends the retries. The snapshot fails with the first attempt's diff, not as broken.
- A story whose `play` threw or that timed out on its first capture is retried from the same `retries` while each retry breaks for one of those reasons. The first retry that captures the snapshot takes the first capture's place: a pass makes the snapshot pass, flaky, and one that differs is retried with the retries left. A retry broken for another reason ends the retries. When no retry captures the snapshot, it's broken with the first attempt's reason, details and image.
- Once a capture of a snapshot has timed out, each of its retries has the browser to itself. It waits for the captures in flight to finish, and no new capture starts until it's done. Such retries run one at a time, in the order they asked.
- A flaky pass after a broken first capture keeps the first attempt's reason and details in the report. The page errors of the broken attempts don't count once a retry captured the snapshot.
- A flaky snapshot never fails a run. Every `test` and `update` lists its flaky snapshots by name at the end: in the terminal, in the GitHub step summary and in the JSON ([Report and output](13-report-and-output.md)).
- Retries are for visual diffs, a `play` that threw and a timeout. Other errors, such as a crashed page, aren't retried, since they often have a real cause, such as memory pressure, that a passing retry would hide. A timeout's retry runs alone, so a pass means the load caused it, and the run still says so through the flaky pass and the hint for many timeouts. A story that navigates away has its own two retries.
- `update` doesn't use `retries`. It has its own stability checks, and a snapshot there is flaky when its loads disagreed and another load decided: a third load, or a second load within tolerance of a failing baseline ([Baselines and update](10-baselines-and-update.md)).

## Broken stories

A broken story counts toward exit 1, and the run goes on. In `test`, a story whose `play` threw or that timed out is retried like a snapshot that differs, a timeout's retries with the browser to themselves; other errors aren't retried.

| Reason code             | When                                                                                                                                |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `load-failed`           | Its stories file failed to load, or didn't load within the config's `readyTimeout`. Every story of that file is broken              |
| `error`                 | Storybook shows its error display, or `storyFinished` reports an error                                                              |
| `play-threw`            | `play` threw or left unhandled errors                                                                                               |
| `timeout`               | Not ready within `readyTimeout`, the story's own or the config's                                                                    |
| `fonts-not-loaded`      | A font face was still loading when `readyTimeout` ran out. The details name those faces                                             |
| `wait-threw`            | The `wait` hook threw                                                                                                               |
| `navigated-away`        | The story left its document, after 2 retries. The details carry the URL, and the message says to await the new page before clicking |
| `element-missing`       | The `element` selector matched nothing, or a box of zero size                                                                       |
| `too-tall`              | The capture, or a grid, is over 32,767 device pixels on a side                                                                      |
| `grid-too-wide`         | A grid is wider than the viewport ([Grid stories](08-grid-stories.md))                                                              |
| `overflows`             | The capture would cut content the page shows, unless `allowOverflow` ([Per-story options](07-per-story-options.md))                 |
| `crashed`               | The page crashed. The message points to memory and the worker count                                                                 |
| `browser-exited`        | The browser exited while the story was in flight                                                                                    |
| `changed-after-capture` | `update` only: the page changed in the second after capture                                                                         |
| `unstable`              | `update` only: no two loads agreed                                                                                                  |

- A stories file that fails to load also fails the consistency check. Its baselines are never orphans, and `update` never deletes them.
- These aren't broken stories but exit 2: a preview that fails to load, an `index.json` that fails, and invalid options.
- Page errors don't make a story broken: its snapshot is still compared or written, and lists them besides. A story broken for another reason keeps that reason, and its entry lists its page errors too ([ADR 0013](../adr/0013-page-errors-fail-test-without-breaking-the-story.md), [Per-story options](07-per-story-options.md#page-errors)).
- A broken story whose page couldn't load Storybook's own files at the network level (a dropped or refused connection, never a cancellation or an HTTP status) says so in its message, naming the first and the browser's error, and carries the `failed-loads` hint, which points at the server. The browser's log reports them, so `test` still watches no request.

## Remote content

- visual-check leaves the network alone: no record and replay, no stubs, no blocking.
- Remote content is what a story shows from another origin:
  - images: `<img>`, `<picture>` and `srcset`, SVG `<image>`, video posters, and CSS images (`background-image`, `mask-image`, `border-image`, `content: url()`), pseudo-elements included;
  - videos, by the source they play: `currentSrc`, else `src`, else the first `<source>`. A video whose source never loads, such as a web page, keeps its loading spinner turning, so it counts too. A video's source is never probed for a service worker mock;
  - cross-origin iframes, as their whole rectangle.
- Every shadow root is searched, closed ones included. Same-origin iframes are searched too, their closed shadow roots included, and their boxes are clipped to the frame. A cross-origin iframe counts as its whole box, by the host of its `src`. `data:` and `blob:` URLs, responses a service worker mocked, and fonts don't count.
- What the search counts:
  - an element whose `visibility` isn't `visible` shows no remote content;
  - `list-style-image` counts as a CSS image;
  - a `::before` or `::after` that isn't generated (`content: none` or `normal`) is skipped;
  - a `<body>` background counts as the body's box;
  - an ancestor's `overflow` doesn't clip what the search finds.
- **Service worker mocks:** they're told apart only in a document a service worker controls, by whether the image would taint a canvas. A response the worker built itself doesn't, so it isn't remote. A passthrough of a cross-origin image does, so it is. A check that fails counts as remote.
- **Not covered:** `<object>` and `<embed>`, sandboxed `srcdoc` frames without `allow-same-origin`, and transformed frames.
- **Cost:** on a page of about 10,400 elements with 300 remote images, the search takes about 23 ms natively and 50–60 ms in the amd64 image under emulation. In `test` only stories with a host mask, and retries, pay it; `update` pays it for every story, for its remote content warning.
- One in-page search finds it. Host masks, the hint below and `update`'s remote content warning share it, and it costs nothing unless one of them needs it.
- **The hint:** when every differing pixel of a failing snapshot lies inside remote content, give or take 1 px for anti-aliased edges, the failure carries a hint. It names the hosts, shows the mask line and links the docs page.
  - Example: "Differs only inside remote content from images.unsplash.com. A CDN can serve different bytes to different machines.", then the mask line `{ host: 'images.unsplash.com' }`.
  - It's a hint and never a pass. Exit codes don't change.
  - It never appears on a size difference.
  - The rectangles are collected on a retry, so passing captures pay nothing.
  - The last retry's comparison decides it, and the first attempt must differ by pixels too. With `retries: 0` there's no retry, so no hint.
  - When only the hint needs the search and it times out or fails, there's no hint, and the story isn't broken.
  - The 1 px is 1 CSS px: on a capture at a higher device scale factor it's that factor, rounded up, in image pixels.
- `update` warns about remote content and about real network requests ([Baselines and update](10-baselines-and-update.md)).
- Fonts are neither remote content nor real requests. A face that never loads makes a broken story, and a `wait` hook can't work around it, because it runs after fonts.

## Sources

- [Story readiness and page reuse][21], [Late network requests after storyFinished][25], [WebKit web fonts that never load][32], [Remote content that differs between machines][35], [Animations frozen at their end state][44], [Reading per-story options][46], [Storybook 9 floor and Storybook 11][48], [Storybook integration surface][5], [Self-navigating stories under raw CDP][31], [Failure report format][39].
- [ADR 0002](../adr/0002-capture-on-storybook-test-path.md), [ADR 0004](../adr/0004-per-story-options-in-storybook-parameters.md).
- Decided while writing this PRD: the run-time version check, the test-path warning's cutoff, the timeout covering the end state, the reason codes for the newer causes, what counts as a declared global, and flaky snapshots.
- Decided after a field trial: retrying a story whose `play` threw ([ADR 0017](../adr/0017-a-play-that-throws-is-retried.md)), and a story that timed out, alone ([ADR 0018](../adr/0018-a-story-that-times-out-is-retried-alone.md)).

[5]: https://github.com/visual-check/visual-check/issues/5
[21]: https://github.com/visual-check/visual-check/issues/21
[25]: https://github.com/visual-check/visual-check/issues/25
[31]: https://github.com/visual-check/visual-check/issues/31
[32]: https://github.com/visual-check/visual-check/issues/32
[35]: https://github.com/visual-check/visual-check/issues/35
[39]: https://github.com/visual-check/visual-check/issues/39
[44]: https://github.com/visual-check/visual-check/issues/44
[46]: https://github.com/visual-check/visual-check/issues/46
[48]: https://github.com/visual-check/visual-check/issues/48
