# Docs site design rules

The site is built only from the visual-check design system. Its brand book, the design system's README (https://claude.ai/artifact/9DqMk3oeC9YBTBFYTE8218), says how colour, type, motion and voice work. It is private: ask a maintainer for access. Each token's usage note is also in `src/design-system/tokens.css`. Read them before you add a component or a page. This file says how the rules apply here.

## Tokens

- `src/design-system/tokens.css` and `src/design-system/fonts/` are copies of the design system's files. Never edit them by hand.
- Use token values only. Anywhere in `src/` outside those copies: no colour literals (`#fff`, `rgb()`, `oklch()`), no lengths (`12px`, `1rem`), no arbitrary Tailwind values (`p-[13px]`, `w-(--x)`). `0`, unitless numbers and percentages are fine.
- `src/design-system/site.css` turns off Tailwind's own colours, spacing, radii, shadows, fonts, type sizes and easings, and maps each token to a utility.
- Bare-number utilities (`border-2`, `p-px`, `duration-300`…) skip the tokens. Use only `border`, `outline-2`, `outline-offset-2` and `ring-2`, for the hairline and the focus ring.
- A utility is the property's prefix plus the token's name, without a repeated family word: `--bg-page` → `bg-page`, `--text-muted` → `text-muted`, `--info-bg` → `bg-info`, `--info-fg` → `text-info`.
- Space `--space-N` is `p-N`, `m-N`, `gap-N` and the rest, for N = 1, 2, 3, 4, 6, 8, 12, 24. Sizes: `--size-control` → `h-control` (`min-h-control` too), `--size-icon` → `size-icon`, `--size-container` → `max-w-container`. Radius, shadow, font, easing, duration and tracking keep the token's name: `rounded-md`, `shadow-register`, `font-display`, `ease-spring`, `duration-spring`, `tracking-label`.
- Type: one utility per type style, `type-<style>` (`type-body`, `type-h1`). Set type with these only, never with `leading-*` or font-size utilities. Never use tokens.css's type classes (`.h1`, `.body`…); use `type-*`. On phones headings step down one style: `type-h1 md:type-display`.
- Breakpoints: `md:` (768px, phones below it) and `lg:`.
- Token colours switch with the theme on their own. next-themes sets `class="dark"` and `data-theme` on `<html>`.
- A value is missing? Add it to the design system first, as a token. Then copy the new `tokens.css` here unchanged and map it in `site.css`.

## Components

- Add a shadcn component with `shadcn add <name>`. Restyle it to the design system's spec before anything uses it.
- It is done when it looks the same as its design-system preview, in light and in dark. Compare them on the site's `/design-system` page.
- A component the design system lacks is designed there first.

## Motion

- Hovers spring: plates spring out on `ease-spring` over `duration-spring`. Presses spring back. Buttons never move.
- Colours fade on `ease-out` over `duration-fade`.
- Nothing moves on its own. Movement answers the reader: a hover, a press, a scroll.
- Reduced motion drops it all. `site.css` turns transitions and animations off for every element.

## Accessibility

- Keep the focus ring: 2px solid `focus`, 2px offset, on every interactive element. `site.css` sets it. Never remove it.
- 4.5:1 text contrast is built into the tokens. Use the pairs their notes name, such as `text-muted` on `bg-page` or `text-info` on `bg-info`.
- Every status gets a word and a glyph, never colour alone.
- Every icon button gets an `aria-label`.
- One `h1` per page. The page's `main` has `id="main"`, the skip link's target.

## Content voice

- Follow the brand book's Content fundamentals.
- Few words, simple English. If two words say it, don't write a sentence.
- Examples use the `visualCheck(...)` helper.
