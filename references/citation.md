# Citable pages (element 16)

Every page should save as one correct item in a reference manager: Zotero, Mendeley, EndNote capture. Zotero is the test target because its translators are open source and the others read the same tags.

## How Zotero decides (read from zotero/translators, master, 16 Nov 2026)

- The connector runs every translator whose `detectWeb` matches and saves with the lowest `priority` number. **COinS is 310, Embedded Metadata 320**, so any COinS span on a page beats the page's own meta tags.
- `COinS.js` `detectWeb`: one span gives that item; two or more spans give `"multiple"`, a tick-list of items. A page with a self-COinS plus COinS for its references therefore opens a confusing list instead of saving the page.
- `Embedded Metadata.js` reads `citation_*` (Highwire) tags and `DC.*`, `dcterms.*`, `og:*` tags (prefixes are case-insensitive). `citation_journal_title` forces a journal article; `citation_title` alone makes "journal article" the fallback guess.
- Type then comes from `RDF.js` `detectType`, in this order: `z:` > `bib:` > `prism:` > `eprints:` > `og:` > `DC.type` > schema.org > the fallback guess. `DC.type="webpage"` gives a web page. `DC.type="Text"` only produces a journal-article guess; `og:type="website"` gives a web page, `og:type="article"` only a journal-article guess.
- On a page with no date tags, Zotero falls back to the first `<time datetime>` in the page, so an undated listing page may save with its newest item's date. Accepted; do not add fake dates to stop it.
- `og:site_name` becomes Website Title for a web page or blog post. `citation_author` "Surname, Given" is split correctly. `description` becomes the abstract. Zotero adds the access date itself.
- Zotero does not read JSON-LD (no translator in the repository). Keep JSON-LD for search engines and agents (element 13), not for citation.

## The rule

On every page, including home and listing pages, emit in `<head>` at build time:

```html
<link rel="canonical" href="URL">
<meta name="description" content="One-sentence summary">
<meta name="citation_title" content="Title">
<meta name="citation_author" content="Surname, Given">      <!-- one per author; an organisation as its exact name -->
<meta name="citation_publication_date" content="2026/11/16"> <!-- first publication; omit on undated pages -->
<meta name="citation_public_url" content="URL">
<meta name="citation_language" content="en">
<meta name="DC.type" content="webpage">                      <!-- decides the item type: see below -->
<meta name="DC.title" content="Title">
<meta name="DC.creator" content="Surname, Given">
<meta name="DC.date" content="2026-11-16">
<meta name="DC.publisher" content="Site name">
<meta name="DC.language" content="en-GB">
<meta property="og:site_name" content="Site name">           <!-- becomes Website Title -->
<meta property="og:title" content="Title">
<meta property="og:url" content="URL">
```

Plus a visible **Cite this page** block at the foot of content pages with the same values: `Surname, Given (Year). Title. Site name. URL`, with a copy button (`kit/copy.ts`). The kit's `citation.ts` and `citation.py` produce both from one page record.

Item type, set through `DC.type` (never through `citation_journal_title`):

| Page | `DC.type` | Extra |
|---|---|---|
| Article, guide, explainer, tool, listing, home | `webpage` | — |
| Dated post on a blog | `blogPost` | — |
| Report with an issuing body | `report` | `citation_technical_report_institution` |
| Chapter of an online book | `bookSection` | `citation_inbook_title` = book title (this sets the type itself) |
| Online book landing page | `book` | `citation_isbn` if one exists |

Never on a page that carries its own metadata:

- **No COinS spans at all**, neither for the page nor for its references (see priorities above).
- No `citation_journal_title`, no `DC.type="Text"`, no `DC.type="article"`.
- No build timestamp as the date. An undated page omits the date; the reader's manager records access date.
- Nothing private: author names only as published on the site.

References lists: render them as text with links. To make them importable, link a static RIS file beside the list ("Add these references to your reference manager (RIS)"), served as `application/x-research-info-systems` (Cloudflare Pages: a `_headers` rule for `/*.ris`). Zotero's connector imports such a file on click; Mendeley and EndNote import the file.

## By generator

- **Static Python builder:** copy `kit/citation.py`; call `citation_head(page)` inside `<head>` and `cite_block(page)` at the foot of the page.
- **Astro:** copy `kit/citation.ts`; pass a page record from the layout's props; `set:html={citationHead(page)}` in `<head>`.
- **Vite/React SPA:** tags must be in the HTML the server sends where the page is prerendered. A client-only app gets site-level tags in `index.html` (title = app name, `DC.type` `webpage`) and per-route tags set at runtime with `applyCitation(page)` from `citation.ts`; the Zotero connector reads the live DOM.
- **Hand HTML:** paste the block above; fill by hand.

## Before any deploy

- **Never deploy a site whose live copy an app writes.** handouts.fyi is published by TalkWeaver; its repo is an old snapshot, and deploying it on 17 Nov replaced 813 live files with 461 and broke 11 handouts and the short links. Citation for such a site goes into the app's own generator and ships with the app's publish (ask the app's owner). App-owned sites are listed in `references/local.md`.
- **A deploy must not shrink the site.** Before uploading, compare the build with what is live (the current deployment's paths, or a crawl of it): every live path must still exist in the build. If anything would disappear, stop and report.

## Check

`node kit/check-citation.mjs <url|file> [...] [--type webpage]` runs the static rules (one set of tags, `DC.type` from the table, `og:site_name`, "Surname, Given" authors, no `Z3988`, no `citation_journal_title`). When a Zotero translation-server is running (default `http://127.0.0.1:1969`, `--server <url>` to change) it also does the real Zotero save for URLs: one item, the intended type, author split, Website Title. translation-server is zotero/translation-server: `npm install` then `npm start`; it runs Zotero's own translators headlessly, nothing on screen. A RIS file can be checked the same way: `curl -H 'Content-Type: text/plain' --data-binary @refs.ris http://127.0.0.1:1969/import`.
