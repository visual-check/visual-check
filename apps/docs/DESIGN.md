# Docs site design rules

The site is built only from the visual-check design system. Its brand book, the design system's README (https://claude.ai/artifact/9DqMk3oeC9YBTBFYTE8218), says how colour, type, motion and voice work. It is private: ask a maintainer for access. Each token's usage note is also in `src/design-system/tokens.css`. Read them before you add a component or a page. This file says how the rules apply here.

## Tokens

- `src/design-system/tokens.css` and `src/design-system/fonts/` are copies of the design system's files. Never edit them by hand.
- Use token values only. Anywhere in `src/` outside those copies and the pictures: no colour literals (`#fff`, `rgb()`, `oklch()`), no lengths (`12px`, `1rem`), no arbitrary Tailwind values (`p-[13px]`, `w-(--x)`). `0`, unitless numbers and percentages are fine.
- `src/design-system/site.css` turns off Tailwind's own colours, spacing, radii, shadows, fonts, type sizes and easings, and maps each token to a utility.
- Bare-number utilities for lengths and times (`border-2`, `p-px`, `duration-300`…) skip the tokens. Use only `border`, `outline-2`, `outline-offset-2` and `ring-2`, for the hairline and the focus ring, and `-outline-offset-2` to draw the ring inside a box that clips it. Counts such as `grid-cols-2` are fine.
- A utility is the property's prefix plus the token's name, without a repeated family word: `--bg-page` → `bg-page`, `--text-muted` → `text-muted`, `--info-bg` → `bg-info`, `--info-fg` → `text-info`.
- A selected item, such as the docs sidebar's current page, sits on `bg-raised`, the selected-item tint.
- Space `--space-N` is `p-N`, `m-N`, `gap-N` and the rest, for N = 1, 2, 3, 4, 6, 8, 12, 16, 18, 24. Sizes: `--size-control` → `h-control` (`min-h-control` too), `--size-icon` → `size-icon`, `--size-container` → `max-w-container`, `--size-button-pad-y` → `py-button-pad-y`. Radius, shadow, font, easing, duration and tracking keep the token's name: `rounded-md`, `shadow-register`, `font-display`, `ease-spring`, `duration-spring`, `tracking-label`.
- Landing layout: sections `py-18 md:py-24`, a section's columns `gap-16`. Paragraphs run to `max-w-measure`, text beside a demo to `max-w-measure-narrow`, section headings to `max-w-measure-heading`. The hero heading is `max-w-hero-title`, the last call's column `max-w-closing`, its command `min-w-closing-command max-w-closing-command`.
- Type: one utility per type style, `type-<style>` (`type-body`, `type-h1`). Set type with these only, never with `leading-*` or font-size utilities. `font-bold` is only for a bold part inside a style, such as a badge's count. Never use tokens.css's type classes (`.h1`, `.body`…); use `type-*`. On phones headings step down one style: `type-h2 md:type-h1`.
- The landing page's own type: `type-hero` for the hero heading, one per page, with a fluid size, so it never steps down. `type-closing` for the last call's heading, which steps down to `h2` on phones so it keeps to two lines: `type-h2 md:type-closing`. `type-figure` for a margin note's number, `type-command` and `type-command-lg` for the install command in the hero and the last call. `type-display` is never on the landing page.
- Fumadocs' chrome (`src/app/docs/fumadocs.css`) keeps Tailwind's default spacing and type sizes and its own layout widths; every colour, radius, shadow, font and easing there is a token.
- The Open Graph image (`src/site-metadata/social-image.tsx`) is the one place with unitless pixel sizes: Satori needs numbers.
- Breakpoints: `md:` (768px, phones below it) and `lg:`.
- Token colours switch with the theme on their own. next-themes sets `class="dark"` and `data-theme` on `<html>`.
- A value is missing? Add it to the design system first, as a token. Then copy the new `tokens.css` here unchanged and map it in `site.css`.
- A token at an opacity (`bg-page/50`, or `color-mix(in srgb, var(--token) N%, transparent)`) is allowed; any other new colour goes to the design system first.
- Diffs: green and red are for code diffs only, never a status. In a code block a changed line is `bg-code-added` with its sign in `text-code-added` (`-removed` for removed lines); on a page ground, `text-diff-added` on `bg-diff-added`. Every changed line keeps its `+` or `−` sign. fumadocs.css maps Fumadocs' diffs (`// [!code ++]`) to the same tokens.

## Components

