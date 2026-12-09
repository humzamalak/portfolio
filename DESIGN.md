# Design rules

Rules for every page of this site. Keep them short. Add a rule when a correction repeats.

## Process (for a new piece of UI)

1. Build 2-3 real versions in the app and pick by feel. (The home page "Runbook" was picked this way from 10 versions in Dec 2026.)
2. Animate only what helps the user understand a change of state.
3. Test with worst-case data (`worstCase()` in `src/data/home.ts`): long, short, empty, non-Latin, emoji, huge numbers.
4. Review the motion against the rules below before the PR.

## Motion

- Default easing is ease-out: `cubic-bezier(0.23, 1, 0.32, 1)`. Do not use ease-in for UI.
- Sheets and drawers use `cubic-bezier(0.32, 0.72, 0, 1)`.
- Durations: hover and colour 150 ms; popovers and toasts 150-200 ms; panels and accordions 300 ms; side sheet 350 ms in, 200 ms out. One-time entrance on load may be up to 700 ms.
- Popovers scale from 0.96, never from 0, with `transform-origin` at their trigger.
- Animate only `transform` and `opacity` where possible. Height uses `grid-template-rows: 0fr -> 1fr`. Bars use `scaleX`, not `width`.
- Never `transition: all`. Name each property.
- State changes use CSS transitions (they can be interrupted). Keyframes only for one-time effects.
- Anything opened often from the keyboard (command palette) gets a fade of 100 ms or less.
- Hover effects go inside `@media (hover: hover) and (pointer: fine)`. Touch screens get none.
- Press feedback: `:active { transform: scale(0.97) }`.
- `prefers-reduced-motion: reduce`: remove movement, keep short fades or nothing. Count-ups show the final number at once.

## Layout and data

- Every flex or grid child that holds text gets `min-width: 0`.
- Titles, tags, URLs and company names get `overflow-wrap: anywhere`. Display names do not (they must not break inside a word).
- Empty lists and fields render nothing, not an empty box.
- Numbers use `font-variant-numeric: tabular-nums` when they change.

## Theme

- Colours are tokens in `app/globals.css` (`--bg`, `--ink`, `--accent` ...), defined for light and dark. Never hard-code a colour in a component.
- Type: Instrument Serif for headlines, Inter for text, JetBrains Mono for labels and numbers.
- Every page must print cleanly (`@media print`): no nav, form or banner.

## Content

- Every number on the site has its source next to it.
- Text is plain technical English. No invented claims.
- No third-party requests without consent. Edge data comes from Cloudflare's own `/cdn-cgi/trace` on this domain.
