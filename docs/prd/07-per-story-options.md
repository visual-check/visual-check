# Per-story options

Part of the [v1 PRD](README.md). Terms come from the [glossary](../../GLOSSARY.md).

Everything a project sets for a Storybook, a stories file or a story lives in `parameters.visualCheck`, written through a typed helper. Storybook merges the levels, and visual-check reads the result in the browser before it captures ([ADR 0004](../adr/0004-per-story-options-in-storybook-parameters.md)).

## Where options live

- **Keys:** `modes`, `defaultCapture`, `viewport`, `element`, `growViewport`, `allowOverflow`, `masks`, `tolerance`, `pageErrors`, `expectedPageErrors`, `realRequests`, `readyTimeout`, `wait` and `disable`. Any other key exits 2.
- **Levels:** `preview` for every story of a Storybook, a stories file's meta for that file, and the story.
- The project's config sits beneath `preview`, with defaults for `tolerance`, `viewport`, `maskColor`, `pageErrors`, `realRequests` and `readyTimeout` only, and an `expectedPageErrors` list added to every story's. It holds no masks and no modes.
- visual-check reads no tags, not even Storybook's `!test`.
- `play` gets no option. It finishes before the story is ready.

How levels merge, through Storybook's own merging:

| Key                                                                                                                           | Merge                                                                |
| ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `modes`                                                                                                                       | The most specific level's list wins                                  |
| `viewport`                                                                                                                    | Deep-merges, so a story can set `{ width: 375 }` alone               |
| `tolerance`                                                                                                                   | Deep-merges, so a level can set only `color` or only `pixels`        |
| `masks`                                                                                                                       | Merges by name                                                       |
| `defaultCapture`, `wait`, `element`, `growViewport`, `allowOverflow`, `disable`, `pageErrors`, `realRequests`, `readyTimeout` | The most specific level wins                                         |
| `expectedPageErrors`                                                                                                          | The most specific level's list wins, then the config's list is added |

## The helper

- `defineVisualCheck` comes from `@visual-check/storybook`.
- `init` writes `<configDir>/visual-check.ts` with `modes: {}` and a commented example ([Config and init](03-config-and-init.md)). The project declares the Storybook's modes there once, for example:

  ```ts
  import { defineVisualCheck } from '@visual-check/storybook'

  export const visualCheck = defineVisualCheck({
    modes: {
      dark: { globals: { theme: 'dark' } },
      mobile: { viewport: { width: 375, height: 667, deviceScaleFactor: 2, touch: true } },
    },
  })
  ```

- `visualCheck({ ... })` takes every option and returns `{ visualCheck: ... }`, to spread into `parameters` in `preview`, a meta or a story.
- Mode names are type-checked against the declaration, and a generic can type `globals`. The package ships no `Parameters` augmentation.
- For options, stories files import the project's `visual-check.ts`, not the package. A stories file that renders the grid also imports `@visual-check/storybook` or one of its subpaths.
- A hand-written `parameters.visualCheck` object works and gets the same validation, but the docs don't show it.
- **What the helper writes for modes:** one entry per declared mode, holding its definition when the level lists it and `null` when it doesn't. Storybook's merging then gives "the most specific list wins" with no merging code of visual-check's own. A name the level lists that the declaration lacks is kept as `'undeclared'`, so validation rejects it rather than the capture going missing: types catch it only when the declaration's names are literals, not in a `preview.js` nor for modes generated in code.

## Validation

Every story's merged options are checked before any capture. Each of these exits 2, naming the story and the key:

- an unknown key or a wrong type;
- a bad mode name;
- a mode the story lists that `<configDir>/visual-check.ts` doesn't declare. The message names the mode;
- one mode name with different settings in two stories of the same Storybook. The message names both stories;
- a mode that sets a global the Storybook doesn't declare, which Storybook would silently drop. A global counts as declared when the running Storybook would accept it from the URL: on 9.1, 10 and 11, a key in `initialGlobals` or `globalTypes`;
- a global value with characters other than letters, digits, spaces, `_` and `-`;
- `defaultCapture: false` on a story that isn't disabled and lists no mode, which would leave it with no snapshot. The message says to list a mode or set `disable: true`;
- a mode that sets a global the story or its meta pins in its own `globals`, because the pinned value wins and the snapshot would equal the default capture;
- a `pixels` value that isn't a whole number of 0 or more, or a string from `'0%'` to `'100%'`;
- an `expectedPageErrors` entry that's an empty string, which would match every page error, or a regular expression Node.js can't run, such as one with a syntax the browser knows and Node.js doesn't yet.

