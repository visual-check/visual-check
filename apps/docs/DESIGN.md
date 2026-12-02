# Docs site design rules

The site is built only from the visual-check design system, the private package `@visual-check/design-system` in `packages/design-system/`. Its rules for tokens, components, motion and accessibility are in [packages/design-system/DESIGN.md](../../packages/design-system/DESIGN.md): read them, and the brand book they link to, before you add a component or a page. This file says how the site uses the design system, and the rules for its pages, pictures and copy.

## Tokens

- The design system's token rules apply everywhere in `src/`, outside the pictures: token values only, through the utilities its `design-system.css` maps.
- The app's `site.css`, `src/app/site.css`, is the site's stylesheet. It imports the design system's `design-system.css`, adds `@source` for this app's `src/`, and holds the rules only the site's own parts need: the header bar's scroll padding, the demo scenes, the tab panels and the typing caret.
- Landing layout: sections `py-18 md:py-24`, a section's columns `gap-16`. Paragraphs run to `max-w-measure`, text beside a demo to `max-w-measure-narrow`, section headings to `max-w-measure-heading`. The hero heading is `max-w-hero-title`, the last call's column `max-w-closing`, its command `min-w-closing-command max-w-closing-command`.
- The landing page's own type, mapped in the design system's `design-system.css`: `type-hero` for the hero heading, one per page, with a fluid size, so it never steps down. `type-closing` for the last call's heading, which steps down to `h2` on phones so it keeps to two lines: `type-h2 md:type-closing`. `type-figure` for a margin note's number, `type-command` and `type-command-lg` for the install command in the hero and the last call. `type-display` is never on the landing page.
- Fumadocs' chrome (`src/app/docs/fumadocs.css`) keeps Tailwind's default spacing and type sizes and its own layout widths; every colour, radius, shadow, font and easing there is a token. It maps Fumadocs' diffs (`// [!code ++]`) to the design system's diff tokens.
- The Open Graph image (`src/site-metadata/social-image/social-image.tsx`) is the one place with unitless pixel sizes: Satori needs numbers.

## Components

- Import across folders through the `@/` alias, as in `@/site-chrome/footer/footer` (`@/scripts/…` is `scripts/`), and within a folder with `./x`. Biome bans `../`. Import the design system by its package name, through a subpath its `exports` lists, as in `@visual-check/design-system/button`.
- A component the design system could hold, such as a button or a badge, goes there first. A part only this site has stays here.
- The header and footer are this site's own chrome, which the design system doesn't hold. They live in `src/site-chrome/`.
- The consent bar (`site-chrome/consent-bar/`), the design system's `ConsentBar` with the site's copy, and the cookie settings dialog (`site-chrome/cookie-settings/`) are in every page's HTML from the root layout, hidden. One island, `ConsentIsland`, wires both and marks `<html>`: `data-analytics` while PostHog runs, which shows every "Cookie settings" button, in the footer and at the bottom of the docs sidebar (`docs-source/sidebar-site-links/`), and `data-consent-pending` until the visitor chooses, which shows the bar. While the bar shows, the island keeps its height in `--consent-bar-height` and site.css pads the page's bottom by it, so the bar never covers the end of a page. They hide with `not-in-data-*:hidden`, since fumadocs.css repeats `hidden` after the app's `site.css`. PostHog's calls go through `src/analytics/consent/`.
- The header bar's section links share one underline (`site-header/nav-underline.ts`). It rests under the current section's link in `text-cyan`, slides under the link the pointer or the keyboard's visible focus is on, muted while it is away, and slides back when they leave, with `transition-slide`. With no current section it hides, and shows in place on the first link pointed at. It is placed from the links' `offsetLeft` and `offsetWidth`, inset by their padding, and placed again at once on a resize and when the fonts have loaded.
- The landing page's code is grouped by role in `src/landing/`. Each section has a folder in `sections/`, which also holds the parts several sections share: `Band`, the frame every section uses, and `ProductText`. Each picture has a folder in `pictures/`. Each scene has a folder in `scenes/` named after the picture it drives, such as `scenes/check-terminal/` for `pictures/check-terminal/`, beside the scene runtime in `scenes/runtime/`, the stage in `scenes/scene-stage/` and the controls in `scenes/scene-controls/`. The tabs live in `tabs-island/`. The data the sections and pictures show, such as the example runs and the supported versions, lives in `data/`. A component's folder holds the component, its tests and its CSS module.
- Tabs that switch panels on the landing page are `TabsIsland` (`tabs-island/tabs-island.tsx`), the WAI-ARIA tabs pattern over panels the server renders: the first shown, the others `hidden`, each with `data-tab-panel`. A link to a panel's id, or a page address that names it, selects its tab. The head script's `<html data-tabs>` keeps one panel showing from the first paint; without JavaScript, or when the island isn't running within 5 seconds, every panel shows and the tabs hide.
- Inline code in a section on the `surface` ground takes `bg-raised`, as prototype F raises it there.
- The landing page's ornament is the design system's print marks. A `Band` with `marks` gives `CropMarks` the content's width.