- Import across folders through the `@/` alias, as in `@/design-system/button` (`@/scripts/…` is `scripts/`), and within a folder with `./x`. Biome bans `../`.
- Add a shadcn component with `shadcn add <name>`. It imports `cn` from the `cn` package and Slot from `radix-ui`, and adds both packages: import `cn` from `class-names.ts` and Slot from `@radix-ui/react-slot` instead, remove the two packages, and undo anything it writes to `site.css`. Restyle it to the design system's spec before anything uses it.
- It is done when it looks the same as its design-system preview, in light and in dark. Check a component on `/design-system`: add it there in every variant, size and forced state. The page is never linked and never in the sitemap.
- Components render on the server. A client island holds only behaviour, such as `copy-button.tsx` and `theme-switch.tsx`. A `'use client'` file may hold plain class strings but never imports `cn`, `cva` or Slot, so they never reach the browser: a server component wraps the island to give it its look.
- A component the design system lacks is designed there first.
- The header and footer are this site's own chrome, not design-system components. They live in `src/site-chrome/`.
- A command that differs by package manager comes from `commandFor` in `package-manager.ts`, never typed out: `CommandBlock` for a block, `PackageManagerCommand` inside inline code or a sentence. Every form is in the HTML, and site.css shows the one `<html data-pm>` names, npm by default. `PackageManagerTabs`, a radio group that looks like tabs, changes it for the whole page and remembers it; the head script restores it before the first paint. A demo scene types a command with `type(target, commandsFor(action))` into a `PackageManagerCommand`.
- Tabs that switch panels on the landing page are `TabsIsland` (`tabs-island.tsx`), the WAI-ARIA tabs pattern over panels the server renders: the first shown, the others `hidden`, each with `data-tab-panel`. A link to a panel's id, or a page address that names it, selects its tab. The head script's `<html data-tabs>` keeps one panel showing from the first paint; without JavaScript, or when the island isn't running within 5 seconds, every panel shows and the tabs hide.
- A link that reads as words, such as "See a real CI run", takes `textLink` from `text-link.ts` (bundle.css › .vc-link).
- Inline code in a section on the `surface` ground takes `bg-raised`, as prototype F raises it there.
- The landing page's ornament is the design system's PrintMarks, in `print-marks.tsx`: `CropMarks`, `RegistrationMark`, `ColourBar` and `MarginNote`. The marks are `aria-hidden`, never coloured or animated, and never on docs pages; a margin note's number and caption are real text. `CropMarks` marks the corners of the `relative` box it sits in, so give it the content's width, not the full bleed: a `Band` with `marks` does. Nothing of it covers the content. Their sizes are mapped, phones first: `w-crop-mark-sm md:w-crop-mark`, `right-crop-gap-sm md:right-crop-gap`, `size-reg-mark`, `size-colour-patch`, `pl-note-indent`, `w-note-leader`, `top-note-leader-top`. Their hairlines are `border-t` and `border-l` in the mark's `text-muted`.

## Pictures