## Modes

- A mode is declared once per Storybook. It sets `globals`, a `viewport`, or both. It can't set `tolerance`, `masks`, `element` or args.
- Different Storybooks may reuse a mode name.
- **Picking modes:** `modes: ['dark', 'mobile']` in `preview`, a meta or a story is the exact set for those stories.
  - `modes: []` means the default capture only.
  - A newly declared mode doesn't reach stories that list their own modes.
- **The default capture is taken unless the story sets `defaultCapture: false`.** Each listed mode adds one snapshot. So adding or removing a mode never renames another baseline.
  - `defaultCapture: false` captures the listed modes only, for a story that exists to show them, such as a theme gallery. Its modes keep their keys, `<story-id>.<mode>`, and their viewport still merges over the story's `viewport`, though no capture is taken at it. Only `<story-id>` goes missing.
  - It's a per-story option only, set in `preview`, a meta or a story, and the most specific level wins.
  - The default capture's baseline then becomes an orphan: the consistency check fails until `update` deletes it, as for `disable`.
- **Crossed modes:** `crossModes(...axes)` from `@visual-check/storybook` takes two or more axes, each an object of modes shaped like the declaration's `modes`, and returns one mode for every combination that takes one mode from each axis, to spread into `modes`.
  - A crossed mode's name is its modes' names joined with `-`, in axis order, such as `dark-mobile`, so its key is `<story-id>.dark-mobile`. The names are typed as template literals, so `visualCheck(...)` checks them.
  - Each later axis merges over the earlier ones key by key, for `globals` and `viewport` alike, so a later axis can override a key on purpose.
  - `crossModes` returns no modes when an axis is empty, and throws when it's given fewer than two axes.
  - When two combinations make the same name, such as `a` with `b-c` and `a-b` with `c`, it throws when `visual-check.ts` loads, naming both combinations.
  - Crossed modes are ordinary declared modes: picking them, validation, keys, the report and the addon don't change.
  - It sees only its axes, so when a mode declared by hand has a crossed mode's name, whichever comes later in `modes` wins, without a warning.
- **Names** take lowercase letters, digits and `-`. `chromium`, `webkit` and `firefox` are reserved.
- A mode's globals go into the story's URL.

## Viewport

- `{ width, height, deviceScaleFactor, touch }`, in CSS pixels.
- The config's `viewport` is the default capture's viewport when `preview` sets none. A story's `viewport` sets its own default capture. A mode's viewport merges over it, so the mode wins.
- `touch: true` turns on touch and mobile emulation together: no hover, a coarse pointer and overlay scrollbars.
- Storybook's own viewport global does nothing on a story's page, so visual-check sizes the page itself.
- Nothing changes the scale automatically. The docs recommend phone modes at scale 2.

## Capture area

- **Full page** is the default. The whole document is captured at the viewport's width. Once the story's images and fonts are ready, the viewport's height grows to the page's, so fixed and sticky elements sit where they would on a screen as tall as the page, such as a sticky save bar at the page's bottom. When the story's `wait` hook ran, the page is measured again after it at the story's own viewport, so content the hook waited for sets the height: a page that got shorter shrinks back, and one that got taller grows ([ADR 0012](../adr/0012-full-page-capture-grows-the-viewport.md)).
  - The screen's size stays the viewport's, and the width, scale and touch don't change.
  - `100vh` becomes the page's height, as it was measured at the story's own viewport. Content that grows with the viewport isn't chased: what lies below the grown viewport is captured beyond it.
  - A page over 32,767 device pixels tall keeps its viewport, and its capture is `too-tall`.
  - `growViewport: false` turns the growth off: the full page is captured beyond the viewport's height, `100vh` stays the viewport's height, and fixed elements are painted once, where they sit in the viewport.
  - Dialogs and drawers portaled outside the story are included.
