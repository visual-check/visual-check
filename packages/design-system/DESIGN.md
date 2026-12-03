# Design system rules

`@visual-check/design-system` is visual-check's design system in code: its tokens, fonts, stylesheet and components. The docs site is built only from it; how the site uses it, and the rules for its pages, pictures and copy, are in [apps/docs/DESIGN.md](../../apps/docs/DESIGN.md).

Its brand book, the design system's README (https://claude.ai/artifact/9DqMk3oeC9YBTBFYTE8218), says how colour, type, motion and voice work. It is private: ask a maintainer for access. Each token's usage note is also in `src/styles/tokens.css`. Read them before you add a component. This file says how the rules apply here.

## The package

- It is a private workspace package that ships its TypeScript and CSS as they are. An app compiles it: the docs app lists it in `transpilePackages`.
- Each component has one folder in `src/`, with its tests and stories beside it. Inside the package, import with relative paths, never an app's `@/` alias.
- `package.json` › `exports` lists one subpath per public file, such as `@visual-check/design-system/button`, and `./styles/*.css` for the stylesheets. An app imports only those. Biome's visibility check doesn't follow a symbol re-exported from an index file, so the package has none: each subpath names the file whose exports are tagged `@public`.
- Add a subpath to `exports` when an app needs a new file.
- An app imports `@visual-check/design-system/styles/design-system.css` from its own stylesheet and adds an `@source` for its own `src/`.

## Tokens

- `src/styles/tokens.css` and `src/styles/fonts/` are copies of the design system's files. Never edit them by hand. tokens.css loads the fonts from `fonts/` beside it, so the two stay together.
- A value is missing? Add it to the design system first, as a token. Then copy the new `tokens.css` to `src/styles/tokens.css` unchanged and map it in `design-system.css`.
- Use token values only. Anywhere in `src/` outside those copies: no colour literals (`#fff`, `rgb()`, `oklch()`), no lengths (`12px`, `1rem`), no arbitrary Tailwind values (`p-[13px]`, `w-(--x)`). `0`, unitless numbers and percentages are fine. The token check in `packages/repo-checks/src/docs-site-tokens/` reads this package and the docs app.
- `src/styles/design-system.css` turns off Tailwind's own colours, spacing, radii, shadows, fonts, type sizes and easings, and maps each token to a utility.
- Bare-number utilities for lengths and times (`border-2`, `p-px`, `duration-300`…) skip the tokens. Use only `border`, `outline-2`, `outline-offset-2` and `ring-2`, for the hairline and the focus ring, and `-outline-offset-2` to draw the ring inside a box that clips it. Counts such as `grid-cols-2` are fine.
- A utility is the property's prefix plus the token's name, without a repeated family word: `--bg-page` → `bg-page`, `--text-muted` → `text-muted`, `--info-bg` → `bg-info`, `--info-fg` → `text-info`.
- A selected item, such as the docs sidebar's current page, sits on `bg-raised`, the selected-item tint.
- Space `--space-N` is `p-N`, `m-N`, `gap-N` and the rest, for N = 1, 2, 3, 4, 6, 8, 12, 16, 18, 24. Sizes: `--size-control` → `h-control` (`min-h-control` too), `--size-icon` → `size-icon`, `--size-container` → `max-w-container`, `--size-button-pad-y` → `py-button-pad-y`. Radius, shadow, font, easing, duration and tracking keep the token's name: `rounded-md`, `shadow-register`, `font-display`, `ease-spring`, `duration-spring`, `tracking-label`.
- Type: one utility per type style, `type-<style>` (`type-body`, `type-h1`). Set type with these only, never with `leading-*` or font-size utilities. `font-bold` is only for a bold part inside a style, such as a badge's count. Never use tokens.css's type classes (`.h1`, `.body`…); use `type-*`. On phones headings step down one style: `type-h2 md:type-h1`.
- Breakpoints: `md:` (768px, phones below it) and `lg:`.
- Token colours switch with the theme on their own. next-themes sets `class="dark"` and `data-theme` on `<html>`.
- A token at an opacity (`bg-page/50`, or `color-mix(in srgb, var(--token) N%, transparent)`) is allowed; any other new colour goes to the design system first.
- Diffs: green and red are for code diffs only, never a status. In a code block a changed line is `bg-code-added` with its sign in `text-code-added` (`-removed` for removed lines); on a page ground, `text-diff-added` on `bg-diff-added`. Every changed line keeps its `+` or `−` sign.

