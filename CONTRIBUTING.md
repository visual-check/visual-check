# Contributing to visual-check

This guide is for working on visual-check itself. To use visual-check in your project, start with the [docs](https://visual-check.vercel.app/docs).

Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md).

## Before you start

For a small fix, such as a typo or a bug whose cause is clear, open a pull request directly. For anything larger, [open an issue](https://github.com/visual-check/visual-check/issues/new/choose) first and describe the problem you want to solve, so we can agree on the approach before you write code. Issues and specs live in GitHub Issues, and each new issue gets the `needs-triage` label until a maintainer has looked at it.

To report a security vulnerability, follow [SECURITY.md](SECURITY.md) instead of opening an issue.

## Set up the repo

The repo is a pnpm workspace built with Turborepo, and it stores its baselines in [Git LFS](https://git-lfs.com). Install Git LFS and run `git lfs install` once per machine, before you clone or before `pnpm install`. A clone made without it holds pointer files in place of the baseline images, and `git lfs pull` fetches the images. Inside a clone where `pnpm install` already ran, `git lfs install` may print `Hook already exists: pre-push`. That warning is harmless, because Lefthook runs the LFS hooks itself. Use the Node.js version in `.nvmrc`. Corepack provides the pnpm version that `package.json` names:

```sh
git lfs install
corepack enable
pnpm install
pnpm build
pnpm test
pnpm lint
```

`pnpm lint` runs Biome and Fallow. The repo's Git hooks run through Lefthook: before a commit they run Biome's fixes and formatting on the staged files, and before a push they run the linters and the tests. If the hooks don't run, install them with `pnpm exec lefthook install`.

## Try your changes in another project

To try this checkout's packages in another project before they're on npm, run:

```sh
pnpm try-local <project>
```

It builds and packs the packages, serves them from a local registry and runs `init` in the project, the way a user would. The project must be a Git repo with nothing uncommitted. `pnpm try-local --restore <project>` puts the project back the way it was.

## Where things are

| Path               | What it holds                                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/`        | The published packages, which the [README](README.md#packages) lists, and the private ones for the design system, the repo's own checks and the shared TypeScript config. |
| `apps/docs/`       | The docs site and the landing page.                                                                                                                                       |
| `test-storybooks/` | The Storybooks that CI tests the packages against.                                                                                                                        |
| `GLOSSARY.md`      | The terms the code and the docs use for visual-check's concepts.                                                                                                          |
| `docs/adr/`        | The architecture decisions, each with why it was made.                                                                                                                    |
| `docs/prd/`        | The product requirements behind each part.                                                                                                                                |

## Rules for code and docs

- Source files follow [the source layout](docs/agents/source-layout.md). Biome, Fallow and a unit test enforce most of it, in CI and before a push.
- Name a module or a concept with its term from [GLOSSARY.md](GLOSSARY.md). When a concept has no term yet, add it to the glossary in the same change.
- A page on the docs site, and its copy, follows [the docs site's design rules](apps/docs/DESIGN.md). A component, token or font of the design system follows [the design system's rules](packages/design-system/DESIGN.md).
- If you work with a coding agent, it reads [AGENTS.md](AGENTS.md), which points to these same rules.

## Commits and pull requests

Commit messages and pull request titles follow Conventional Commits, in lowercase: `<type>(<scope>): <behaviour>`. The scope is the package's folder, such as `cli`, or nothing for a change outside `packages/`. For example:

```text
feat(cli): test retries a story that timed out, with the browser to itself
```

A pull request is squash-merged into one commit on main, whose message is the pull request's title and body. release-please reads that commit to set the next version and write the changelog, so the title is what users will read in the changelog:

- `feat`, `fix`, `perf`, `revert` and `deps` release the package they touch and show in its changelog.
- `docs`, `test`, `ci`, `build`, `refactor`, `style` and `chore` release nothing.
- `<type>!:` or a `BREAKING CHANGE:` footer marks a breaking change.

[docs/agents/commits.md](docs/agents/commits.md) has the full rules. Keep each commit to one coherent change that passes the checks on its own, and say in the pull request which issue it closes and how you tested it.
