# Kit: copy-in modules

Small, dependency-free modules for the behaviour every site shares. Sites copy them; there is no package to install. TypeScript for bundled sites (Astro, Vite); a plain-JS site can strip the types.

| Module | What it does | Needs |
|---|---|---|
| `dialog.ts` | `openDialog(d, { focus, onClose })`, `closeDialog(d?)`, `isOpen(d)`, `anyOpen()`, `initDialogs(selector)` over native `<dialog>.showModal()`: backdrop click, `[data-close]`, focus return | `dialog.css` |
| `dialog.css` | UA reset and site styling through `--kit-dlg-*` properties; backdrop; scroll containment; motion only without reduced-motion; forced-colours border | — |
| `keys.ts` | `initKeyboard({ search, toggleSearch, help, keys })`: the web keymap with guards; `bindSingleKeysSwitch(checkbox)`: the off switch on the `?` sheet | `dialog.ts`, `storage.ts` |
| `theme.ts` | `themePrepaint()`: inline pre-paint script for the system / light / dark switch; `cycleTheme()` for the `m` key | — |
| `motion.ts` | `reducedMotion()`, `scrollBehavior()`, `scrollToSafe()`, `scrollIntoViewSafe()` | — |
| `toast.ts` | `toast(message, { error })` into the page's one polite live region `#toast` | the region in the HTML |
| `copy.ts` | `initCopy({ icon })`: `[data-copy]` buttons, Clipboard API then `execCommand`, visible success and failure | `toast.ts` |
| `storage.ts` | `readPref()`, `writePref()` with every access guarded | — |
| `saved.ts` | The reader's saved list with a note per page (element 15): `initSaved(key)`, `save()`, `removeSaved()`, `setNote()`, `listSaved()`, `onSavedChange()`, `savedMarkdown()`, `savedJSON()`, `importSaved()`, `downloadText()`. The site draws its own buttons and list | `storage.ts` |
| `search.ts` | `fold`, `terms`, `matchesAll`, `highlight`, `h()` DOM builder, `listboxNav()`, `loadJSON()` for the search dialog | `motion.ts` |
| `citation.ts` / `citation.py` | `citationHead()`/`citation_head()` meta tags, `citeText()`, cite block, `applyCitation()` for client routes (element 16) | `copy.ts` for the copy button |
| `check-citation.mjs` | Element 16 check on URLs or files; real Zotero save when a translation-server is running | Node 18+ |
| `check-look.mjs` | First-screen and readability measurements at laptop and phone width (heading position, smallest text, line length, page height, header links, sideways scroll), with screenshots for the reviewer and an optional comparison with the page being replaced | Node 18+, the site's Playwright (or `PLAYWRIGHT_MODULE`, `CHROMIUM`) |
| `check-kit.mjs` | Drift report for a site's copies | Node 18+ |

## Adopting

1. Copy the modules you need into one folder of the site (for example `src/scripts/kit/` and `src/styles/kit/dialog.css`), unchanged, with their header line.
2. Write the site's own thin files around them (its search rendering, its key map, its icon function). Never edit a copy; if the kit is wrong, fix it in the skill and recopy.
3. Map the dialog tokens in the site's CSS (`references/dialogs-and-menus.md`).
4. Run `node <skill>/kit/check-kit.mjs <site-folder>`; every copy should report `same`.

## Changing the kit

Edit the module here, bump `v<n>` in its first line, run the tests of a site that uses the kit, then recopy into sites as they are touched. `check-kit.mjs` reports older copies as `behind`, edited copies as `edited`.

## Markup the modules expect

```html
<dialog class="kit-dlg dlg" id="search-dlg" aria-label="Search">…</dialog>
<dialog class="kit-dlg dlg" id="keys-dlg" aria-labelledby="keys-title">
  <h2 id="keys-title">Keyboard shortcuts</h2>
  <label><input type="checkbox" data-single-keys checked> Single-key shortcuts</label>
  …<button type="button" data-close aria-label="Close">…</button>
</dialog>
<button type="button" data-open-keys>Keyboard shortcuts <kbd>?</kbd></button>  <!-- visible route to the sheet -->
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<button type="button" data-copy="#snippet">Copy</button>
```
