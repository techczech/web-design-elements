# Dialogs and menus

Code: `kit/dialog.ts`, `kit/dialog.css`. Upstream reference: Modern Web Guidance `ui-components/dialog.md` (Rule 1 modal, Rule 2 non-blocking panel, Rule 3 menus as popover).

## Which element

| Need | Element |
|---|---|
| Blocks the page until answered or dismissed (search, shortcuts sheet, item details, confirmation) | `<dialog>` opened with `showModal()` |
| A panel the reader works beside (find bar, inspector) | `<dialog popover="manual">` with a visible close button |
| Menu, picker, tooltip, toast that must sit above a modal | element with `popover` (light dismiss with `popover="auto"`) |
| Disclosure that must work without JavaScript (header "More" menu, phone menu, details on a card) | `<details>`; enhance with `popover` or arrow keys when JS runs |
| A question, an error, a "really delete?" | a styled `<dialog>`, never `alert()`, `confirm()` or `prompt()` |

## What the browser does, so the site does not

With `showModal()` the browser makes the rest of the page inert, contains focus, puts the dialog in the top layer, draws `::backdrop`, closes on `Esc` (and the back gesture on Android) and returns focus to the opener. Do **not** add `role="dialog"`, `aria-modal`, a focus trap, `inert` toggling, an `Esc` handler or a body `overflow: hidden` lock. Label the dialog with `aria-labelledby` (its heading) or `aria-label`.

`kit/dialog.ts` adds only what the browser lacks: an initial focus target (`focus: "input"`), close on a backdrop click (press and release both outside the box, so a drag-select does not close it), `[data-close]` buttons, an `onClose` callback, closing the topmost dialog, and `anyOpen()` for keyboard guards. `closedby="any"` does the backdrop part natively where supported; the script covers the rest.

## Styled to the site, always

Browser-default dialogs (thick border, white box, grey backdrop, centred with a fixed margin) never ship. `kit/dialog.css` resets the UA box and exposes custom properties; the site maps its tokens:

```css
.dlg { --kit-dlg-bg: hsl(var(--card)); --kit-dlg-fg: hsl(var(--body)); --kit-dlg-border: hsl(var(--border));
       --kit-dlg-radius: 1rem; --kit-dlg-shadow: 0 30px 60px -20px hsl(var(--shadow)/.6);
       --kit-dlg-backdrop: hsl(var(--overlay)/.6); }
.dlg-wide { --kit-dlg-width: 48rem; }
.dlg-wide[open] { display: flex; flex-direction: column; overflow: hidden; }
@media (max-width: 680px) { .dlg { --kit-dlg-top: 12px; --kit-dlg-gutter: 12px; --kit-dlg-max-h: calc(100dvh - 24px); } }
```

Other properties: `--kit-dlg-top` (distance from the top, default `6vh`), `--kit-dlg-gutter` (side gap), `--kit-dlg-width`, `--kit-dlg-max-h`.

Traps:

- **Never set `display` on a dialog unconditionally.** Author styles beat the browser's `dialog:not([open]) { display: none }`, so a closed dialog would show. Put layout on `[open]`.
- **Never set `position: relative`** on the dialog; the modal needs `position: fixed` (the kit sets it).
- **Scroll behind the modal:** stop it with `overscroll-behavior: contain` on the dialog and on `::backdrop` with `overflow: hidden` (in the kit), not with a body lock.
- **Custom properties in `::backdrop`** inherit from the dialog in current browsers; older ones fall back to the kit's default overlay colour, which is acceptable.
- **Toasts and live regions** outside the dialog are inert while a modal is open. Announce from inside the dialog or let the control announce itself.
- **`Esc` in a `type="search"` input** clears the text first in some browsers. If `Esc` must always close, handle it on the input and call `closeDialog()`.

## Stacked dialogs

Opening a second modal from the first (search from inside the shortcuts sheet) stacks them in the top layer; `Esc` closes the top one and focus returns to the one below. No stack bookkeeping is needed in the site.

## Migrating a hand-rolled div modal

1. Replace `<div class="backdrop"><div role="dialog" aria-modal="true">…</div></div>` with `<dialog class="kit-dlg …" aria-labelledby="…">…</dialog>`; drop `hidden`.
2. Move the backdrop colour, radius, shadow and size into the `--kit-dlg-*` properties; delete the backdrop rules.
3. Replace the open and close helpers with `openDialog(d, { focus, onClose })` and `closeDialog(d)`; replace "is open" class checks with `isOpen(d)` and `[open]` selectors (tests too).
4. Delete the Tab trap, the document `Esc` handler and the body scroll lock.
5. Check: open, Tab round the dialog, `Esc`, backdrop click, focus return, phone width, dark theme.
