# Site search

Code: `kit/search.ts` (folding, matching, highlighting, DOM builder, listbox navigation, index loader) plus the site's own render function. Container: `kit/dialog.ts`.

## Index

Built at site build time as one JSON route (for example `/search-index.json`), never at runtime from the pages. A compact shape that has worked:

```ts
type Item = { s: string; t: string; d: string; u: string; i?: string; k?: string; x?: string };
// s section slug, t title, d one-line description, u record URL on the site, i icon, k extra keywords, x outside source URL
type Section = { slug: string; name: string; icon: string; grp: string; href: string };
type Index = { sections: Section[]; items: Item[]; suggest: [query: string, icon: string, group: string, line: string][] };
```

Link the index from the search dialog footer for agents ("the same index is at /search-index.json").

A JSON index with an all-terms match is enough for a few thousand items. Consider Pagefind only when the site has many thousands of pages or needs full-text search of long bodies.

## Matching and ranking

- Fold case and accents on both sides (`fold`): "lukes" finds "Lukeš".
- All query terms must occur (`matchesAll`) in title, description and keywords.
- Group results by section in the site's section order, at most six per group, with a pill count and an "All N in Section" link to the section page with `?q=`.
- Highlight the first matching term in title and description with `<mark>` (`highlight`), built as nodes.

## Dialog behaviour

- Opens on `/`, `⌘K`/Ctrl+K and the header search button; focus goes to the input.
- Empty query: a short line saying what can be searched, then suggested searches as buttons.
- Input is `role="combobox"` with `aria-controls` on the results (`role="listbox"`); each result is `role="option"` with an id; `aria-activedescendant` follows the selection (`listboxNav`).
- `↑`/`↓` move, `Enter` opens the record, `Shift+Enter` opens the outside source; a key legend sits in the footer.
- No results: say so with the query quoted.
- Index fetch failure: say search is unavailable and point to the section pages; the next open retries.

## Without JavaScript

The header search control is a link to `/search`, a static page with a GET form and the section list. With JS the same page opens the dialog with `?q=` filled in.

## Rendering

Build results with `h()` and `replaceChildren()`. Never concatenate HTML strings, even escaped: index text is data, and an escaping slip (an unescaped `'` in a single-quoted attribute) becomes markup.