## Components

- Add a shadcn component with `pnpm dlx shadcn add <name>`, run in `packages/design-system/`: this package's `components.json` is the only one, and its aliases resolve through the `paths` in `tsconfig.json`. It writes `src/<name>.tsx`, imports `cn` from the `cn` package and Slot from `radix-ui`, and adds both packages. Move the file into its own folder, import `cn` from `../class-names/class-names` and Slot from `@radix-ui/react-slot` instead, remove the two packages, and undo anything it writes to the stylesheet. Restyle it to the design system's spec before anything uses it.
- It is done when it looks the same as its design-system preview, in light and in dark. Check it in this package's Storybook: its stories show every variant, size and forced state.
- Components render on the server. A client island holds only behaviour, such as `copy-button.tsx` and `theme-switch.tsx`. A `'use client'` file may hold plain class strings but never imports `cn`, `cva` or Slot, so they never reach the browser: a server component wraps the island to give it its look. Every client file keeps its own `'use client'`.
- A component the design system lacks is designed there first.
- A command that differs by package manager comes from `commandFor` in `package-manager.ts`, never typed out: `CommandBlock` for a block, `PackageManagerCommand` inside inline code or a sentence. Every form is in the HTML, and design-system.css shows the one `<html data-pm>` names, npm by default. `PackageManagerTabs`, a radio group that looks like tabs, changes it for the whole page and remembers it; the head script (`packageManagerScript`) restores it before the first paint. A demo scene types a command with `type(target, commandsFor(action))` into a `PackageManagerCommand`.
- `ConsentBar` (bundle.css › .vc-consent) is the bar that asks for consent across the bottom of the page. It holds the look; the app gives it the title, the sentence and the buttons, and shows and hides it.
- A link that reads as words, such as "See a real CI run", takes `textLink` from `text-link.ts` (bundle.css › .vc-link).
- The print marks, in `print-marks.tsx`: `CropMarks`, `RegistrationMark`, `ColourBar` and `MarginNote`. The marks are `aria-hidden`, never coloured or animated, and never on docs pages; a margin note's number and caption are real text. `CropMarks` marks the corners of the `relative` box it sits in, so give it the content's width. A box that bleeds to the page's edges would put the marks past the content. Nothing of it covers the content. Their sizes are mapped, phones first: `w-crop-mark-sm md:w-crop-mark`, `right-crop-gap-sm md:right-crop-gap`, `size-reg-mark`, `size-colour-patch`, `pl-note-indent`, `w-note-leader`, `top-note-leader-top`. Their hairlines are `border-t` and `border-l` in the mark's `text-muted`.

## Storybook

