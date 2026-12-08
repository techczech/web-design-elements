# Reading comfort, contents, lists and archives

Upstream reference: Modern Web Guidance `visual-design/typography.md`, `ui-behaviors/search-hidden-content.md`, `ui-components/accordion.md`, `ui-components/scrollspy.md`.

## Type

- Font sizes in `rem` (or `em` inside components), never `px`: a `px` body size ignores the reader's browser text-size setting. Converting an existing `px` size: divide by 16 (17px = 1.0625rem, 19px = 1.1875rem); the rendered size at the default setting does not change.
- Body measure about 65–75 characters (`max-width: 70ch` on the reading column).
- `text-wrap: balance` on headings, `text-wrap: pretty` on body paragraphs, never on `*`.
- Line height about 1.5–1.65 for body text.

## Table of contents and scroll spy

- Render the list on the server from the page's headings as plain anchors, so it works with JS off.
- Enhance with one IntersectionObserver that marks the current entry with `aria-current="location"` (style that attribute, not a class).
- Sticky at wide widths only; on phones it sits above the content or collapses into `<details>`.
- When headings come from imported HTML the build cannot see, extract them at build time rather than scanning in the browser.

## Find-in-page

Collapsed or tabbed content must stay findable with the browser's find. Prefer `<details>` (exclusive groups with `name="…"`); for tab panels use `hidden="until-found"` and sync the selected tab on `beforematch`. Plain `hidden` or `display: none` hides content from find; use it only for content that should not be found (a filtered-out list item is a judgement call: say which in the code).

## Print

One `@media print` block: hide navigation, dialogs, floating buttons and the toast; show link URLs after outside links; avoid breaking inside figures and list items.

## Lists and filters

- One filter module per site, parameterised by list (`initListFilter(prefix, noun)`), not one per page.
- State in the URL (`?q=`, `?cat=`), so a filtered view can be linked and the back button works.
- A live count ("12 talks") in a polite region near the filter.
- A designed no-results state with a way to clear the filter.
- With JS off the full list shows and the filter controls are hidden.

## Archive sites

- A notice band at the top of every page saying it is an archive, with a link to the current site.
- Preserve every old permalink; redirect what moved.
- Hide broken legacy images (an `error` listener that adds a class) rather than showing broken-image icons.
- Light only, `color-scheme: light`, skip link and focus styles still required.
