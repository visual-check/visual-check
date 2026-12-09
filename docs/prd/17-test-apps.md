# Test apps

Part of the [v1 PRD](README.md). Terms come from the [glossary](../../GLOSSARY.md).

The public repo `visual-check/test-apps` proves that the packages about to be published install and run in real projects: different Storybook versions, package managers and repo layouts. Behaviour that real projects don't contain is tested in this repo's own Storybooks ([CI for this repo](18-repo-ci.md)).

## The apps

| App                                                                               | Storybook                      | Shape                                                              | Package manager | Stories   |
| --------------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------ | --------------- | --------- |
| [storybookjs/react-inspector](https://github.com/storybookjs/react-inspector)     | 9.1                            | Single repo                                                        | Yarn 4          | About 76  |
| [freeCodeCamp/ui](https://github.com/freeCodeCamp/ui)                             | 10.6                           | Single repo                                                        | pnpm            | 112       |
| [clauderic/dnd-kit](https://github.com/clauderic/dnd-kit)                         | 9.1                            | Monorepo with 5 Storybooks                                         | Bun             | About 111 |
| `sb11`                                                                            | 11.0                           | A copy of the Storybook 10 app, upgraded                           | pnpm            | 112       |
| [mantinedev/mantine](https://github.com/mantinedev/mantine)                       | 10.6, Next.js on Webpack       | Monorepo with its Storybook at the root                            | Yarn 4          | 1,810     |
| [spartan-ng/spartan](https://github.com/spartan-ng/spartan)                       | 10.4, Angular on Webpack       | Nx workspace, Storybook in a project folder with no `package.json` | pnpm            | 259       |
| [primer/react](https://github.com/primer/react)                                   | 11.0.0-beta.5 with addon-a11y  | npm workspace run by Turbo                                         | npm             | 1,207     |
| [carbon-design-system/carbon](https://github.com/carbon-design-system/carbon)     | 10.6, React and web components | Monorepo with 2 Storybooks, one of them Lit web components         | Yarn 4.10       | 993       |
| [podman-desktop/podman-desktop](https://github.com/podman-desktop/podman-desktop) | 10.6, Svelte 5 with Svelte CSF | pnpm workspace, stories import a `svelte-package` library          | pnpm 12         | 105       |

- react-inspector, freeCodeCamp/ui, dnd-kit, mantine, spartan, primer/react, carbon and podman-desktop are real open-source projects, each copied at a pinned commit, with every story and no filters, apart from any stories they disable. They're MIT, BSD-3 or Apache-2.0, so their baselines can be committed.
- mantine is the exception to every story: its copy narrows its `stories` globs to `@mantine/core` and its core demos, about 1,800 of its 3,841 stories, and says so in its `UPSTREAM.md`. The whole Storybook would make the repo about 25 times its size in baselines and add about 60 runner minutes to every PR here. It's the first Next.js app, the first Webpack build and the first Storybook at the root of a monorepo, and none of that depends on how many stories run.
- `sb11` exists so visual-check was ready when Storybook 11 turned stable. It ran 11's prereleases until then. It now runs a pinned stable release, which Renovate bumps.
- primer/react is the only npm app, and the only real project on Storybook 11. Its prerelease stays at the pinned commit's; Renovate doesn't bump it. With 1,202 snapshots it's the biggest app that runs every story, about 27 MB of baselines and 10 runner minutes per run in 3 shards. Its Storybook has addon-a11y, and its copy keeps none of the field trial's workarounds, so it guards the fixes for Spinner's negative `animation-delay` (#263), Storybook 11's test path (#264) and addon-a11y's scan before each capture (#266).
- carbon is the only app with web components: its web components Storybook renders Lit elements in shadow DOM, next to a React Storybook in the same config, and its run shards across both. With 992 snapshots it's about 20 MB of baselines. Its job builds carbon's 37 packages before the Storybooks, in the consistency job and in each shard, which adds about 6 minutes to the test apps' time and about 30 runner minutes to each of their runs. Its Storybooks have IBM's `storybook-addon-accessibility-checker`, a fork of addon-a11y. Its copy drops the field trial's workarounds, so it guards the fixes for the accessibility checker's scan before each capture (#266), installing on Yarn before 4.17.1 (#275) and a cross-origin frame that's still loading (#277).
- podman-desktop is the only app with `.stories.svelte` files (`@storybook/addon-svelte-csf`), and the only one whose stories import a `svelte-package` library from the same workspace, through its `dist`. Each story runs in its default light theme and three more theme modes from `@storybook/addon-themes`: 420 snapshots, about 39 s of capture in one job. Its copy leaves out the website's images and videos, 214 MB that no story reaches. Its job adds an affected run after a change to the library's source, which must select the stories it changes (#280) ([Affected stories](11-affected-stories.md)).
- visual-check comes set up in each app: the config, the per-Storybook files and the baselines are committed. `init` doesn't run here. spartan's setup is what `init` writes, so its runs check the config `init` gives an Nx executor-started Storybook.
- Baselines are written once on Linux amd64 and checked on both OSes. They're rewritten only for a browser bump ([Release process](19-release.md)).
- A story that breaks, or doesn't render the same way twice, is disabled with `disable: true` in its options ([Per-story options](07-per-story-options.md)) in that app's copy, and the app lists it with its reason.
- The monorepo installs with Bun, the one package manager here that `init` doesn't test ([Config and init](03-config-and-init.md)).
- react-inspector's copy pins Yarn 4.17.1, and carbon's pins 4.10.3, from before Yarn's built-in TypeScript patch fits TypeScript 7 ([Config and init](03-config-and-init.md)).
- The monorepo's five Storybooks each get their own port from the app's config.
- spartan is the only Angular app: an Nx executor target starts its Storybook from the workspace root, and its Tailwind global styles reach Storybook through the Angular builder's `styles` option. Its job adds an affected run after a change to a stylesheet those styles import, which must select the stories it changes ([Affected stories](11-affected-stories.md)).
- No app renders the grid. The monorepo's Vue Storybook is the test apps' only Vue. Besides podman-desktop, only the monorepo has a Svelte Storybook, with stories in TypeScript.

## A run

1. Pack `@visual-check/cli`, `@visual-check/storybook` and `@visual-check/storybook-addon` once, from one commit.
2. In each app, install those files with the app's package manager. The addon goes into the app on Storybook 10.
3. Build and serve each Storybook.
4. Run `test` against the committed baselines, through the Action and the reusable workflow. Four runs are sharded, freeCodeCamp/ui's, mantine's, primer/react's and carbon's, each with its consistency job. The run from inside a WSL distro is a plain step, because a composite Action can't run there.

- The browser package comes from npm at the newest version in the CLI's range. In a browser bump's run, its packed file is what's under test.
- Images are compared on that newest browser package only.

## Jobs

| Runner         | Runs                                                                                                                                           |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `ubuntu-24.04` | Every app. One app also runs from a `node` job container with the `docker` CLI added, which tests the browser joining that container's network |
| `windows-2025` | One app, from inside a WSL distro, with Docker Engine installed in the distro                                                                  |

- There are no macOS jobs here.
- No job installs Docker Desktop. Its install hung the Windows runner in about 1 job in 40, past every timeout, so Docker Desktop on Windows is a check by hand ([Release process](19-release.md)).

## When they run

- **On release-please's PR,** through test-apps' reusable workflow, which must pass before the PR merges and anything is tagged. On any other PR of this repo the job is skipped, and the check main requires passes.
- **Nightly, on main,** with main's packed packages, so breakage shows between releases. A failed run opens an issue, or comments on the one still open.
- **Before every publish.** The release workflow packs the files, runs the test apps on them, and publishes those same files only when every job passes ([Release process](19-release.md)).
- **On test-apps' own PRs and main,** through its own CI, so a new app proves itself on its PR.
- **On every browser bump's PR,** with the new browser package and the image merging publishes. When the bump moves pixels, they run from the test-apps branch named like the bump's: the reusable workflow checks out a branch named like the caller's when there is one.

## What this covers for other areas

- The Action and the reusable workflow, which every run goes through ([GitHub Action](14-github-action.md)).
- Node inside WSL with Docker Engine in the distro ([Browser and platform](05-browser-and-platform.md)).
- Several Storybooks in one config, which the migration target doesn't exercise.

## Sources

- [Test apps repo][34], [Windows and macOS on GitHub Actions][33], [Container runtimes on Windows][36], [GitHub Action design][40], [Playwright peer dependency and Chromium version][45], [Combined snapshots and network paths in v1][47], [Storybook 9 floor and Storybook 11][48], [Cartesian stories helper][50].
- Decided while writing this PRD: the `sb11` app on a prerelease, Windows through WSL only, which packages are packed, visual-check set up ahead in each app, and runs going through the Action.
- Decided in the mantine field trial (#227) and its triage (#243): mantine joins, with `@mantine/core`'s stories only.
- Decided in the spartan field trial (#228) and its triage (#248): spartan joins, with every story, its config as `init` writes it, and an affected run after a global stylesheet change.
- Decided in the primer/react field trial (#229) and its triage (#268): primer/react joins, with every story and no workarounds for the bugs the trial found.
- Decided in the carbon field trial (#230) and its triage (#290): carbon joins, with every story in both Storybooks and no workarounds for the bugs the trial found, though each of its jobs builds it.
- Decided in the podman-desktop field trial (#231) and its triage (#356): podman-desktop joins, with every story in 4 theme modes, and an affected run after a change to its `svelte-package` library.
- Decided while scoping the carbon field trial (#290) and building it (#318): carbon's build made running every app on every PR too slow, so the test apps move off ordinary PRs to release-please's PR, with a nightly run on main. release-please opens its PR as a GitHub App so CI runs on it.
- Decided while building the browser package release (#95): the reusable workflow checks out the test-apps branch named like the caller's when one exists, and passes it to the Action's reusable workflow through its `ref` input. Update baselines takes `visual-check-ref`, the visual-check branch whose packages and image it runs.
- Decided when Storybook 11 turned stable (#100): `sb11` and this repo's Storybook 11 test Storybooks move to 11.0.3, and the adapter's reading of 11 needed no change.

[33]: https://github.com/visual-check/visual-check/issues/33
[34]: https://github.com/visual-check/visual-check/issues/34
[36]: https://github.com/visual-check/visual-check/issues/36
[40]: https://github.com/visual-check/visual-check/issues/40
[45]: https://github.com/visual-check/visual-check/issues/45
[47]: https://github.com/visual-check/visual-check/issues/47
[48]: https://github.com/visual-check/visual-check/issues/48
[50]: https://github.com/visual-check/visual-check/issues/50
