# Theme, tokens and page shell

Code: `kit/theme.ts`. Upstream reference: Modern Web Guidance `visual-design/dark-mode.md`, `ui-components/dark-mode-toggle.md`, `visual-design/color.md`.

## Default: follow the system (websites only)

Websites follow the reader's system setting, with a three-way switch: system, light, dark. This is the same rule as the desktop apps (see `app-design-elements`): follow the system; with no stored choice and no system signal, default to light, never dark. Set `color-scheme` to the active theme.

Archive sites stay light only. They declare `color-scheme: light` so form controls and scrollbars do not turn dark on a dark system, and offer no switch.

## Tokens

Colours as HSL components, so one token serves solid and translucent uses:

```css
:root { --bg: 210 25% 98%; --card: 0 0% 100%; --heading: 222 45% 16%; --body: 220 15% 25%;
        --border: 215 22% 82%; --primary: 215 88% 40%; --overlay: 222 30% 10%; --shadow: 222 30% 10%; }
:root[data-theme="dark"] { /* dark values */ }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { /* the same dark values */ } }
.tile { background: hsl(var(--primary) / .12); }
```

The dark block appears twice (explicit choice, and system preference without a light override). Generate both from one source, or keep them adjacent and change them together.

The author's palettes avoid purple and pink.

## color-scheme

Declare it on the root so native controls, scrollbars and form fields match:

```css
html { color-scheme: light; }
:root[data-theme="dark"] { color-scheme: dark; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { color-scheme: dark; } }
```

## Pre-paint script

`themePrepaint()` returns an inline script for `<head>`: it adds `html.js`, applies a stored choice as `data-theme` before first paint, and wires `[data-theme-set]` buttons with `aria-pressed`. Storage is optional and guarded. With JS off the switch is hidden (`.js-only`) and the media query decides. The `m` key calls `cycleTheme()`, which presses the next button.

Switch markup:

```html
<div class="theme-switch js-only" role="group" aria-label="Theme">
  <button type="button" data-theme-set="system" aria-pressed="true">System</button>
  <button type="button" data-theme-set="light" aria-pressed="false">Light</button>
  <button type="button" data-theme-set="dark" aria-pressed="false">Dark</button>
</div>
```

## Forced colours

In Windows contrast themes tinted backgrounds disappear. Where a tint carries meaning (category tiles, status pills, selected rows), add a border or outline in `@media (forced-colors: active)` using system colours (`CanvasText`, `Highlight`).

## Page shell checklist

- `<html lang="…">` with the site's real language and matching `og:locale`.
- Skip link as the first focusable element, targeting `<main id="main">`.
- Landmarks: one `header`, `nav` with a label when there are several, one `main`, one `footer`.
- `scroll-padding-top` equal to the sticky header height (measure it with a ResizeObserver into a custom property) so anchors are not hidden under it.
- The toast live region and dialogs at the end of `body`, present from the first paint.
