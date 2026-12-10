# Source layout

Where source files go and what they may import, in every workspace package. Why, and what lost: [ADR 0010](../adr/0010-source-is-split-into-domain-modules.md).

Three tools enforce the rules marked _enforced_. They run in CI, and Lefthook runs them before a push:

- **Biome**: `noPrivateImports`, `noBarrelFile`, `noReExportAll`.
- **Fallow**: zones and coverage.
- **The source-layout check** in `packages/repo-checks/src/source-layout/`: a unit test that reads every `src/` and `.fallowrc.json`.

Review covers the rest.

## Entries and modules

- `src/` holds **entries** and **modules**. _Enforced: Fallow fails on a file outside every module._
- The rules cover an app's `apps/<app>/src/` too. Its zones are named `<app>/<module>`, with the pattern `apps/<app>/src/<module>/**`. In a Next.js app, `src/app/` holds the route files: they are entries, listed in `allowUnmatched` by one glob such as `apps/docs/src/app/**`, so that folder needs no zone.
- An **entry** is a file package.json names: `bin`, `exports` or a script. It reads arguments and environment, hands them to modules, writes what they return and sets the exit code. The logic, parsing included, lives in modules. List each entry by name in `.fallowrc.json` › `boundaries.coverage.allowUnmatched`, the list of files allowed outside a module. Tool config files that fall under coverage go there by name too. A types-only `exports` subpath for another of our packages may name a module's file, as `@visual-check/cli/internal/addon-protocol` does, so its `@public` tags hold there. A private source package that an app compiles through `transpilePackages`, such as `@visual-check/design-system`, has no `index.ts`: each of its `exports` subpaths names the module file whose exports are tagged `@public`, because Biome's `noPrivateImports` doesn't follow re-exports.
- A file a package ships as it is, outside `src/`, such as the agent skill's runner script `packages/cli/skill/scripts/run.mjs`, is plain JavaScript that imports only Node's built-in modules. It is typed with JSDoc that `tsc` checks, through `allowJs` and `checkJs` in the package's `tsconfig.json`. List it in `allowUnmatched` like an entry. Its tests live in `<package>/test/` and import the functions it tags `@public`.
- A **module** is a kebab-case folder. Name a domain module with its [GLOSSARY.md](../../GLOSSARY.md) term. When the domain concept has no term yet, add it to the glossary in the same change. Name a module with no domain concept for what it does: `commands/`, `config/`, `child-process/`, or in `repo-checks` the check it runs. _Enforced (the source-layout check): `utils`, `util`, `helpers`, `helper`, `common`, `shared`, `lib`, `types`, `services`, `models` and `misc` are never folder names._
- Keep modules **deep**: a few `@public` exports with a lot behind them. Merge modules that always change together. A helper lives in the module that uses it.
- Code two packages need becomes a workspace package. Builds use plain `tsc` without bundling. So when a published package needs that code at run time, the new package is published and joins the lockstep group in `packages/repo-checks/src/lockstep/lockstep.ts`, in `release-please-config.json` (its package and the linked-versions plugin, which the lockstep check holds to that list), and in `pack.yml`'s and `release.yml`'s package lists.

## Interfaces and imports

- An export is private to its folder and that folder's subfolders. Tag the exports that form the module's interface with `@public` in their JSDoc block. _Enforced: Biome `noPrivateImports` with `defaultVisibility: "package"`._
- Import a symbol from the file that defines it. No file re-exports, types included. A package's `src/index.ts` imports the `@public` symbols it publishes, then exports them. _Enforced: Biome `noBarrelFile` and `noReExportAll`, plus the source-layout check for type re-exports._
- `.fallowrc.json` › `boundaries` names which module may import which. _Enforced: Fallow `boundary-violation`; import cycles fail too. The source-layout check fails on a module folder without a zone, on a zone without a rule, and on any other zone shape._
- An app imports across folders through its `@/` alias, as in `@/site-chrome/footer/footer`; packages keep relative imports. An app imports a workspace package by its name, through a subpath the package's `exports` lists, as in `@visual-check/design-system/button`; never through a relative path into `packages/`. _Enforced: Biome `noRestrictedImports` bans `../` in `apps/docs/`._
- A dynamic `import()` skips Biome's `@public` check, so point it only at a `@public` symbol's file. Fallow's zones still apply.
- Fix a layout error by moving, tagging or allowing. Never suppress it. _Enforced: the source-layout check fails on a `biome-ignore` for these rules and on a `fallow-ignore` for `boundary-violation`, `boundary-coverage`, `boundary-call-violation` or `circular-dependency`._

## Submodules

- A subfolder is a **submodule** with an interface of its own. Its parent sees only what it tags `@public`, and it can import its parent's untagged exports. Outside UI code, nest only when the submodule hides real behaviour, such as `capture/driver/cdp/`.
- UI code in an app or in the design-system package keeps one folder per component. The folder holds the component, its stories, its tests and its CSS module, as in `apps/docs/src/landing/pictures/check-terminal/`. A module with many components groups their folders by role, as `apps/docs/src/landing/` does with `sections/`, `pictures/` and `scenes/`. A folder of component folders holds no loose files beside them.
- In UI code, a helper that only one component uses lives in that component's folder. Code that several components share lives in a folder named for what it holds, such as `data/` or `pictures/terminal-parts/`.
- A submodule's `@public` exports are visible to every module allowed to import its parent. To keep them in, give the submodule its own zone, listed before its parent's zone (Fallow uses the first zone that matches): `{ "name": "cli/capture/driver", "patterns": ["packages/cli/src/capture/driver/**"] }`.

