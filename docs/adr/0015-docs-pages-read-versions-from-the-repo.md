# Docs pages read versions from the repo

A docs page writes any version that a file in this repo defines as a placeholder, such as `%browserVersion%` or `%reactVersions%`, and the docs build fills it from that file, so a release never leaves a page stale. An unknown placeholder, or a range or line the build can't read, fails the build rather than printing something wrong. The placeholders are listed in `apps/docs/DESIGN.md` › Docs pages, and the remark plugin that fills them is `apps/docs/src/docs-source/package-versions/`. Three alternatives lost:

- **Editing the pages by hand on each bump.** A missed page goes stale without anything failing, and every browser bump touches several pages. The landing page already read the CLI's version when the site was built (`apps/docs/src/landing/data/cli-version.ts`), so the docs pages showed older numbers than the landing page.
- **MDX expressions or imports.** They don't run inside code blocks, which is where most versions sit: image tags, digests and ranges in commands and config.
- **A repo check that flags stale numbers.** It catches drift only after the bump has landed and still needs a hand edit, so it adds a step instead of removing one.

## Consequences

- A version defined outside this repo stays hand-written, as there's no file here to read it from: third-party actions such as `actions/checkout@v7`, and `visual-check/action@v1`, whose range changes only with a breaking v2.
- A choice made for an example stays hand-written, as nothing in the repo decides it: `ubuntu-24.04` runners, Node 24 and `node:24-bookworm`.
- A fact about other software stays hand-written: Yarn 1, Ubuntu 23.10's sandbox rule, Windows 10 and 11, and behaviour tied to one version, such as Storybook 9.1 against 11 in the modes page and Storybook 10 in the getting started page's Jest note. These change when that software does, not when ours is released.
- A measurement tied to a date or a setup stays hand-written, such as the image's 281 MB size, and pixelmatch 8.0.0 and the runners in the tolerance page. Filling it from today's number would make the measurement claim something it didn't measure.
- The CI page's full workflows run the example project's pinned published versions, not the repo's. They may use only `%browserImage%`, which the docs-workflows check in `packages/repo-checks` fills from the example's `@visual-check/chromium`.
- The browser page's `apt-get install` list isn't generated, since it's a command to copy and the Dockerfile's list holds more than the page needs. A unit test checks that each package in it is in `packages/chromium/image/Dockerfile`'s install list, so a library the image drops or renames fails the docs tests.
- A new page that needs a repo-defined version adds a placeholder and a formatter with tests, rather than writing the number.
