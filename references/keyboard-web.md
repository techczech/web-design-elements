# Keyboard on websites

Code: `kit/keys.ts`. Philosophy (fluency comes from a system; one gesture, one meaning) is in the `keyboard-and-commands` skill; this file adds the web keymap only.

## The web keymap

| Key | Meaning | Notes |
|---|---|---|
| `⌘K` / Ctrl+K | Open or close search | Works while typing and with the off switch on. Never turned off. |
| `/` | Open search | Single key. |
| `?` | Open the shortcuts sheet | Single key. The sheet must also be reachable from a visible button (footer, menu), because the off switch disables `?`. |
| `Esc` | Close the topmost dialog | Native `<dialog>` behaviour; no handler needed. |
| `m` | Cycle theme: system, light, dark | Presses the next theme button so the theme logic stays in one place. |
| Letters | Go to a section (multi-section sites only) | Show each letter on hover and on the section card, and list them in `?`. |
| `←` `→` | Previous and next in a sequence (archive years, gallery items) | Only where the page is a sequence; store targets in `data-*` attributes so the links also work without JS. |
| `b`, `s` | Bookmark the open record; open the saved list | Sites with a saved list (element 15). `b` means the same as in the reader: keep this. |
| `f`, `b` | Focus mode, bookmark | In reading views, through the reader component. |

Never bind browser or system chords: `⌘`/Ctrl with F, L, T, W, R, P, S, D, N, Q, H, the arrow keys or digits. A site that needs find-in-page uses the browser's.

## Guards

A single-character key does nothing when any of these holds:

- the event target is an input, textarea, select or contenteditable element;
- Cmd, Ctrl or Alt is held (Shift is allowed for `?`, and letters ignore Shift so `W` does not navigate);
- any `<dialog>` is open;
- the reader has turned single keys off;
- the event is composing (IME) or already handled (`defaultPrevented`).

## The off switch (WCAG 2.1.4)

The `?` sheet carries a checkbox "Single-key shortcuts", on by default. Off disables every single-character key (letters, `/`, `?`); `⌘K`/Ctrl+K and `Esc` keep working. The choice is stored in `localStorage` (`single-keys = off`) when storage is available and sets `html.single-keys-off`, which sites can use to hide key hints. The checkbox announces its own state; the page's toast region is inert while the sheet is a modal, so do not rely on it there.

Rejected alternative: a prefix key (`g` then a letter). It keeps letters safe without a switch but changes every existing key, and keeping the existing letters was the preferred trade-off.

## Why `⌘K` means search here and not in the apps

Desktop apps reserve `⌘K` for contextual actions and give search `⌘F`/`⌘⇧F`, because they own the window and the browser's find does not exist there. A website lives inside a browser that already owns `⌘F`, and `⌘K` is the de facto web convention for site search. So the web keymap takes `⌘K` for search and leaves `⌘F` to the browser. This is the displaced-convention rule run the other way: the web convention stays where it is because nothing more frequent needs the chord.

## Known collisions to avoid on new sites

`s` (section letter on one site, sidebar or study view elsewhere), `n` (table of contents focus, note), `t` (section letter, table of contents in single-file documents), `j`/`k` (line movement in readers; spatial-navigation letters such as `h/j/k/l` are discouraged). Before giving a letter a new meaning, check the project's current key map.
