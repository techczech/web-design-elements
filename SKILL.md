---
name: web-design-elements
description: "Use before designing, building, reviewing or retrofitting any website or web gallery page, and as the checklist at every site release; the elements shared by all of Dominik's websites, with a copy-in kit."
---

# Web Design Elements

If `references/local.md` exists, read it: it holds the estate's decisions, reference implementations and per-site adoption status, and overrides this file where they differ.

## What this is

One set of web elements built the same way on every site, so that a reader who knows one site can drive the next. Three properties:

- **Content first, enhancement second.** Every page is complete with JavaScript off. Scripts enhance markup that already exists; a script never creates the only route to content.
- **Same key, same meaning, every site.** One web keymap, one search dialog, one shortcuts sheet, one theme switch.
- **The agent is a reader.** Each site publishes an agent-readable layer beside the human one.

Behaviour lives in `kit/`: small copy-in modules (TypeScript and CSS, no dependencies) that sites copy rather than install. `node kit/check-kit.mjs <site>` reports drift.

## The elements

| # | Element | Rule in one line | Reference |
|---|---|---|---|
| 1 | Page shell | `lang`, landmarks (`header`, `nav`, `main`, `footer`), a skip link to `#main`, `color-scheme` declared, browser target as in `single-html-document` (current evergreen browsers; Limited-availability features only as enhancement with a small inline fallback, never an npm polyfill). | `theme-and-tokens.md` |
| 2 | Theme | Follow the system setting by default, with a system / light / dark switch; pre-paint script; JS off follows `prefers-color-scheme`; `m` cycles. Same rule as the apps; with no stored choice and no system signal, light, never dark. Archive sites stay light only and declare `color-scheme: light`. | `theme-and-tokens.md`, `kit/theme.ts` |
| 3 | Site search | Native `<dialog>` opened with `showModal()`; build-time JSON index; accent folding; results grouped by section with counts; combobox and listbox semantics; `/search?q=` works as a link; `/` and `⌘K`/Ctrl+K. | `search.md`, `kit/search.ts` |
| 4 | Keyboard map and `?` sheet | One data source generates the keys and the sheet; single keys skip typing, modifiers and open dialogs; **an off switch on the `?` sheet** turns every single-character key off (WCAG 2.1.4); never bind browser chords. | `keyboard-web.md`, `kit/keys.ts` |
| 5 | Dialogs and menus | Modals are `<dialog>.showModal()`, menus and pickers `popover`, `<details>` the no-JS form; **always styled to the site** (UA box reset, `::backdrop` in the site overlay colour); never `alert`, `confirm` or `prompt`. | `dialogs-and-menus.md`, `kit/dialog.ts`, `kit/dialog.css` |
| 6 | Table of contents | Server-rendered anchors; IntersectionObserver spy that sets `aria-current="location"`; sticky at wide widths. | `reading-and-toc.md` |
| 7 | Reading comfort | Font sizes in `rem`; reading text at line height 1.625, measure about 65–75 characters; base size 18px (`html { font-size: 112.5% }`, breakpoints scaled to match) with reading text about 20px, and no visible text below the base size except a header menu that would otherwise not fit; long text is chunked for scanning (the claim set apart, one panel per example, names of records linked where they are mentioned); H1 2.5–3rem, H2 at least 1.75rem (the `readability` skill, `references/web-readability.md`, is the source); `text-wrap: balance` on headings, `pretty` on body; print stylesheet; collapsed content stays findable with find-in-page. | `reading-and-toc.md` |
| 8 | Motion | Animation and smooth scrolling only inside `prefers-reduced-motion: no-preference`, including script scrolls (`behavior: 'smooth'` overrides CSS), through one helper; no new global `!important` kill. | `motion-and-focus.md`, `kit/motion.ts` |
| 9 | Focus and contrast | Global `:focus-visible` ring at 3:1; card-level focus via `:has(a:focus-visible)`; text 4.5:1; `forced-colors` fallbacks for meaning carried by tinted backgrounds. | `motion-and-focus.md` |
| 10 | Lists and filters | One filter module per site; `?q=` and `?cat=` URL state; a live count; a designed no-results state. | `reading-and-toc.md` |
| 11 | Feedback | One polite live region per page (toast) in the HTML from the start; copy buttons with the `execCommand` fallback and a visible failure; scroll-to-top. | `kit/toast.ts`, `kit/copy.ts` |
| 12 | Safe rendering and storage | Runtime and imported data rendered with `textContent` or DOM building, never HTML strings; imported HTML only through a sanitiser; storage optional, every access in try/catch. | `safe-rendering-and-storage.md`, `kit/storage.ts` |
| 13 | Agent-readable layer | `llms.txt`, a Markdown copy of each page, JSON-LD, RSS, a sitemap and the public search index linked from the search dialog. A collection site adds the whole collection as one Markdown file (`llms-full.txt`) and as data (`collection.json`), a **Copy as Markdown** button on each record, and a visible **For agents** page that lists these addresses with a prompt the reader can copy. | `search.md` |
| 14 | Archive sites | A notice band linking to the current site; permalinks preserved; broken legacy images hidden; light only. | `reading-and-toc.md` |
| 15 | Saved list and notes | The reader can save any record or page, add a note to it, see the list on a `/saved/` page reached from a visible header link with a count, and export it as Markdown (for a person or an agent) and JSON (to move it); kept in the browser only, nothing sent; still works for the page when storage is blocked, and says so. `b` bookmarks the open record, `s` opens the saved list. | `kit/saved.ts` |
| 17 | Reading features inside a long text | Highlights, read-aloud and resume come only from the dedicated reader component; a site does not rebuild them. | — |
| 16 | Citable pages | Every page saves as one correct item in Zotero: `citation_*` and `DC.*` tags with `DC.type` set (`webpage` by default), `og:site_name`, a visible "Cite this page" block; **no COinS** (it outranks the page's tags and turns a page with references into a pick-list). | `citation.md`, `kit/citation.ts`, `kit/citation.py` |
| 18 | Visitor numbers | Basic counts only, through Cloudflare Web Analytics (cookieless, no consent banner). On a Cloudflare-proxied domain the edge injects the beacon: add no snippet and no other analytics. A Content-Security-Policy must allow it: `script-src` adds `https://static.cloudflareinsights.com`, `connect-src` (if set) adds `'self' https://cloudflareinsights.com`. A site not served through Cloudflare (GitHub Pages) carries the manual beacon snippet instead. | — |

## How to use it

- **New site:** elements 1–9, 11–13, 16 and 18 are unconditional; 10 and 15 when the site has lists or records (a collection, gallery or catalogue); 14 for archives; 17 for books. Copy the kit modules the site needs (`kit/README.md`).
- **Existing site:** adopt an element fully when its surface is next touched. No retrofit sweep unless the owner asks for one; keep per-site status in the project's notes (`references/local.md` where present).
- **Design round:** directions are drawn inside this frame. A direction that drops the `?` sheet, invents another search chord or ships a browser-default dialog is out of bounds unless the project deliberately changes the rule. Look and layout: § Before the owner sees a site.
- **Kit changes:** change the kit here first, bump the module's `v<n>` header, then copy into sites. A site that needs different behaviour wraps the kit module in its own file; it does not edit the copy.

## Before the owner sees a site

Applies to a new site, a redesign, a port to another framework, and every later round of either. A request that began as a content fix and has become a rebuild restarts here. Passing function checks (journeys, JS off, keyboard) says nothing about this section; never report them as "ready".

### Order of work

1. **Journeys first.** Write the reader journeys and a contract per page type (`ux-journeys`) before any layout. Three page types cover most sites: home, list, record.
2. **Inventory the predecessor.** If the site replaces a page or an earlier build, list what a reader can do on its first screen (see at a glance, filter, jump). Each item is kept or deliberately dropped with a reason. A replacement that loses one is a regression.
3. **One page of each type, finished, before breadth.** Build home, list and record with real content, pass the gate below, then show the owner those three as screenshots. The rest of the site follows after their reaction.
4. **Builder brief.** Names this skill, the kit, the reference implementation in `references/local.md` and the predecessor inventory. A builder without them produces a generic site.

### The gate, every round

- Run `node kit/check-look.mjs <one URL per page type> --out <dir> [--old <predecessor URL>]` from the site folder. It fails a page on: heading more than 200px down, visible text under 16px, reading lines over 80 characters, more than 8 header links, a page over 12 screens tall on a laptop (25 on a phone), sideways scroll.
- **A reviewer who did not build it looks at the screenshots**, with the predecessor's beside them, and answers: what is this page and what can I do, from the first screen alone; can I tell one item from the next in a list; did following a link show that page's content without scrolling; is this better than what it replaces. A review of a brief, a mock-up or a written description does not count. A model council judges screenshots of built pages or it is not a design review.
- The review is of the current build. Fix what it finds and re-run the script; stale screenshots are retaken. A round the owner is already commenting on still gets one before anything is published.
- State in the hand-over what was reviewed, by whom, and what was not.

### What the pages look like

- **Frame:** one header bar, at most about seven sections; further pages are tabs inside a section. Search is the dialog, never a form repeated on pages.
- **First screen:** the page's heading and its main content. On a home page that is the collection itself (counts, the ways in, real items), not an introduction to it. No hero that pushes content down, no half-empty first screen.
- **Lists:** paged or filtered with counts, never one long page. Every item has a title that says what it is; a list of names alone is a content gap to fix in the records. A category the reader filters by (field, type, status) gets one colour and one icon, used the same way on every page. Text on cards is cut before it is shrunk.
- **Long text:** chunked as element 7 says. A page of same-looking paragraphs fails.
- **No filler:** no tagline above or beside a heading, no slogan heading, no instruction line under a chart, no coloured edge stripe on cards, tiles or callouts. Headings say what the page is ("600 cuneiform tablets").
- **Not timid:** a palette with a real colour, icons from an established set. Cream and grey with no icons reads as unfinished.
- **Smells:** walk `references/ui-smells.md` in `app-design-elements` ([public copy](https://github.com/techczech/app-design-elements/blob/main/references/ui-smells.md)) (copy that talks about the build, eyebrows, badges for normal states, emoji icons, gradients, the cream-and-serif look, card grids) on every page type before the owner sees it.
- **Words:** headings, lesson and card titles and the opening paragraph go through `unslop`; a title the owner cannot paraphrase is rewritten, not restyled.

## Release check

Walk the table: met, not applicable (with reason) or failing. A failing unconditional element blocks "done". Headless checks, never on a visible screen:

1. JS off: every page renders its content and every link works.
2. Keyboard only: each dialog opens, Tab stays inside, Esc closes, focus returns to the opener; the off switch stops single keys and `⌘K`/Ctrl+K still works.
3. Reduced-motion emulation: no smooth scrolling and no entry animation.
4. 200% browser text size: body text scales (no `px` font sizes), no horizontal page scroll.
5. Dark scheme and `forced-colors: active` screenshots.
6. Storage blocked (throwing `localStorage`): the page and the theme switch still work.
7. `node kit/check-kit.mjs <site>`: every copy `same`.
8. Citation: `node kit/check-citation.mjs` on the live home page and one page of each type passes (`references/citation.md` § Check).
9. § Before the owner sees a site: `check-look.mjs` passes on one page of each type and the screenshot review is of this build.
10. `app-design-elements/references/ui-smells.md` walked on one page of each type; each smell removed or kept with a recorded reason.
11. Visitor numbers: the live home page, fetched as a browser (`curl --compressed` with a browser user agent), contains `cloudflareinsights`, and its CSP (header or meta) names `static.cloudflareinsights.com` or sets none.

## Relation to other skills

- `app-design-elements` governs desktop apps. This skill shares its wording rules (element 16 there) and states and errors (element 15 there), and differs on purpose in two places: theme default (system here, light in apps) and `⌘K` (search here, contextual actions in apps).
- `keyboard-and-commands` holds the keyboard philosophy; `keyboard-web.md` adds only the web keymap.
- `single-html-document` owns single-file reports and decks, its page contract and browser target.
- [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) is the how-to reference for web-platform features: read the guide files at a pinned revision; do not run its unpinned CLI.
- `impeccable` for visual polish and audits; `readability` for type and measure; `sharepoint-html-pages` for the SharePoint viewer's sandbox.
