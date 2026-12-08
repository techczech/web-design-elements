# Motion and focus

Code: `kit/motion.ts`. Upstream reference: Modern Web Guidance `ui-behaviors/motion.md`, `accessibility/accessibility.md` (focus section), `visual-design/color.md`.

## Motion only when welcome

- Write animations inside `@media (prefers-reduced-motion: no-preference) { … }`, so the default is static. Keep colour and opacity transitions on hover and focus; dampen or remove movement, scaling, parallax and auto-advancing content.
- Smooth scrolling is motion too: `html { scroll-behavior: smooth }` only inside the `no-preference` query.
- **Script scrolls ignore the CSS rule.** `scrollTo({ behavior: 'smooth' })` and `scrollIntoView({ behavior: 'smooth' })` animate whatever the CSS says. Route every script scroll through `scrollToSafe()` or `scrollIntoViewSafe()`, which use `instant` under reduced motion.
- Anything that moves for more than five seconds alongside other content needs a visible pause control, whatever the motion setting (WCAG 2.2.2).
- When an animation is removed, the element must still end in its final state (not left at `opacity: 0`).
- No new global kill (`* { animation: none !important; transition: none !important }` or `animation-duration: .01ms`). It breaks `animationend` logic and removes harmless colour transitions. An existing site may keep its kill as a safety net until each animation has moved into the `no-preference` query; record that in the project's notes.

## Focus

- One global rule: `:focus-visible { outline: 2px solid <primary>; outline-offset: 2px; }` with at least 3:1 contrast against the page and the component backgrounds it sits on.
- Never remove an outline without a replacement in the same rule set.
- Card links: put the ring on the card with `.card:has(a:focus-visible) { outline: … }` and remove it from the inner link only there.
- Focus must not end up hidden under a sticky header: `scroll-padding-top` covers it.

## Contrast

- Text 4.5:1 (3:1 for large text and for icons and control boundaries).
- Check muted text on tinted surfaces in both themes, not only on the page background.
- `forced-colors`: see `theme-and-tokens.md`.