- A picture is a landing demo of someone else's UI: a story's content (the user's app), Storybook's chrome, GitHub's pull-request page or a coding agent's chat.
- Pictures live in `src/landing/pictures/`. They may use literal values copied from prototype F (`landing/f.html` on the `prototype/docs-site` branch): the token check skips that folder, and only that folder.
- visual-check's own parts inside a picture still use tokens and the design-system components: status badges, code blocks and terminal output, buttons, diff lines.
- A picture's root carries `data-ui`, the taste-skill's mark for a UI fragment, and real text or an `aria-label`.
- A picture whose layout or states need more than utilities keeps its CSS in a module beside it, such as `button-plates.module.css`. A scene changes it through data attributes, such as `data-shown`, never through its class names.
- A picture leaves out long output its end state never shows, such as the lines a terminal scrolls past on the way: the scene's chunk carries it in a compact form, adds it while it plays and takes it out at the end.
- Nothing outside `src/landing/pictures/` imports a value from it.

## Pages

- Every page is static. Check the build's route table: `○` or `●` only.
- One `h1`. The page's `main` has `id="main"`, the skip link's target. On docs pages the article has it.
- Set `title`, `description` and `alternates.canonical` in the page's metadata. Never `openGraph` or `twitter`: Next replaces the layout's whole key, image included. They take the page's title and description.
- Add an indexed page to `src/app/sitemap.ts`, and every page to the `pages` table in `test/prerendered-pages.test.ts`.
- The site's address, names and JSON-LD come from `src/site-metadata/`.

## Docs pages

- A docs page is an MDX file in `content/docs/` with a `title` and a `description` of 155 characters at most, listed in `content/docs/meta.json`. The sitemap picks it up; add its row to `test/prerendered-pages.test.ts`.
- Fumadocs' chrome is styled only in `src/app/docs/fumadocs.css`. That sheet loads after site.css and repeats plain utilities such as `hidden` and `px-4`, so on a docs page a site component can't undo one with `md:` or `dark:`.
- Links between the docs and the rest of the site load the page in full: after a client-side navigation fumadocs.css would stay in the page and override site.css. The docs' own links do it through `src/docs-source/docs-link.tsx`. On a site page, link into `/docs` with a plain `<a>`, never next/link.

## Deploys

- Production deploys only from release-please's release commit (`vercel.json` › `ignoreCommand`, `scripts/should-deploy.mjs`), when the release PR merges, a few minutes before the npm publish finishes. If the release workflow fails, re-run it, or redeploy the previous production deployment in Vercel.
- Merging to main never deploys production. To ship between releases, redeploy in Vercel with "Use project's Ignore Build Step" unchecked.
- Every PR gets a preview, never indexed (`src/site-metadata/indexing.ts`).

## Motion

- Hovers spring: plates spring out on `ease-spring` over `duration-spring`. Presses spring back. Buttons never move.
- Colours fade on `ease-out` over `duration-fade`: `transition-fade`. `transition-colors` would fade the focus ring too.
- Style hover and press with `hover-state:` and `active-state:`, not `hover:` and `active:`. They also match `.is-hover` and `.is-active`, the forced states.
- Movement answers the reader: a hover, a press, a scroll. Nothing loops or moves on its own, with two exceptions:
  - The landing page's header bar slides down once the hero has scrolled past.
  - A product demo plays once when it first comes into view. It never loops, has pause and replay buttons, and shows its end state under reduced motion and without JavaScript.
- Build a demo on the scene runtime in `src/landing/scenes/`. Its `SceneStage` holds the end state, rendered on the server at a fixed height, and only server markup: a replay puts the stage's markup back, which would break a client island in it. Its script, `defineScene({ reset, run })`, gets a name in `scene-loaders.ts` and loads only as the stage nears the viewport. Its `SceneControls` sits beside the stage, never around it, so React never re-renders what the script changes. A button elsewhere that plays a chapter, such as a step beside the stage, is server markup with `data-scene-chapter` (the chapter's place) and `aria-controls` listing the stage: the controls wire it up, show it once they run, mark it `aria-current` while its chapter plays or is paused, as they mark their own chapter buttons, and on a press bring the stage and themselves into view and take the focus. While nothing plays, the controls outline the chapter whose end the stage shows with `data-resting`, the last one at rest, never with `aria-current`. A scene can give `settle(stage, chapter)`, which runs after a chapter is shown without motion, such as a terminal scrolled back to the chapter's first line. The head script and site.css keep the stage's content hidden until the scene has rewound it, and give up after 5 seconds.
- Reduced motion drops it all. `site.css` turns transitions and animations off for every element. Put a hover's movement (a nudge, a pop) behind `motion-safe:` so it doesn't jump.

## Accessibility

- Keep the focus ring: 2px solid `focus`, 2px offset, on every interactive element. `site.css` sets it. Never remove it.
- 4.5:1 text contrast is built into the tokens. Use the pairs their notes name, such as `text-muted` on `bg-page` or `text-info` on `bg-info`.
- Every status gets a word and a glyph, never colour alone.
- Every icon button gets an `aria-label`.

## Writing

- Follow the brand book's Content fundamentals.
- Write complete, natural sentences that a newcomer understands without context. Short is good; cryptic is not.
- Page copy is not a chat reply: never compress it to save words.
- A word or a number gets the sentence that explains it. Not "Same pixels", but what it means. Not "10.8s", but what took 10.8 seconds, on what.
- Every number says what was measured, where and how.
- Never follow a short claim with a shorter sentence that props it up with a negation, such as "Finds your Storybooks and sets them up. Never edits a story." or "A person approves baselines. The agent never does."
- Never use "No X. No Y. Just Z.", "It's X, not Y" or "X, not Y", colon reveals, or lists of three for rhythm.
- The first screen doesn't brag. Facts such as free and MIT belong in the comparison, the FAQ and the footer. The one exception is the hero's sentence that says visual-check is free, open-source visual regression testing for Storybook.
- Examples use the `visualCheck(...)` helper, and never branch on `process.env` in the config.
- Review copy as it reads on the rendered page against the taste-skill's `references/copy.md`, and run its `scripts/lint.mjs` on the changed files. The skill lives at `~/.claude/skills/taste-skill`.
