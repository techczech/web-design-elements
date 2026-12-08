# Safe rendering and storage

Code: `kit/search.ts` (`h()` builder), `kit/storage.ts`. Upstream reference: Modern Web Guidance `security/security.md` (DOM section), `security/sanitize-untrusted-html.md`.

## Rendering data

- Any text that arrives at runtime (fetched JSON, the search index, URL parameters, imported files, anything a reader typed) goes into the page with `textContent`, `append(string)`, `setAttribute` or a builder such as `h()`, never through `innerHTML`, `insertAdjacentHTML` or `outerHTML` strings.
- Authored markup in the site's own templates is fine; the rule is about data.
- Existing code that builds escaped HTML strings is low risk but fragile (one forgotten field, or an escaper that skips `'`, is enough). Convert it when the file is next touched.
- Imported HTML that must stay HTML (a book chapter, a deck's speaker notes) goes through one sanitiser on every path that shows it. Two paths showing the same data with only one sanitised is a defect. Prefer the browser's Sanitizer API (`setHTML`) where available, with the site's existing sanitiser as the fallback; never load a sanitiser from a CDN at runtime.
- URLs from data: allow `http:`, `https:` and site-relative paths only; reject `javascript:` and `data:` before setting `href`.

## Storage

Storage is an optional enhancement. It throws in sandboxed viewers, private modes and when site data is blocked, so:

- every `localStorage` and `sessionStorage` access is inside try/catch (`readPref`, `writePref`);
- the page works without it (the theme falls back to the system, single keys stay on, filters fall back to the URL);
- validate what comes back (a stored value from an older version may not be one of today's options);
- never store anything the reader would mind another person on the same browser seeing.

Test it: run the page with `localStorage` replaced by an object whose methods throw, and check that nothing breaks.
