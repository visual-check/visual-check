<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo/logo-horizontal-dark.svg">
    <img alt="visual-check" src="assets/logo/logo-horizontal.svg" height="48">
  </picture>
</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@visual-check/cli"><img alt="The latest version of @visual-check/cli on npm" src="https://img.shields.io/npm/v/@visual-check/cli?label=%40visual-check%2Fcli"></a>
  <a href="https://github.com/visual-check/visual-check/actions/workflows/ci.yml?query=branch%3Amain"><img alt="CI on main" src="https://github.com/visual-check/visual-check/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/visual-check/visual-check/actions/workflows/nightly.yml?query=event%3Aschedule"><img alt="The nightly checks" src="https://github.com/visual-check/visual-check/actions/workflows/nightly.yml/badge.svg?event=schedule"></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/github/license/visual-check/visual-check"></a>
</p>

visual-check is free, open-source visual regression testing for Storybook. A one-line change to a shared component can change how dozens of screens in your app look, and code review shows only the code. visual-check snapshots every story in your Storybook, compares each snapshot with the image you approved, and shows you exactly what changed.

It runs on your computer and in your own CI, and you can use it without signing up for a service or paying for each snapshot. The images you approve are files in your repository, so a pull request shows a changed image next to the code that changed it. If your stories are already set up for Chromatic, Loki or Lost Pixel, [the migration guides](#coming-from-another-tool) show how to bring those settings with you.

<table>
  <tr>
    <th>Baseline</th>
    <th>Snapshot</th>
    <th>Diff</th>
  </tr>
  <tr>
    <td><img src="apps/docs/public/landing/button-default.baseline.png" width="152" height="74" alt="The Button story's baseline: a dark button that says Get started."></td>
    <td><img src="apps/docs/public/landing/button-default.snapshot.png" width="152" height="74" alt="The Button story's snapshot: the same button, a little wider and shorter."></td>
    <td><img src="apps/docs/public/landing/button-default.diff.png" width="152" height="74" alt="The diff image, with the pixels that changed in magenta."></td>
  </tr>
</table>

The default Button's padding went from 10 by 16 pixels to 8 by 20, so 1,358 of the story's pixels changed, while its tolerance allows 20. The check fails, and its report holds these three images.

## Quick start

You need Node.js 22.17 or later, Storybook 9.1 or later, and Docker, which visual-check runs its browser in by default. Set visual-check up in your project with:

```sh
npx @visual-check/cli init
```

`init` finds the Storybooks in your workspace, sets up the ones you choose, installs visual-check's packages and adds the `visual:update` and `visual:check` scripts. visual-check connects to a Storybook that is already running, so start Storybook with its usual command and keep it running. Then, in another terminal, run:

```sh
npm run visual:update
npm run visual:check
```

`visual:update` writes the first baselines, which you commit with your code. `visual:check` snapshots the stories your changes can affect and compares each one with its baseline.

A run exits with 0 when every snapshot passes, 1 when a snapshot differs from its baseline or a story is broken, and 2 when visual-check itself, the config or the environment fails. It writes a report to `.visual-check/report/`, with the baseline, the snapshot and a diff image for each snapshot that differs. [Getting started](https://visual-check.vercel.app/docs/getting-started) walks through the first run, and [CI](https://visual-check.vercel.app/docs/ci) sets up the [GitHub Action](https://github.com/visual-check/action), which links the report from the failed check.

## What it does

- On your machine, visual-check checks only the [stories your changes can affect](https://visual-check.vercel.app/docs/affected-stories). In CI it checks every story, and `--shard` splits a large Storybook across several jobs.
- Every story renders in the same pinned build of Chromium, inside a Linux container on every machine, so a baseline written on your laptop matches a snapshot taken in CI. [Platforms and Docker](https://visual-check.vercel.app/docs/platforms-and-docker) lists the Docker runtimes that work on macOS, Windows and Linux.
- Before each snapshot, visual-check waits for the story's fonts and images. [Animations](https://visual-check.vercel.app/docs/animations) are captured at their last frame and looping ones at their first, and you can mask parts that change on their own, such as a clock. A snapshot that matches its baseline only on a retry passes and is reported as [flaky](https://visual-check.vercel.app/docs/flaky-snapshots).
- By default a snapshot passes when no more than 20 of its pixels changed colour, which lets through the few pixels of noise between runs. [Tolerance](https://visual-check.vercel.app/docs/tolerance) explains how a changed pixel is counted.
- A story can list [modes](https://visual-check.vercel.app/docs/modes), such as a dark theme or a phone's screen, and gets one more snapshot for each mode it lists.
- The [Storybook addon](https://visual-check.vercel.app/docs/storybook-addon) adds a panel to Storybook that checks the story you're looking at against its baselines, or rewrites them.
- `init` offers to install an [agent skill](https://visual-check.vercel.app/docs/agent-skill) that tells a coding agent, such as Claude Code, Codex or Cursor, when to run visual-check and how to read its report. The agent gives you the paths of the images, and you judge whether a change was intended.

## Supported Storybooks

visual-check supports Storybook 9.1, 10 and 11. It captures each story on the page where Storybook renders it, so it works with any framework Storybook supports, such as React, Vue, Angular, Svelte, Solid or plain HTML, and with npm, pnpm, Yarn or Bun. The Storybook addon needs Storybook 10. [Supported Storybooks](https://visual-check.vercel.app/docs/supported-storybooks) explains when a version is dropped.

Every night, and before every release, CI runs visual-check against the open-source Storybooks in [visual-check/test-apps](https://github.com/visual-check/test-apps), such as Primer, Carbon and Mantine.

## Coming from another tool

If your stories already set parameters for Chromatic, Loki or Lost Pixel, those parameters hold decisions visual-check needs too, such as which stories to leave out and which ones need time before the capture. Each guide maps those parameters to visual-check's options:

- [Coming from Chromatic](https://visual-check.vercel.app/docs/chromatic)
- [Coming from Loki](https://visual-check.vercel.app/docs/loki)
- [Coming from Lost Pixel](https://visual-check.vercel.app/docs/lost-pixel)

## Status

visual-check hasn't reached 1.0 yet. Until it does, a release with a breaking change bumps the minor version, such as 0.2 to 0.3, and every other release bumps the patch. Each package's changelog lists what changed in each release: [`@visual-check/cli`](packages/cli/CHANGELOG.md), [`@visual-check/storybook`](packages/storybook/CHANGELOG.md) and [`@visual-check/storybook-addon`](packages/storybook-addon/CHANGELOG.md).

## Packages

| Package                                                     | What it holds                                                                                                |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [`@visual-check/cli`](packages/cli)                         | The `visual-check` command: `init`, `update` and `test`.                                                     |
| [`@visual-check/storybook`](packages/storybook)             | The `visualCheck(...)` helper that sets visual-check's options on stories, and the helpers for grid stories. |
| [`@visual-check/storybook-addon`](packages/storybook-addon) | A Storybook panel that checks or updates the story you're looking at.                                        |
| [`@visual-check/chromium`](packages/chromium)               | The exact Chromium build and container image visual-check renders with.                                      |

`apps/docs` is the docs site, and `test-storybooks/` holds the Storybooks that CI tests the packages against.

## Getting help

The [docs](https://visual-check.vercel.app/docs) answer most questions. To ask one they don't, start a discussion in [Q&A](https://github.com/visual-check/visual-check/discussions/categories/q-a). To report a bug or suggest a feature, [open an issue](https://github.com/visual-check/visual-check/issues/new/choose). To report a security vulnerability, follow [SECURITY.md](SECURITY.md) instead, so the details stay private until there's a fix.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) explains how to set up the repo, run the checks and write commit messages that the release tooling can read.

## Licence

[MIT](LICENSE)
