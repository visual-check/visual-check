# Report and output

Part of the [v1 PRD](README.md). Terms come from the [glossary](../../GLOSSARY.md).

Every `test` and `update` leaves a report folder: one JSON document and the images of every snapshot that didn't plainly pass, or for `update` of every broken story. There's no HTML report, in v1 or later. Reviewing in a browser is the job of the UI planned for after v1.

## The report folder

- **Place:** `<config folder>/.visual-check/report/`, fixed in v1. In a monorepo that's the workspace root, so one report covers every Storybook of the run.
- **Contents:**
  - `report.json`, the same document `--reporter json` prints;
  - `images/<storybook>/<key>.baseline.png`, `.snapshot.png` and `.diff.png` for every listed snapshot, and `.compared.png` for an `update` broken story whose captures disagreed.
- A snapshot is stored exactly as the browser returned it.
- Image paths in the JSON are relative to the folder, so it uploads as one artifact.
- It's the only place a CLI run writes snapshots and visual diffs.

When it's written:

- Every `test` and `update` replaces the whole folder: passing runs, `test --consistency` and every shard included. An old failing report never lingers.
- On exit 2 it holds the error and no results.
- With no config found, nothing is written. Neither is it for an `update` refused in CI.
- Nothing opens and no server starts. The run's last line is the report's path.

## What the report lists

- Snapshots that differ beyond tolerance, with baseline, snapshot and visual diff.
- Broken stories, with their reason and details.
- Missing baselines, with no image, because `test` never captures them.
- Orphans, with their baseline.
- Flaky snapshots, with the first attempt's images.
- Snapshots with page errors or stale expected page errors, even when they passed.
- In `test`, snapshots with real network requests, even when they passed.

Other plain passes are only counted. A passed entry has the same shape, so a later tool can list every snapshot without a new report version.

A broken story also carries:

- an image of the page at the moment it broke, when the page still shows something. A crash and a too-tall capture have none;
- its details: the URL it navigated to, `play`'s message and first stack lines, the timeout and where it was set, the size, the font faces still pending, a grid's width and the viewport's, how far content the capture would cut reaches past each side with the capture area and the viewport's width, or a stories file's load error.

Console messages:

- The in-page script collects them from document start: all levels, uncaught errors and unhandled rejections included.
- Each listed entry that was captured keeps the last 50, each cut to 500 characters. They come from the attempt whose images are listed, and they survive a story that navigates away.
- They never fail a run.