- **`element: '<selector>'`** captures that element's box, cut at the page's edge. `element: null` returns to the full page.
  - Anything portaled outside the box is lost, and anything overlapping it is included.
  - It's matched in the top document only, not in shadow roots or frames. The first match is captured.
  - No match, or a box of zero size, makes a broken story (`element-missing`).
  - An invalid CSS selector makes a broken story (`error`). The page learns it only at capture, so it isn't an exit 2.
  - The viewport never grows for it, so `growViewport` does nothing with it.
- **Overflow** makes a broken story (`overflows`): content the page shows, or lets you scroll to, that the capture would cut ([ADR 0014](../adr/0014-overflow-breaks-a-story.md)).
  - For the full page, content past the viewport's right edge: the document's scrollable width over the viewport's, unless the root element or `body` clips it with `overflow-x: hidden` or `clip`. The bottom is never cut.
  - For `element`, its content past its border box's right or bottom edge, on an axis where the element doesn't clip it (`overflow` is `visible`), and the element past the page's top or left edge. Content spilling left or up out of the element, content spilling sideways out of a right-to-left element, and content in a layer of its own, such as `position: fixed`, a popover or the top layer, aren't measured.
  - A side counts from one whole CSS pixel. The details carry each side, rounded up, the capture area and the viewport's width. The message says to fix the layout, then to give the story a wider viewport or list modes without the narrow ones for the full page, or to capture an element that holds the content, and last to set `allowOverflow`.
  - `allowOverflow: true` captures the story as it is, cut. It's a per-story option only, like `growViewport`.
  - `element-missing`, `grid-too-wide` and a grid's `too-tall` win over it.
- A capture over 32,767 device pixels on either side makes a broken story (`too-tall`). The message says to set `element` or a smaller viewport, or to capture a smaller element when `element` is already set. For a grid too tall, the message says to split the grid into several stories ([Grid stories](08-grid-stories.md)).

## Leaving stories out

