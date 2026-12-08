---
title: Web Design Elements third-party acknowledgements
created: 2026-11-11
---

# Third-party acknowledgements

## Modern Web Guidance

[Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance), Google Chrome team and contributors, guide content licensed [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) (portions derive from MDN Web Docs, W3C, WHATWG and IETF material). Inspected revision `4dd968349e54ca45a05dd5c818fb035c9054b022`.

Rules in this skill informed by it, independently worded (changes: paraphrased, shortened and adapted to static sites without npm polyfills):

| Guide | Used in |
|---|---|
| `ui-components/dialog.md` | Element 5; `references/dialogs-and-menus.md`; `kit/dialog.ts`, `kit/dialog.css` (native modal, no role/aria-modal/focus trap/Esc handler, scroll containment with `overscroll-behavior`) |
| `ui-behaviors/motion.md` | Element 8; `references/motion-and-focus.md`; `kit/motion.ts` (opt in to motion, no global duration kill, pause control, final state) |
| `accessibility/accessibility.md` | Elements 1, 9, 11 (focus indicator contrast, one polite live region per page) |
| `visual-design/dark-mode.md`, `ui-components/dark-mode-toggle.md` | Element 2; `references/theme-and-tokens.md` (`color-scheme`, system default for websites) |
| `visual-design/color.md` | Element 9 (contrast ratios, forced-colours fallbacks) |
| `visual-design/typography.md` | Element 7 (`rem` font sizes, `text-wrap`) |
| `ui-behaviors/search-hidden-content.md`, `ui-components/accordion.md` | Element 7 (find-in-page and collapsed content) |
| `ui-components/copy-button.md` | Element 11; `kit/copy.ts` (visible failure; the `execCommand` fallback is kept for sandboxed and `file://` contexts) |
| `security/security.md`, `security/sanitize-untrusted-html.md` | Element 12; `references/safe-rendering-and-storage.md` |

The kit code is original and is not derived from Modern Web Guidance code samples.