## Adding a module

1. Create `packages/<package>/src/<module>/`. `<package>` is the folder name under `packages/`.
2. In `.fallowrc.json` › `boundaries.zones`, add `{ "name": "<package>/<module>", "patterns": ["packages/<package>/src/<module>/**"] }`.
3. In `boundaries.rules`, add `{ "from": "<package>/<module>", "allow": [...] }` listing the zones it imports, `[]` for none.
4. Add the new zone to the `allow` list of every module that imports it. Entries need no zone or rule.
5. Tag the module's interface `@public`.

Done when `pnpm lint:fallow`, `pnpm lint:biome` and `pnpm test` pass.

## Outside systems

- Each outside system is reached through one **adapter** module, which returns visual-check's own types: Storybook, Chromium over CDP, Docker, the Chrome for Testing download and yauzl, git and Fallow's graph, sharp and pixelmatch, Ink and React (the CLI's terminal UI), React (the grid's React port), Vue (the grid's Vue port), Angular (the grid's Angular port), GitHub.
- The change that adds an adapter bans its package everywhere else with Biome `noRestrictedImports`, plus an override that allows it in the adapter's folder. An override's options replace the root list rather than merging with it. So each adapter's override lists every other banned package, and adding an adapter updates every existing adapter override. When other workspaces use the library, scope the ban to one package with an override, as `packages/cli/**` does for Ink and React.
- Put a **seam** (an interface that adapters satisfy) between a module and its adapters once two adapters exist or are planned. The driver interface is one, because the capture engine spec plans more browsers behind it. One adapter needs no seam.

## Tests

- Unit tests sit beside the code as `<file>.test.ts`, or `<file>.test.tsx` for a component. A TypeScript fixture builder sits beside the test that uses it. When tests in several folders share a fixture builder, it gets a folder of its own beside theirs, such as `pictures/picture-stage/`, and tags what they import `@public`. A `<module>/fixtures/` folder holds data files only (JSON, images), because a `.ts` file there would be a submodule.
- A TypeScript fixture builder is named `<name>.fixture.ts`, or `<name>.fixture.tsx` when it holds JSX, and builds leave it out.
- Tests of an entry or of the built package live in `<package>/test/` as `*.test.ts`.

## `@visual-check/cli`, as it grows

A guide, not a commitment: each ticket names its modules from the glossary.

```
packages/cli/src/
  bin.ts                entry
  index.ts              entry: the public config API
  addon-child.ts        entry: the child process the Storybook addon forks
  addon-build.ts        entry: what the Storybook addon's preset reads while Storybook builds
  commands/             init, test, update, and the Storybook addon's check of one story
  addon-child/          the addon's child process: its messages, one check at a time, and its images' files
  init/                 what init detects, asks, writes and installs; adapter: git ls-files and Fallow's check
  agent-skill/          writes and refreshes the agent skill's files (SKILL.md, the runner script, setup.json) from packages/cli/skill/
  terminal-ui/          adapter: Ink and React: init's questions, steps and summary, and the live reporter
  docs-site/            the docs site's address, which every docs link starts with
  config/
  storybook/            adapter: index.json, story URLs, the preview script, the test path and main.*'s stories globs
  capture/
    driver/             the driver seam
      cdp/              adapter: raw CDP
  container/            adapter: Docker and the proxy
  browser-download/     adapter: the Chrome for Testing download and yauzl
  visual-diff/          adapter: sharp and pixelmatch
  baselines/
  affected-stories/     adapter: git and Fallow's graph
  sharding/
  report/
  reporter/             the reporters' choice, progress stream, log lines and test's end block
  step-summary/         adapter: GitHub's step summary file
```

## `@visual-check/storybook`, as it grows

```
packages/storybook/src/
  index.ts              entry: defineVisualCheck, crossModes, forceStates, waitForRequests, waitForQuietDom, the framework-free grid module and the plain-DOM port
  react.ts              entry: the React port, @visual-check/storybook/react
  vue.ts                entry: the Vue port, @visual-check/storybook/vue
  angular.ts            entry: the Angular port, @visual-check/storybook/angular
  per-story-options/    defineVisualCheck and crossModes: a story's visualCheck parameter, its types, and modes crossed from axes
  forced-state/         forceStates: twin selectors for forced states in every stylesheet and shadow root
  open-requests/        watchRequests and waitForRequests: counts the page's open fetch and XHR calls, and waits until none is open
  dom-changes/          waitForQuietDom: observes the page's DOM changes, and waits until none comes for a while
  quiet-period/         the quiet and max timers both wait helpers share
  grid-story/           the framework-free grid: rows, captions and every element's inline styles
  react-port/           adapter: React: <Combinations>
  dom-port/             adapter: plain DOM: combinations()
  vue-port/             adapter: Vue: Combinations
  angular-port/         adapter: Angular: combinations()
```