- `disable: true` at any level skips a story or a file. `disable: false` brings one story of a disabled file back.
- A disabled story's baselines become orphans, and `update` deletes them. So does the default capture's baseline of a story with `defaultCapture: false`.
- `disable` is read from the stories file, so it can't leave out a file that fails to load. The config's `storybooks.<name>.exclude` does ([ADR 0004](../adr/0004-per-story-options-in-storybook-parameters.md), [#295](https://github.com/visual-check/visual-check/issues/295)):
  - globs of stories files, relative to the Storybook's `dir`, matched against `index.json`'s `importPath` as `path.matchesGlob` matches. A leading `./` on either side doesn't count. No story IDs;
  - an excluded file is never loaded, its stories are never selected, captured or counted as missing, and a baseline that could be one of its stories' is no orphan, so `update` keeps it;
  - a glob that matches no stories file is a warning on stderr, never an error, so a renamed or fixed file doesn't break the run;
  - each Storybook that leaves stories out gets a note after the header counting its excluded files and stories, and the report lists each excluded file in `excluded`.

## Masks

- `masks: { <name>: { selector: '...' } | { host: '...' } }`.
- Levels merge by name. `<name>: null` drops one inherited mask, and `masks: null` drops them all.
- **A selector mask** covers each matching element's box. It matches in the top document only, and covers the box even when the element is hidden or transparent. An invalid selector makes a broken story (`error`).
- **A host mask** matches a URL's host or hostname, case-insensitively, so `{ host: 'localhost' }` matches any port. It covers every element that shows remote content from that host:
  - images in any form, CSS images, videos by their poster and the source they play, and cross-origin iframes as their whole rectangle;
  - a remote CSS background masks its whole element, text included.
- **Painting:** an opaque box in `maskColor`, painted in the page just before capture, after the end-state step and its check of images and fonts. The caret is hidden at the same time.
  - All masks are in one top-layer popover sized to the document, so they cover dialogs too and a mask never makes the page bigger.
  - An element clipped by an ancestor is masked by its whole box, cut only at the page's edge.
  - Showing the masks fires the popover's toggle events and reaches MutationObservers. Nothing checks the page again after that.
  - Masks that can't be painted make a broken story (`error`), so a capture never shows what they cover.
- Baselines and snapshots both carry the box. So the visual diff needs no mask data, and the byte comparison still works.
- If a masked element grows, shrinks or moves, its box does too, and those pixels count.
- Changing `maskColor` changes every baseline that has a mask.
- Known behaviour: an ancestor's `overflow: hidden` doesn't clip the box, and a mask inside an iframe is clipped to the iframe.

## Tolerance

- `tolerance: { color, pixels }` is the same object in the config, `preview`, a meta and a story. Its units and rules are in [Visual diff](09-visual-diff.md).
- Retries and `update`'s stability checks use each story's own tolerance.

## Page errors

A snapshot whose page raised page errors is compared or written as usual, and has page errors besides. By default `test` fails on them ([ADR 0013](../adr/0013-page-errors-fail-test-without-breaking-the-story.md)).

- **What counts:** a `console.error`, an uncaught error, an unhandled rejection, or a load from the Storybook's origin that failed at the network level or got an HTTP status of 400 or more ([Page error](../../GLOSSARY.md)).
  - A response a service worker built, such as MSW's, counts like one from the server.
  - `console.warn` and lower don't count. Neither do loads from other origins.
- **Which loads:** every load of the snapshot in the run, retries and `update`'s loads included, each page error once, apart from `test`'s loads whose `play` threw or that timed out before a retry captured the snapshot ([ADR 0017](../adr/0017-a-play-that-throws-is-retried.md), [ADR 0018](../adr/0018-a-story-that-times-out-is-retried-alone.md)). Each mode is its own snapshot, with its own page errors.
- **Outcome:** page errors never change a snapshot's status. A broken story keeps its reason, and its entry lists its page errors too.
- A snapshot the run didn't capture, such as a missing baseline in `test`, has none.

### `pageErrors`

- `'fail'`, the default: listed, and `test` exits 1 when any snapshot has a page error that isn't expected, even when every snapshot passed. `update` still writes the baseline, lists them and doesn't fail on them.
- `'warn'`: listed, never fails a run. For a project moving over.
- `'off'`: page errors aren't checked or listed, and no entry goes stale.
- The config sets the default. `preview`, a meta or a story overrides it, and the most specific level wins.

### `expectedPageErrors`

- A list of strings and regular expressions. A page error an entry matches is expected: it isn't listed and doesn't count against the snapshot.
- An entry can also be `{ match, intermittent: true }`, with a string or regular expression as `match`, for an error the story raises only some of the time, such as the timing-dependent `ResizeObserver loop completed with undelivered notifications` ([#335](https://github.com/visual-check/visual-check/issues/335)). It matches as `match` does and never goes stale. `intermittent` defaults to `false`.
- **Matching** is against the page error's text: the message for a `console.error`, an uncaught error or a rejection, and the full URL for a load.
  - The message is cut to 500 characters. A `console.error`'s arguments are joined by spaces, and an error, thrown, rejected or logged, is its stack, whose first line is `Name: message`. So a regular expression anchored at the message's end with `$` doesn't match an error.
  - A string matches a text that contains it.
  - A regular expression matches a text it finds a match in. A `g` flag has no effect, and a `y` flag matches only at the text's start.
- **Merging:** Storybook replaces arrays, so a story's list replaces its meta's or `preview`'s rather than adding to it. The config's list is always added. So put the entries every story needs in the config, and repeat a meta's entries in a story that sets its own list.
- **Stale entries:** a story's own entry that matched none of a snapshot's page errors is a warning in its entry, never a failure, so an error-state story that stopped erroring is noticed.
  - The config's entries never go stale, since most stories raise none of them.
  - After Storybook merges the levels, a meta's or `preview`'s entries count as the story's own. An entry in `preview` goes stale on every story that doesn't raise it: put it in the config.
  - Each snapshot checks its own, so an entry only one mode raises is stale in the others.
  - A broken snapshot has none, since it may not have got as far as raising them.
  - An intermittent entry never goes stale. Without it, removing an entry the warning calls stale would fail the next run that raises the error.

### An error-state story

A story that shows a failed request declares the error it raises on purpose. With [MSW](https://mswjs.io) through `msw-storybook-addon`, and `mswLoader` in `preview`'s `loaders`:

```tsx
import { HttpResponse, http } from 'msw'
import { visualCheck } from '../.storybook/visual-check'

export const LoadFailed = {
  parameters: {
    msw: {
      handlers: [http.get('/api/orders', () => HttpResponse.json({ message: 'Server error' }, { status: 500 }))],
    },
    ...visualCheck({
      // The mocked 500 is what this story shows. The app also logs it.
      expectedPageErrors: [/\/api\/orders/, 'Could not load orders'],
    }),
  },
}
```

- The browser reports the mocked 500 as a failed load whose text is its URL, so `/\/api\/orders/` matches it.
- When the app logs the failure with `console.error`, that message is a page error too. The second entry matches it.
- If the story stops erroring, both entries go stale, and the report says so.

## Real network requests

`test` can check the [real network requests](../../GLOSSARY.md) a snapshot's page makes, with the same semantics as page errors ([ADR 0013](../adr/0013-page-errors-fail-test-without-breaking-the-story.md)). A story that reaches the network can render differently on another machine, so CI should know about it.

- **What counts:** a `fetch`, XHR, EventSource or WebSocket request to an origin other than the story's document's, another loopback port included, that went over the network, the HTTP cache included, or that a service worker passed on there.
  - A response a service worker built itself, such as MSW's, doesn't count.
  - Fonts, stylesheets, images and scripts never count. They're remote content, which only `update` warns about ([Baselines and update](10-baselines-and-update.md#warnings-at-the-end-of-update)).
- **The allow list** is the config's `silenceHosts`: a host it matches is neither failed on nor listed. An exact entry matches the host with or without its port, so `localhost` allows `localhost:6007`, and `*.example.com` the subdomains of `example.com` at any depth, but not `example.com` itself. There's no per-story list: a story that reaches a host on purpose sets `realRequests: 'warn'` or `'off'`.
- **Which loads:** every load of the snapshot in `test`, retries included, each host once. Each mode is its own snapshot, with its own hosts.
- **Outcome:** real network requests never change a snapshot's status, and aren't a broken reason. A broken story keeps its reason, and its entry lists its hosts too.
- **`update`** is unchanged: it watches every story and warns about each host at the end, whatever `realRequests` says.

### `realRequests`

- `'off'`, the default: `test` doesn't watch the snapshot's requests or list them. A run whose every snapshot is `'off'` turns no request watching on, so it costs what it did before.
- `'fail'`: listed, and `test` exits 1 when any snapshot made a real network request to a host `silenceHosts` doesn't match, even when every snapshot passed.
- `'warn'`: listed, never fails a run.
- The config sets the default. `preview`, a meta or a story overrides it, and the most specific level wins.
- **Cost:** a page that watches has the browser report every request and attaches to the service workers of its browser context. On the test Storybook, `test` of its 116 snapshots took a median of 43.5 s with `realRequests: 'fail'` and 42.7 s with `'off'`, over 3 runs of each (2 workers, the amd64 image under emulation on an arm64 Mac): about 2 %.

### Blind spots

- Requests a dedicated worker sends, and those of an out-of-process iframe, such as a cross-site one, aren't watched.
- A service worker that starts while the story loads can pass a request on before it's watched. Its response then says it came through a service worker, so it doesn't count.
- A request still pending, or one that failed, counts only while no service worker of the page's context is watched, since a worker may have answered it itself.

## `wait`

- The `wait` hook is described in [Readiness and stability](06-readiness-and-stability.md).

## `readyTimeout`

- `readyTimeout`, in ms, is the story's limit for everything up to its capture, in place of the config's: loading, `play`, the `wait` hook and the waits for images, fonts and the end state ([Readiness and stability](06-readiness-and-stability.md)). It's for a story that needs longer, such as one whose hook waits on slow data, so the config's limit can stay short for every other story.
- It's set in `preview`, a meta or a story, and the most specific level wins. It takes a whole number from 1 to 2147483647, the longest timeout Node.js takes, like the config's, and doesn't take `{ local, ci }`.
- It applies once the story's options are read. Reading them, stories files included, runs under the config's limit, so a stories file that doesn't load in time is `load-failed` under the config's `readyTimeout`.

## How options are read

- The in-page script calls the preview's `loadStory` for each story of the stories files it needs, and gets that story's merged parameters.
- Up to 16 files load at once, and the next starts as soon as one loads, fails or runs out of time. Each file's `readyTimeout` starts when its own load starts, so a Storybook with many files never shares one limit across all of them ([#292](https://github.com/visual-check/visual-check/issues/292)). Each file loads or fails by itself. A file that fails makes its stories broken stories (`load-failed`) and never stops the others.
- Storybook's `extract()` is never called, and MDX docs files never load.
- Options are read in the browser that captures. Nothing is cached between runs, because `index.json` doesn't change when a file's options do.
- A preview that reloads itself before it loads, as Vite's dev server does once it has optimized dependencies it found late, is loaded again on a fresh page, up to 2 times, with no wait. A preview that still reloads, or navigates anywhere else, stops the run as one that couldn't load.

| Run                                    | Stories files it loads                                              |
| -------------------------------------- | ------------------------------------------------------------------- |
| `test` or `update`, local and affected | All of those in its required Storybooks, none when it requires none |
| `test` or `update`, any other run      | All of them                                                         |
| `test --consistency`                   | All of them                                                         |
| `test --shard k/n`                     | Only its own                                                        |

- Because the consistency check covers every story of the Storybooks in the run, a local run of affected stories still loads every file of its required Storybooks ([Affected stories](11-affected-stories.md#required-storybooks)). On a cold dev server, that compiles them all once.

## Not in v1

Each can be added later without breaking anyone:

- snapshots at steps of `play`;
- an option that ignores anti-aliased pixels;
- ready-made wait helpers beyond `waitForRequests` and `waitForQuietDom` ([Readiness and stability](06-readiness-and-stability.md#the-wait-hook)), and typing for CSF Next;
- per-mode timezone, locale or colour scheme.

Combined snapshots aren't deferred: they're removed from the design. Stories lay out combinations with the grid instead ([Grid stories](08-grid-stories.md)).

## Sources

- [Per-story options][37], [Reading per-story options][46], [Remote content that differs between machines][35], [Late network requests after storyFinished][25], [Combined snapshots and network paths in v1][47], [Storybook 9 floor and Storybook 11][48], [Config file shape and init wizard][38], [Feature and config landscape][6], [Page errors][177], [A matrix of modes][195].
- [ADR 0001](../adr/0001-baseline-key-excludes-platform.md), [ADR 0004](../adr/0004-per-story-options-in-storybook-parameters.md), [ADR 0013](../adr/0013-page-errors-fail-test-without-breaking-the-story.md).
- Decided while writing this PRD: what the helper writes for modes, that a mode name means one thing inside a Storybook, and that a mode can't set the timezone, locale or colour scheme.

[6]: https://github.com/visual-check/visual-check/issues/6
[25]: https://github.com/visual-check/visual-check/issues/25
[35]: https://github.com/visual-check/visual-check/issues/35
[37]: https://github.com/visual-check/visual-check/issues/37
[38]: https://github.com/visual-check/visual-check/issues/38
[46]: https://github.com/visual-check/visual-check/issues/46
[47]: https://github.com/visual-check/visual-check/issues/47
[48]: https://github.com/visual-check/visual-check/issues/48
[177]: https://github.com/visual-check/visual-check/issues/177
[195]: https://github.com/visual-check/visual-check/issues/195
