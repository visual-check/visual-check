# visual-check

Free, open-source visual regression testing for Storybook. It snapshots every story and shows what changed.

[Docs](https://visual-check.vercel.app/docs) · [Getting started](https://visual-check.vercel.app/docs/getting-started) · [GitHub Action](https://github.com/visual-check/action)

## Use it

You need Node.js 22.17 or later and, by default, Docker. In your project:

```sh
npx @visual-check/cli init    # sets up each Storybook and adds the scripts
npm run visual:update         # writes the first baselines
npm run visual:check          # checks the stories your changes can affect
```

Every night, CI runs it against every story of the real Storybook projects in [visual-check/test-apps](https://github.com/visual-check/test-apps).

## Packages

| Package                                                     | What it holds                                                              |
| ----------------------------------------------------------- | -------------------------------------------------------------------------- |
| [`@visual-check/cli`](packages/cli)                         | The `visual-check` command: `init`, `update` and `test`.                   |
| [`@visual-check/storybook`](packages/storybook)             | The `visualCheck(...)` helper that sets visual-check's options on stories. |
| [`@visual-check/storybook-addon`](packages/storybook-addon) | A Storybook panel that checks or updates the story you're looking at.      |
| [`@visual-check/chromium`](packages/chromium)               | The exact Chromium build and container image visual-check renders with.    |

`apps/docs` is the docs site, and `test-storybooks/` holds the Storybooks CI tests the packages against.

## Develop

The repo uses the Node.js version in `.nvmrc` and pnpm through Corepack.

```sh
pnpm install
pnpm build
pnpm test
pnpm lint
```

To try this checkout's packages in another project before they're on npm, run `pnpm try-local <project>`.

Before you change code or docs, read [AGENTS.md](AGENTS.md): it points to the rules for source layout, commits and the docs site's copy.

## Licence

[MIT](LICENSE)