- The package's Storybook shows every component and foundation. Run it with `pnpm --filter @visual-check/design-system storybook`, at http://localhost:6007, or build it with `build-storybook` into `storybook-static/`.
- A component's stories sit beside it in its folder, as `button/button.stories.tsx`, titled `Components/<Component>`. A title's groups are in sentence case, such as `Components`, `Foundations` or the docs site's `Site chrome`, and its last part is the component's name as its file exports it, such as `CodeBlock`. A folder whose stories show several components, such as `print-marks/`, takes the folder's name in the same case: `PrintMarks`. Both Storybooks follow this rule. They show each variant and size, and the hover and pressed states forced with `is-hover` and `is-active`.
- A story imports only its own module and the modules that module may already import, so stories never widen the boundaries in `.fallowrc.json`. A demo that composes several modules goes in the module that owns the composition: the commands under a package-manager picker are CommandBlock stories in `code-block/`, because the code block already imports the package manager.
- `src/foundations/` is a module that only the Storybook uses: the foundations' stories, titled `Foundations/<Foundation>`, and the helpers they share. They read each token's name, values and note from tokens.css, so they never repeat a value, and show the value of the theme `<html>` shows. Their samples use the token itself, `var(--name)`. No app imports it.
- The `theme` global, in the toolbar, switches between light and dark. It sets `class="dark"` and `data-theme` on `<html>`, as next-themes does in an app, with no fade. A story that needs next-themes' context, such as the theme toggle's, takes the `withThemeContext` decorator from `storybook/theme.tsx`, which holds next-themes to the global.
- The `packageManager` parameter picks the package manager whose commands a story shows, npm unless given. Every story starts with it set on `<html data-pm>`.
- What every Storybook built on the design system shares lives in the package's top-level `storybook/` folder, outside `src/`: the theme global, its decorators, the `Globals` type and visual-check's `dark` mode (`theme.tsx`, whose `themePreview` a preview spreads), the package manager's decorator (`package-manager.tsx`) and the Vite setup, Tailwind's plugin and the filter for `'use client'` warnings (`vite.ts`). The package exports them as `./storybook/theme`, `./storybook/package-manager` and `./storybook/vite`, so the docs app's Storybook switches themes and package managers and builds the same way. They are entries the package's `exports` name, so `.fallowrc.json` lists each in `allowUnmatched` rather than giving the folder a zone: the source-layout check keeps zones to `src/` modules. Only Storybooks import the folder, so it never reaches an app's bundle, and Tailwind doesn't scan it. `@storybook/react-vite`, `@tailwindcss/vite` and `vite` are optional peer dependencies: a package that imports the folder installs them.
- Stories follow the same rules as components: token values only, and copy in natural sentences ([apps/docs/DESIGN.md › Writing](../../apps/docs/DESIGN.md#writing)).
- `design-system.css` leaves the stories and `src/foundations/` out of its Tailwind sources, so an app never ships a utility only the Storybook uses. The Storybook's `.storybook/preview.css` adds them back.
- visual-check checks this Storybook against the baselines in `.visual-check/baselines/`, written on linux/amd64. Each story is captured in the light theme and in the `dark` mode, which `.storybook/visual-check.ts` declares. Check the static build, as the "Own design system and site Storybooks" CI job does: run `build-storybook`, serve `storybook-static/` on port 6007 with `pnpm exec vite preview --outDir storybook-static --host 127.0.0.1 --port 6007` in this package, then run `pnpm turbo run visual-check:test --filter @visual-check/design-system`. After a change you meant to make, `visual-check:update` writes the baselines again. A story that changes on its own between runs is a bug to fix in the story, never a reason to raise its tolerance.

## Motion

- Hovers spring: plates spring out on `ease-spring` over `duration-spring`. Presses spring back. Buttons never move.
- Colours fade on `ease-out` over `duration-fade`: `transition-fade`. `transition-colors` would fade the focus ring too.
- An underline or a pill that moves between links, as the header nav's underline and the docs sidebar's tab pill do, slides on `ease-out` over `duration-slide`, with no overshoot: `transition-slide`.
- The misprint (`ease-misprint`, `duration-misprint-*`) is the docs table of contents' motion and nobody else's.
- Style hover and press with `hover-state:` and `active-state:`, not `hover:` and `active:`. They also match `.is-hover` and `.is-active`, the forced states.
- Reduced motion drops it all. `design-system.css` turns transitions and animations off for every element. Put a hover's movement (a nudge, a pop) behind `motion-safe:` so it doesn't jump.
- A transition or an animation in a CSS module or in `fumadocs.css` sits inside `@media (prefers-reduced-motion: no-preference)`: `design-system.css`'s reduced-motion rule matches every element with no specificity, so any class or id beats it.

## Accessibility

- Keep the focus ring: 2px solid `focus`, 2px offset, on every interactive element. `design-system.css` sets it. Never remove it.
- 4.5:1 text contrast is built into the tokens. Use the pairs their notes name, such as `text-muted` on `bg-page` or `text-info` on `bg-info`.
- Every status gets a word and a glyph, never colour alone.
- Every icon button gets an `aria-label`.