## Pictures

- A picture is a landing demo of someone else's UI: a story's content (the user's app), Storybook's chrome, GitHub's pull-request page or a coding agent's chat.
- Pictures live in `src/landing/pictures/`. They may use literal values copied from prototype F (`landing/f.html` on the `prototype/docs-site` branch): the token check skips that folder, and only that folder.
- visual-check's own parts inside a picture still use tokens and the design-system components: status badges, code blocks and terminal output, buttons, diff lines.
- A picture's root carries `data-ui`, the taste-skill's mark for a UI fragment, and real text or an `aria-label`.
- A picture whose layout or states need more than utilities keeps its CSS in a module beside it, such as `button-plates/button-plates.module.css`. A scene changes it through data attributes, such as `data-shown`, never through its class names.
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
- Link another docs page as `/docs/<slug>` or `/docs/<slug>#<anchor>`. The site test checks that every link on every page leads to a page and an anchor the build has. A page that doesn't exist yet gets a marker right after the words that will become the link, such as `{/* link: /docs/ci (#105) */}`, and the change that adds the page turns the markers that name it into links (`grep -rn "link: " content`).
- A Markdown link to another site opens in a new tab, as Fumadocs' link does, and shows an arrow out of a box after its words, with "(opens another site in a new tab)" for screen readers: `src/docs-source/content-link/content-link.tsx`, the pages' `a`.
- Write a command as an ` ```npm ` code block, in npm's form. It shows a tab for each package manager, in the forms the landing page uses (`src/docs-source/package-manager-command/`).
- Write a browser version as a placeholder, so the page shows the current one: `%browserVersion%` (the browser package's version), `%chromiumVersion%` (its Chromium build), `%browserImage%` and `%browserImageDigest%` (its image's tag and digest), `%cliBrowserRange%` (the CLI's range for it) and `%nextBrowserMajor%` (the first version past that range). The build fills them in text, inline code and code blocks from `packages/chromium/package.json`, `packages/chromium/chromium.json` and `packages/cli/package.json`, and an unknown one fails it (`src/docs-source/browser-versions/`). A full workflow on the CI page may use only `%browserImage%`, which the workflow copy check reads as the image of the example's `@visual-check/chromium`.
- Show one example per framework as consecutive code blocks with `tab="<Framework>"`, such as ` ```tsx tab="React" `, which Fumadocs groups into tabs.
- A full workflow on the CI page is a top-level ` ```yaml ` block titled `.github/workflows/<file>`. Its copy, `.github/workflows/docs-<file>`, runs it against the example project in `examples/ci/`. The copy may add only a leading comment, a different `name:` and lines that end in `# docs: not shown`, and `packages/repo-checks/src/docs-workflows/` checks that, so change the page and the copy together. Every other YAML on the page is a fragment with no `title`.
- A note beside the text, such as a shortcut, is Fumadocs' `<Callout type="info">`. Its colours are tokens in `fumadocs.css`.
- Fumadocs renders its own skip link, to the article's default id. The page renames the article `main`, the site skip link's target, so `fumadocs.css` hides Fumadocs' link and the page has one skip link, to its article.
- Fumadocs' chrome is styled only in `src/app/docs/fumadocs.css`. That sheet loads after the app's `site.css` and repeats plain utilities such as `hidden` and `px-4`, so on a docs page a site component can't undo one with `md:` or `dark:`.
- Links between the docs and the rest of the site load the page in full: after a client-side navigation fumadocs.css would stay in the page and override the app's `site.css`. The docs' own links do it through `src/docs-source/docs-link/docs-link.tsx`. On a site page, link into `/docs` with a plain `<a>`, never next/link.

## Deploys

- Every merge to main deploys production, so the live site can describe a change before it's released to npm. If a deploy breaks the site, redeploy the previous production deployment in Vercel.
- Every PR gets a preview, never indexed (`src/site-metadata/indexing/indexing.ts`).
- PostHog starts only in a build with `NEXT_PUBLIC_POSTHOG_KEY`, which Vercel sets on Production alone, so previews and local builds send nothing. Its options and the `/ingest` rewrite to PostHog's EU host are in `src/analytics/posthog-config/posthog-config.ts`.
- The events the site sends besides PostHog's own are named and typed in one place, `src/analytics/events/events.ts`, and sent through `capture` beside it, which does nothing without PostHog. The privacy page lists what they record, so a new event or property changes that page too. A link to another site needs no event: PostHog's autocaptured click on it carries `$external_click_url`.
- "Was this page helpful?" (`src/docs-source/page-feedback/`) ends every docs page's article, before Fumadocs' footer: server markup, hidden with `not-in-data-analytics:hidden` until PostHog runs, wired by `PageFeedbackIsland`. Yes and No each send `page_helpful_answered` at once; Send sends what the reader wrote after No as `page_feedback_sent`. An answer given before the visitor chooses goes through `captureAnswerEvenBeforeChoice`, which sends it from a second, cookieless PostHog instance (`src/analytics/cookieless-answer/`) that keeps nothing in the browser, so the choice stays pending and the bar stays up.
- A copy is counted by `CopyEventsIsland` in the root layout: the design system's copy buttons dispatch `copiedEvent` once the clipboard has the text, and Fumadocs' copy button in a docs code block is counted on its press. Docs searches are counted by `SearchEvents`, the search dialog's footer, once the reader settles on one. The page-not-found page sends its own event.

## Motion

- The design system's motion rules apply: hovers spring, colours fade, and reduced motion drops it all.
- Movement answers the reader: a hover, a press, a scroll. Nothing loops or moves on its own, with two exceptions:
  - The landing page's header bar slides down once the hero has scrolled past.
  - A product demo plays once when it first comes into view. It never loops, has pause and replay buttons, and shows its end state under reduced motion and without JavaScript.
- Build a demo on the scene runtime in `src/landing/scenes/runtime/`, with its script in a folder of `scenes/` named after its picture. Its `SceneStage` holds the end state, rendered on the server at a fixed height, and only server markup: a replay puts the stage's markup back, which would break a client island in it. Its script, `defineScene({ reset, run })`, gets a name in `runtime/scene-loaders.ts` and loads only as the stage nears the viewport. Its `SceneControls` sits beside the stage, never around it, so React never re-renders what the script changes. A button elsewhere that plays a chapter, such as a step beside the stage, is server markup with `data-scene-chapter` (the chapter's place) and `aria-controls` listing the stage: the controls wire it up, show it once they run, mark it `aria-current` while its chapter plays or is paused, as they mark their own chapter buttons, and on a press bring the stage and themselves into view and take the focus. While nothing plays, the controls outline the chapter whose end the stage shows with `data-resting`, the last one at rest, never with `aria-current`. A scene can give `settle(stage, chapter)`, which runs after a chapter is shown without motion, such as a terminal scrolled back to the chapter's first line. The head script and the app's `site.css` keep the stage's content hidden until the scene has rewound it, and give up after 5 seconds.