Page errors ([Per-story options](07-per-story-options.md#page-errors)):

- Each listed entry holds its snapshot's page errors that no expected page error matches, from every load of it in the run, each once, in the order first seen. A page keeps its first 50, in a list of their own, so console messages never push one out.
- Each has its kind, its text (the message, cut to 500 characters, or the load's URL), a load's network error or HTTP status, and its severity: `fail` or `warn`, by the snapshot's `pageErrors`.
- The entry also lists the story's stale expected page errors, as written.
- A page error with severity `fail` makes `test` exit 1, whatever the snapshot's status. One with `warn`, and a stale entry, never fail a run, and `update` never fails on page errors.
- `update`'s document lists written and broken snapshots that have them. A kept baseline has no entry, so its page errors show only in `update`'s end text.

Real network requests ([Per-story options](07-per-story-options.md#real-network-requests)):

- In `test`, each entry holds the hosts its snapshot's pages sent real network requests to, from every load of it in the run, each once, in the order first seen, apart from those `silenceHosts` matches. None when its `realRequests` is `'off'`, the default.
- Each has its host, with its port when it isn't the scheme's default, and its severity: `fail` or `warn`, by the snapshot's `realRequests`.
- A host with severity `fail` makes `test` exit 1, whatever the snapshot's status. One with `warn` never fails a run.
- `update`'s entries keep their own `realRequestHosts`, whatever `realRequests` says.

## The JSON document

One minified document. Paths use `/` on every OS.

Top level:

| Field             | Holds                                                                                                                                                           |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `version`         | A whole number, starting at 1                                                                                                                                   |
| `visualCheck`     | The CLI's version                                                                                                                                               |
| `command`         | `"test"` or `"update"`                                                                                                                                          |
| `consistencyOnly` | `true` for `test --consistency`                                                                                                                                 |
| `exitCode`        |                                                                                                                                                                 |
| `shard`           | `{ index, total }`, or `null`                                                                                                                                   |
| `selection`       | How stories were picked: `{ by, base, changedFiles, fallback }`, where `by` is `"affected"`, `"all"` or `"filter"` ([Affected stories](11-affected-stories.md)) |
| `reportDir`       | Relative to the config folder, or `null` when the folder isn't written: no config found, or the folder itself failed                                            |
| `storybooks`      | `[{ name, url }]`. In a local affected run, only its required Storybooks ([Affected stories](11-affected-stories.md#required-storybooks))                       |
| `excluded`        | `[{ storybook, importPath, stories }]`: each stories file a Storybook's `exclude` leaves out, with how many stories it holds. Empty on exit 2                   |
| `counts`          | For `test`: `{ passed, flaky, differs, broken, missing, orphan }`. For `update`: `{ written, deleted, kept, broken, flaky }`                                    |
| `snapshots`       | The entries                                                                                                                                                     |
| `hints`           | The hints on the whole run: `[{ kind: "timeouts", timedOut, workers, suggestedWorkers, files: [{ storybook, importPath, timedOut }], message }]`                |
| `warnings`        | From `update`: `{ kind: "real-requests" \| "remote-content", host, stories, message }`                                                                          |
| `error`           | On exit 2: `{ message, storybooks: [{ name, url }] }`. Otherwise `null`                                                                                         |

Each entry:

| Field                                    | Holds                                                                                                                                                                                                                                                                                                |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `storybook`                              | The Storybook's name                                                                                                                                                                                                                                                                                 |
| `id`                                     | The snapshot's key, unique within a Storybook                                                                                                                                                                                                                                                        |
| `kind`                                   | `"story"`, the only value in v1                                                                                                                                                                                                                                                                      |
| `story`, `importPath`                    | The story's ID and its stories file                                                                                                                                                                                                                                                                  |
| `mode`                                   | `null` for the default capture                                                                                                                                                                                                                                                                       |
| `status`                                 | For `test`: `passed`, `differs`, `broken`, `missing`, `orphan`. For `update`: `written`, `deleted`, `broken`                                                                                                                                                                                         |
| `reason`                                 | For `differs`: `pixels` or `size`. For `broken`: a code from [Readiness and stability](06-readiness-and-stability.md). For `written`: `missing` or `differs`                                                                                                                                         |
| `message`                                | One line for people                                                                                                                                                                                                                                                                                  |
| `flaky`                                  | `true` when it passed on a retry, or in `update` when another load decided                                                                                                                                                                                                                           |
| `attempts`                               | How many captures it took                                                                                                                                                                                                                                                                            |
| `pixels`                                 | `{ differ, allowed, budget, scale }`, with `budget` as written: `20` or `"0.1%"`                                                                                                                                                                                                                     |
| `size`                                   | `null`, or `{ baseline: [w, h], snapshot: [w, h] }` on a size difference                                                                                                                                                                                                                             |
| `details`                                | `null`, a broken story's details, or in `test` the first attempt's for a flaky pass after a `play` that threw                                                                                                                                                                                        |
| `hints`                                  | `[{ kind: "remote-content", hosts, message }]` or `[{ kind: "failed-loads", files: [{ url, error }], message }]`                                                                                                                                                                                     |
| `console`                                | `[{ level, text }]`                                                                                                                                                                                                                                                                                  |
| `pageErrors`                             | `[{ kind, text, loadError, severity }]`, with `kind` one of `console.error`, `error`, `unhandledrejection` and `load`, `loadError` only on a load, such as `HTTP 404` or `net::ERR_EMPTY_RESPONSE`, and `severity` `fail` or `warn`. Empty for an orphan, a deleted baseline and `pageErrors: 'off'` |
| `staleExpectedPageErrors`                | The story's own expected page errors that matched none of its page errors, as written: a string as JSON, `"Failed to fetch"`, and a regular expression as its literal, `/timeout/i`. Empty for a broken snapshot, an orphan and a deleted baseline                                                   |
| `baseline`                               | The baseline's path, relative to the config folder                                                                                                                                                                                                                                                   |
| `images`                                 | `{ baseline, snapshot, diff, compared }`, relative to the report folder. A broken story's image is `images.snapshot`. `compared` is the capture the snapshot was compared with, for an `update` broken story whose captures disagreed, and `null` everywhere else                                    |
| `realRequests`                           | In `test` only: `[{ host, severity }]`, with `severity` `fail` or `warn`. Empty for an orphan                                                                                                                                                                                                        |
| `realRequestHosts`, `remoteContentHosts` | In `update` only                                                                                                                                                                                                                                                                                     |

Rules:

- There's no `browser` field in v1.
- An entry is identified by `storybook`, `id` and `kind` together. That leaves room for capture outside Storybook to add a new `kind`.
- In a consistency-only report, each story of a stories file that failed to load is a `broken` entry with `load-failed`.
- On exit 2, `error` names the unreachable Storybooks and their URLs. The agent skill depends on that.
- The types are exported from `@visual-check/cli`.

### Versioning

- Additive changes don't bump `version`: new fields, and new `reason`, hint, warning or `kind` values. Readers ignore what they don't know.
- Every entry, hint and warning carries a `message` for people.
- Removing or renaming a field, changing what a field means, or adding a `status` value bumps `version`. That only happens in a CLI major.

## Reporters

| Reporter | For                                | Output                                         |
| -------- | ---------------------------------- | ---------------------------------------------- |
| `live`   | A terminal. The default with a TTY | One progress line, and failures as they happen |
| `log`    | CI. Chosen with `CI` set or no TTY | One line per snapshot, append-only             |
| `json`   | Tools and the agent skill          | The JSON document on stdout at exit            |

### Header

- `visual-check <version> · <command> · <n> snapshots · <w> workers`.
- A shard's header shows its own share: `visual-check 0.1.0 · test · shard 2/4 · 12 stories files · 251 snapshots · 2 workers`.

### `log`

One line per snapshot as it finishes:

- `✓ web  button--primary  142 ms` for a pass;
- `✗ web  button--primary  dark  differs: 84 differ, 80 allowed (20 at scale 2)` for a visual diff;
- `! web  checkout--flow  broken: The story navigated away to /categories/burgers. Await the new page before clicking.` for a broken story.

### `live`

- It's built on a terminal UI library such as Ink, loaded only for `live`.
- One progress line shows done and total, workers and elapsed time. It's fed by the engine's progress stream: the planned snapshots first, then each snapshot's start and result.
- `✗` and `!` lines print above it as they happen. Passes print nothing.

### The end of every `test`

Both `log` and `live` end with the same block:

1. `── N failures ──`, then for each failure: the Storybook, story and mode, then `differs: …` or `broken: …`. A visual diff adds its `diff:` path and any `hint:`. A broken story adds up to 5 console error and warning lines.
2. The snapshots with page errors or stale expected page errors, whatever their status, under a heading that counts them and says how many fail the run.
3. The snapshots with real network requests, whatever their status, under a heading that counts them and says how many fail the run, such as `── 2 snapshots with real network requests, 1 of which fails the run ──`.
4. The flaky snapshots, by name.
5. The run's hints, one `hint: <message>` line each.
6. The counts, for example `248 passed (2 flaky) · 1 differs · 1 broken · 3m 12s`.
7. `Report: .visual-check/report/report.json`.

- A failure is its name line, `web  button--primary  dark`, then lines indented two spaces: `differs: <message>`, `broken: <message>`, `missing: no baseline yet; …` or `orphan: no story calls for <path>; …`, then `diff: <path>`, one `hint: <message>` per hint, and a broken story's last 5 `console error:` and `console warn:` messages, each by its first line. Failures follow the report's order. Paths are relative to the folder the CLI runs in.
- A snapshot with page errors is its name line, then lines indented two spaces: its first 5 page errors, such as `page error (fail): failed load http://127.0.0.1:6006/api/orders · HTTP 500` or `page error (warn): console.error Could not load orders`, each by its first line, how many more it has, then one `stale expected page error: /timeout/i` per stale entry.
- A snapshot with real network requests is its name line, then lines indented two spaces: its first 5 hosts, such as `real network request (fail): api.example.com`, then how many more it has.
- Durations read `142 ms` under a second, `12.3s` under a minute, then `3m 12s`.
- `test --consistency` and a CI `test` stopped by its consistency check print the consistency output instead, with no block. A run that exits 2 gets none either.

`update` ends with its own block ([Baselines and update](10-baselines-and-update.md)), then the run's hints, then the report line. Each broken snapshot is `broken <name>`, then indented two spaces its `diff:` path, or its `snapshot:` path when it has no visual diff. It lists page errors the same way, for written, kept and broken snapshots, and shows one that would fail `test` as `fails test`.

## Hints and warnings

- **Remote content:** a failure that differs only inside remote content carries a hint that names the hosts, shows the mask line and links the docs page.
- **Failed loads:** a broken story whose page couldn't load Storybook's files carries a hint about the server, linking the CI docs page.
- **Many timeouts:** when the first attempts of at least 5 snapshots time out, flaky passes that recovered on a retry included, they're at least 3% of the snapshots that finished, and more than one worker captured, the run carries a `timeouts` hint. Counting first attempts keeps the sign of overload visible when retries recover the stories ([#338](https://github.com/visual-check/visual-check/issues/338)). The hint says how many timed out out of how many, names the 3 stories files with the most timeouts, says that with that many workers each page likely got too little of the machine, and suggests `--workers` at half the run's, rounded down, first, then a larger `readyTimeout` in those files' meta. Each story's own `timeout` message can't see load, so without the hint a user raises `readyTimeout` for every story ([#337](https://github.com/visual-check/visual-check/issues/337)). It's a hint and never changes the exit code.
- **No changed files:** a hint about `--all`.
- **Storybooks left out:** in a local affected run, a note after the header names the Storybooks no changed file reaches, which the run never reaches ([Affected stories](11-affected-stories.md#required-storybooks)).
- **Selection couldn't be worked out:** a warning that every story was selected.
- **Browser exited mid-run:** the run's stderr says so, says that visual-check relaunches it once for the rest of the run (or that no story left needed it), and prints the browser's last output. On exit 2 it comes before the stop message.
- **Storybook's test path is off:** one warning per Storybook at the end of the run.
- **`update`'s warnings** are in [Baselines and update](10-baselines-and-update.md).

## GitHub step summary

- The CLI writes it whenever `GITHUB_STEP_SUMMARY` is set, under any reporter. It works from a plain `run:` step, the Action and the reusable workflow alike.
- It holds the shard, the counts, the flaky snapshots, the page errors, `test`'s real network requests and a table of failures: Storybook, story, mode, status and message. The table is cut to stay under GitHub's 1 MiB per step.
- Layout: a heading with the version, command and shard, the counts, a `**Hint:**` paragraph for each of the run's hints, up to 100 flaky snapshots, then a **Page errors** block when any snapshot has page errors or stale expected page errors: how many, in `test` how many fail the run, and the first 5 such snapshots, each with its first page error. Then, in `test`, a **Real network requests** block when any snapshot has one: how many, how many fail the run, and the first 5 such snapshots, each with its first 3 hosts. Then, in a `test` with a snapshot that differs, a missing baseline or an orphan, how to update the baselines locally, then the table. A cut table keeps its first rows and ends with a note counting the rest. 1 KiB stays free for the Action's artifact link.
- The update note names the root script whose command is exactly `visual-check update`, else `visual-check update`, and says Docker must be up unless the platform is `host`.
- A summary that can't be written adds a warning on stderr and never changes the exit code.
- On a `test` or `update` run's exit 2, once the command line names one, it holds the error.
- It has no images, because a summary only shows images from public URLs.
- v1 writes no `::error` annotations.

## Kept addable

For the UI planned after v1 ([UI to run, watch and review][49]), v1 already provides:

- the versioned JSON, the passed entry's shape and each entry's baseline path;
- snapshots' exact bytes, which a later approval can commit as baselines;
- console messages and broken stories' images;
- the engine's progress stream.

## Sources

- [Failure report format][39], [CLI commands and output][17], [Sharding across CI jobs][27], [Remote content that differs between machines][35], [Visual diff rules: size, anti-aliasing and pixel budget][43], [Reading per-story options][46], [Playwright peer dependency and Chromium version][45], [GitHub Action design][40].
- Decided while writing this PRD: no `browser` field, the `selection` field, the `flaky` and `attempts` fields and the flaky counts, the remaining field names and the header line.

[17]: https://github.com/visual-check/visual-check/issues/17
[27]: https://github.com/visual-check/visual-check/issues/27
[35]: https://github.com/visual-check/visual-check/issues/35
[39]: https://github.com/visual-check/visual-check/issues/39
[40]: https://github.com/visual-check/visual-check/issues/40
[43]: https://github.com/visual-check/visual-check/issues/43
[45]: https://github.com/visual-check/visual-check/issues/45
[46]: https://github.com/visual-check/visual-check/issues/46
[49]: https://github.com/visual-check/visual-check/issues/49
