# Docs site

Part of the [v1 PRD](README.md). Terms come from the [glossary](../../GLOSSARY.md).

One Next.js app in this repo holds the landing page and the docs. It's built last, once the behaviour it describes exists. It also holds the clean examples for users, so there are no separate example repos.

## Setup

- A private workspace package in this repo: one Next.js app with Fumadocs.
- The home page (`/`) is the landing page. The docs live under `/docs`.
- Hosted on Vercel, on Vercel's free domain for now. The owner sets up the Vercel project.
- The live site updates on each release, so it never describes unreleased behaviour. Each PR gets a preview.
- The CLI links to docs pages from the remote-content hint, `update`'s warnings and `init`'s closing message. It builds every link from one base address plus `/docs`, set when the Vercel project exists. If the site moves to its own domain later, the old address redirects.
- The logo is in `assets/logo/`.
- Examples use the `visualCheck(...)` helper. Hand-written `parameters.visualCheck` objects aren't shown.
- The docs never show branching on `process.env` in the config.

## Design system

- The site is built on the [visual-check design system](https://claude.ai/artifact/9DqMk3oeC9YBTBFYTE8218), with Tailwind CSS and shadcn/ui. Its README is the brand book: colours in a light and a dark theme (navy since [#218][218]), type, spacing, radii, the register shadow, motion and the components.
- The design system is the source of truth. A change starts there, and its `tokens.css` and fonts are copied unchanged into `packages/design-system/src/styles/`, the private package `@visual-check/design-system` that the app imports.
- Tokens are the only source of values. Tailwind's default scales are off, and shadcn's and Fumadocs' variables point at the tokens. No arbitrary Tailwind values, colour literals or raw lengths in components or pages; a missing value becomes a token in the design system first.
- Every shadcn component is restyled to its design-system spec before it's used, and is done when it looks the same as its preview in both themes. A component the system doesn't have is designed there first.
- A `DESIGN.md` in the app holds the rules for adding a component or a page, and the root `AGENTS.md` links to it.
- A check in `@visual-check/repo-checks` fails on ad-hoc values in the app.

## Docs pages

All under `/docs`.

**Sidebar and table of contents**

- Two tabs at the top of the sidebar, Guides and Reference, link to each tab's first page, `/docs/getting-started` and `/docs/config`. The docs have no index page: `/docs` redirects to Getting started. A pill slides to the current tab, and the list of pages below changes without animating. Previous and next links stay inside a tab.
- Guides starts with Getting started, with no heading above it. Its other pages sit in groups under headings:
  - Write stories: Modes, Full page and element, Grid stories, Animations, The wait hook, Coming from Chromatic, Coming from Lost Pixel, Coming from Loki and Coming from addon-vitest;
  - Keep snapshots stable: Remote content, Flaky snapshots and Broken stories;
  - Review changes: Tolerance and Baselines;
  - Run in CI: CI, and Platforms and Docker;
  - Tools: Storybook addon and Agent skill.
- Reference lists Config, Story options, JSON reference, Supported Storybooks, Browser and Security, with no headings.
- A group's heading is ink and isn't a link. Its pages hang from it on a line, and the current page draws its piece of the line in cyan.
- Pages keep their addresses, `/docs/<slug>`.
- On wide screens the table of contents marks the current heading with the brand's two plates on a left rail. The plates sit in register at rest and move off register on their way to a new heading. Nothing is marked until a heading is in view. On tablets and phones a cyan line marks the current heading.
- Under reduced motion the pill and the plates move without animating.

**Getting started**

- Install and `init`, then `update`, then `test`.
- Linters and visual-check's own files. Biome lints the agent skill's runner script, and Fallow reports `visual-check.config.ts`, and maybe the runner script, as unused. The page shows the exclusions, and says the skill's files are rewritten on every upgrade, so they aren't to be reformatted:
  - Biome: `"!.agents/skills/visual-check"` and `"!.claude/skills/visual-check"` (the copy on Windows) added to `files.includes`;
  - Fallow: `"supportEntry": ["visual-check.config.ts"]`, which keeps the config's import of `@visual-check/cli` counted, and `"ignorePatterns": [".agents/skills/visual-check/**", ".claude/skills/visual-check/**"]`.
- Jest in CommonJS mode. `@visual-check/storybook` ships ES modules only, as Storybook 10 does, so Jest has to transform it. Add `@visual-check` to the `transformIgnorePatterns` exception the project already has for `storybook` and `@storybook`. `'/node_modules/(?!(\\.pnpm/)?(storybook|@storybook|@visual-check))'` covers npm and pnpm. Pair it with a transform that handles ES modules: `babel-jest` with `@babel/preset-env`, or `ts-jest` with `allowJs`. `@visual-check/storybook/angular` follows the same rule as `@angular/*` under `jest-preset-angular`. Vitest and Jest in ESM mode need nothing.
- It says up front that readiness never waits for the network. A failure on the first `test` means a story needs tuning: a `wait` hook, a mask or its animations.

**Config**

- Every key and its default.
- tsconfig `paths` don't work in the config.
- `init` under Rush.
- `timezone`, `locale` and `colorScheme`.
- `url` takes no user name or password, because visual-check sends no login.

**Story options**

- Every option of `visualCheck(...)`: what it does, its default, and a link to the guide that covers it.
- Where options are set: `preview`, a stories file or a story, in a CSF object and in a story written as a function, with `Story.parameters`.
- How levels merge: most specific value, key by key for `viewport` and `tolerance`, by name for `masks`, and lists that replace for `modes` and `expectedPageErrors`.
- `disable`: `true` at any level leaves stories out, `false` brings one back, and `update` deletes a disabled story's baselines as orphans. Broken stories and Flaky snapshots point to it as the last resort.

**Coming from Lost Pixel and Coming from Loki**

- Each page maps every setting in the tool's config and story parameters to visual-check's option, in one table, then a section with a before and after example for each: an option, a `wait` hook, a mode, a mask, or nothing to set with the reason.
- Lost Pixel's `breakpoints` become one mode per width with `defaultCapture: false`, and its network waits become `watchRequests()` and `waitForRequests()`. Lost Pixel's last release reads Storybook 9.1, so both tools can read the same stories while a project moves.
- Loki's latest release reads only Storybook 8 and earlier, so a project upgrades Storybook and moves to visual-check in one change. Each entry of `configurations` becomes the config's `viewport` or a mode, `createAsyncCallback()` a `wait` hook, and `isLokiRunning()` a check of the user agent for `StorybookTestRunner`.
- Neither tool's baselines carry over: another browser draws different pixels, so the project runs `update` and deletes the old tool's folder.

**Modes**

- Declaring modes in code and picking them by exact list. `modes: []`.
- Moving from a list of breakpoint widths.
- Phone modes are recommended at scale 2.

**Full page and `element`**

- What each captures, and what happens to portaled content.

**`color` and `pixels`**

- The two parts of tolerance: "did this pixel change?" and "how many changed pixels are allowed?".
- A worked example with ten pixels, and the measured table behind the defaults.
- Percent strings.
- CSS pixels: at scale 2, a count of 20 allows 80 image pixels.
- Why anti-aliased pixels count, and why a lower `color` isn't stricter.

**Grid stories**

- An example for each port.
- The caption rules.
- Forced states, and what they can't force.
- Running beside Storybook's pseudo-states addon.
- Fixes for a grid that's too wide or too tall.

**Animations**

- What a snapshot shows: the end state.
- What's left to the project, with a mask or a `wait` hook for it.
- `play` runs as in Storybook.
- Capture reports no preference for reduced motion.

**The `wait` hook**

- For every story, for one file, for one story, and turning it off.

**Remote content**

- Linked from the hint and from `update`'s warning.
- Why a CDN's bytes differ by machine.
- Three fixes, in order: serve the image from Storybook through `staticDirs` or an import, mock it with MSW, mask it by host.
- For MSW: use `mswLoader`, so the worker controls the page before images load. CDN URLs with no file extension warn as unhandled.

**Flaky snapshots**

- What makes a snapshot flaky, where flaky snapshots are listed, and the `retries` setting.

**Stories that break**

- Each reason and its fix.
- A stories file that fails to load.
- A story that navigates away: await the new page before clicking, or render `MemoryRouter` with `useTransitions={false}`.

**Baselines**

- Who writes them and how to review them.
- Bot PRs: pushing baselines to a bot's PR stops Dependabot rebasing it, and Renovate marks it as edited. `@dependabot recreate`, or Renovate's rebase checkbox, regenerates the branch and drops those commits.
- Long file names are shortened with a hash.

**Browser**

- A browser bump is a Renovate PR plus `update`.
- Building a custom image from the browser package's image.
- `host`: its cache folder, the proxy and mirror variables, and the Linux libraries and font package it needs. `host` baselines only match on the same OS.

**Platforms and Docker**

- The two ways to get parity: stay on `linux/amd64`, or use `linux/arm64` with the default tolerance.
- `host` gives no parity across machines. It suits a project with no CI, or one where no machine can run Docker.
- macOS: runtimes that use Rosetta, Docker Desktop's default memory and the worker count.
- Windows: Docker Desktop, running inside WSL with Docker Engine, and Docker Desktop's licence threshold.
- Setups that are untested and may work.

**CI**

- The Action and the reusable workflow: build, serve, wait, run.
- Serving the static build: `http-server`, as the examples do. Why not `python3 -m http.server` (its listen backlog of 5 drops connections under parallel workers: stories break at random with failed module loads, and the run's hint about failed loads links here) and not `serve` with `cleanUrls` (it redirects `iframe.html` and drops the query).
- Why Linux runners only.
- Sharding: both matrix shapes, `fail-fast: false`, and shard jobs waiting for the consistency job.
- Each shard building its own Storybook, building once and passing the build along, or pointing at a deployed Storybook.
- A deployed Storybook behind a login: visual-check sends none, so the run fails, saying the Storybook asks for a login or redirected to a login page. Serve Storybook in the job instead, or let the runner reach the deployment without one.
- From a failed check to the report artifact.
- A job container on visual-check's image, a job container on another image, and devcontainers that use the host's Docker.
- In a job container, that container is the only boundary, with the checkout and any stored token inside it.

**Security**

- What visual-check trusts: the stories' code. What it doesn't: remote content, and a pinned browser that gets old, so take browser package bumps.
- Where the browser runs and what the boundary is in each case.
- There are no setup steps and no flags.

**Storybook addon**

- Installing it, Check and Update, that Update's baselines come from the dev server, the panel in a static build, and that it needs Storybook 10.

**Agent skill**

- What `init` writes, how the skill refreshes after an upgrade, and allowing the command in the agent's own settings. Getting started's note on linters applies to the skill's files.

**Supported Storybooks**

- 9.1, 10 and 11, and when a major is dropped.
- The test-path warning.
- `.test()` entries aren't captured. An end screen worth a baseline is written as a story with `play`.

**JSON reference**

- Every field of the report, the `status`, `reason` and `kind` values, what each path is relative to, and the versioning rules.

## Landing page

- The app's home page: what visual-check is, the three commands, and a link into Getting started.

## Analytics and consent

- PostHog shows how people use the landing page and the docs. It runs on every page of the app, `/` and everything under `/docs`.
- The project key comes from Vercel's environment variables, never from the repo. Only the production deploy has it, so PR previews and local builds start no PostHog and send nothing. The project is in PostHog's EU region, and its hosts are constants in the app.
- PostHog starts in `instrumentation-client.ts` with `cookieless_mode: 'on_reject'`. Until the visitor chooses, it stores nothing in the browser and sends nothing. The one exception is an answer to "Was this page helpful?", which a second PostHog instance sends cookieless while storing nothing, so the choice stays pending. The site uses no feature flags, so PostHog doesn't fetch them either. Never combine it with `opt_out_capturing_by_default`, as PostHog's docs say.
- PostHog is the only thing on the site that needs consent, and it saves the visitor's choice itself, so the site uses no consent library. The banner and the preferences dialog are built on the design system's own `ConsentBar`, `Dialog` and `Switch`, which use a native `<dialog>` and a checkbox switch, because shadcn's Radix dialog would put `cn` in a client file and add packages.
- The banner is markup the server renders, hidden, in every page. A small client island shows it after mount while `posthog.get_explicit_consent_status()` is `'pending'`, so the server and the client render the same markup.
- Accepting calls `posthog.opt_in_capturing()`: PostHog sets its cookie, sends one `$opt_in` event that records the choice, and records page views. Declining calls `posthog.opt_out_capturing()`: PostHog stores only the visitor's choice (`__ph_opt_in_out_<key>` in local storage) and sends only cookieless events, which count the visit without identifying the visitor. The two buttons have the same weight.
- The PostHog project needs two settings, which the privacy page relies on:
  - "Enable cookieless tracking", in the project's web analytics settings. Without it PostHog drops the events of visitors who decline.
  - "Discard client IP data", in the project's general settings, so PostHog stores no IP address with an event.
- A "Cookie settings" button in the footer, and at the bottom of the docs sidebar, opens the preferences again. A changed choice takes effect at once.
- Every visitor sees the banner, wherever they are.
- Events go through the site's own domain: Next rewrites `/ingest` to PostHog's host, so ad blockers that block PostHog's domain don't drop them.
- Besides page views and page leaves with their scroll depth, PostHog records what shows where the docs fall short: copied commands, links to other sites, docs searches and the searches that find nothing, visits to the not-found page with the page they came from, rage and dead clicks, and the answers to "Was this page helpful?" at the end of each docs page. No session recordings.
- A privacy page says what PostHog collects after accepting, after declining and before a choice.
- The banner's look is prototyped on the design system and agreed before it's built. It's a bar across the bottom of the page.

## Sources

- The map's notes for this area ([Map: visual-check v1 spec][1]), [Test apps repo][34], and the docs items of every ticket linked from the other files.
- Decided while writing this PRD: Next.js with Fumadocs, Vercel, the landing page at the home page with the docs under `/docs`, updating the live site on release, and one base address for the CLI's docs links.
- Decided after the PRD, with [#102][102]: the design system, Tailwind CSS with shadcn/ui, tokens as the only source of values, `DESIGN.md` and the check that enforces it.
- Decided with [#218][218]: the navy dark theme, the sidebar's tabs and groups, and the table of contents' plates.

[1]: https://github.com/visual-check/visual-check/issues/1
[34]: https://github.com/visual-check/visual-check/issues/34
[102]: https://github.com/visual-check/visual-check/issues/102
[218]: https://github.com/visual-check/visual-check/issues/218