## Storybook

- The site's own Storybook shows every landing picture, section and scene, the site chrome and the docs pages' own parts, such as `PageFeedback`. Run it with `pnpm --filter @visual-check/docs storybook`, at http://localhost:6008, or build it with `build-storybook` into `storybook-static/`. While the design system's Storybook runs on port 6007, its stories show under "Design system" in the sidebar. A static build composes the one `DESIGN_SYSTEM_STORYBOOK_URL` names, and none without it.
- A component's stories sit beside it in its folder, as `sections/faq/faq.stories.tsx`, titled `Landing/Pictures/<Picture>`, `Landing/Sections/<Section>`, `Landing/Scenes/<Picture>`, `Site chrome/<Part>` or, for a docs page's own part in `src/docs-source/`, `Docs/<Part>`. Titles follow the design system's rule: the groups in sentence case, then the component's name as its file exports it, as in `Landing/Sections/HowItWorks` and `Site chrome/SiteHeader`. A scene's stories take the name of the picture it drives, as its folder in `scenes/` does: `Landing/Scenes/FirstRunTerminal`.
- Stories follow the design system's Storybook rules ([packages/design-system/DESIGN.md › Storybook](../../packages/design-system/DESIGN.md#storybook)): a story imports only what its module may import, and a composite goes where the composition lives. Stories never widen the boundaries in `.fallowrc.json`: the design system's Storybook helpers are entries of its package, which need no zone. A scene's stories sit beside its picture, because `pictures/` may import `scenes/` and not the other way round.
- The theme global, its `dark` mode for visual-check, the package manager's decorator and the Vite setup are the design system's own, from `@visual-check/design-system/storybook/*`. A story that holds the theme toggle, as the header and the footer do, also takes `withThemeContext`: the global decorator `withTheme` sets `<html>`'s theme for the page's colours, and the toggle reads next-themes' context, which only `withThemeContext` gives it, to name the theme it switches to.
- Every story is still, so visual-check sees the same picture on every run. The preview marks `<html>` as the head script does for a reader who asked for reduced motion: no `data-motion`, so each scene's stage shows its end state and never plays on its own, and `data-tabs="wait"`, so the tabs show one panel. Nothing depends on scrolling or on a timer: the header's bar story puts the element the bar waits for above it, and its play function waits until the bar has slid down.
- A scene's stories show its stage at rest with its controls, then the end of its first chapter, which `showChapter` in `pictures/picture-stage/scene-story.fixture.tsx` shows the way the controls do under reduced motion: at once, without timers or transitions. A scene with one chapter has only its end state. A story with controls, a scene's or a section's, waits in its play function for `scenesSettled`: every stage claimed in its end state and every set of controls shown. It counts frames and sets no timer.
- Pictures take the fixtures the tests use, such as `sampleRun` in `pictures/picture-stage/picture-stage.fixture.ts`. The landing data reads the CLI's version from its package.json while Next builds the site, which a browser can't, so the Storybook loads `.storybook/cli-version.ts` in its place: fixed versions, so a release never changes a story.
- The app's `site.css` leaves the stories and the fixtures out of its Tailwind sources, so the site never ships a utility only they use. `.storybook/preview.css` adds them back.
- Stories outside `pictures/` use token values only, as the rest of `src/` does, and their copy follows the writing rules below.
- visual-check checks this Storybook against the baselines in `.visual-check/baselines/`, written on linux/amd64, the way the design system's is checked. Each story is captured in the light theme at 1280 wide, in the `dark` mode and in the `phone` mode, 390 wide at scale 2 with touch, which `.storybook/visual-check.ts` declares. visual-check waits for a story's play function before it captures, and loads each mode in a fresh page, so a play function runs again at the phone's width. Check its static build, served on port 6008 with `pnpm exec vite preview --outDir storybook-static --host 127.0.0.1 --port 6008` in this app, with `pnpm turbo run visual-check:test --filter @visual-check/docs`.

## Accessibility

- The design system's accessibility rules apply to every page: the focus ring, the contrast pairs, a word and a glyph for every status, and an `aria-label` on every icon button.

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
