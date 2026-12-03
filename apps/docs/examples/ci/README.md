# CI docs example

A small Storybook that the full workflows on the CI docs page (`apps/docs/content/docs/(guides)/ci.mdx`) run against. Each one has a copy in `.github/workflows/docs-*.yml`, and `packages/repo-checks/src/docs-workflows/` keeps the copies equal to the page. To rewrite the baselines, run `npm ci`, build and serve Storybook on port 6006 as the page does, then run `npx visual-check update` from this folder with Docker running.

`.postcssrc.json` stops Vite from loading the docs app's PostCSS config, which this folder sits inside.
