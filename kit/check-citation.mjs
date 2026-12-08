#!/usr/bin/env node
// web-design-elements kit: check-citation.mjs v1
// Element 16 check for live or local pages. Static rules on the HTML, then, when a Zotero translation-server
// is reachable (default http://127.0.0.1:1969, or --server <url>), the real Zotero save: one item, the
// expected type, author split into surname and given name, Website Title present. --server <url> changes the address.
//
//   node check-citation.mjs <url|file.html> [...] [--type webpage|blogPost|report|bookSection|book] [--server <url>]
//
// Exit 0 when every page passes, 1 on any failure, 2 on a usage error.
import { readFileSync, existsSync } from "node:fs";

const TYPES = ["webpage", "blogPost", "report", "bookSection", "book"];
const args = process.argv.slice(2);
const ti = args.indexOf("--type");
const want = ti >= 0 ? args[ti + 1] : null;
const si = args.indexOf("--server");
const targets = args.filter((a, i) => !a.startsWith("--") && (ti < 0 || i !== ti + 1) && (si < 0 || i !== si + 1));
if (!targets.length || (want && !TYPES.includes(want))) {
  console.error("usage: node check-citation.mjs <url|file.html> [...] [--type " + TYPES.join("|") + "]");
  process.exit(2);
}
const ts = si >= 0 ? args[si + 1] : "http://127.0.0.1:1969";

const metas = (html) => {
  const out = [];
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    const key = /(?:name|property)\s*=\s*"([^"]+)"/i.exec(tag)?.[1];
    const val = /content\s*=\s*"([^"]*)"/i.exec(tag)?.[1];
    if (key && val !== undefined) out.push([key, val]);
  }
  return out;
};

async function tsReachable() {
  try { await fetch(ts, { signal: AbortSignal.timeout(1500) }); return true; } catch { return false; }
}

let failed = 0;
const live = await tsReachable();
if (!live) console.log(`note: no translation-server at ${ts}; static checks only`);

for (const t of targets) {
  const errs = [];
  const isUrl = /^https?:\/\//.test(t);
  if (!isUrl && !existsSync(t)) { console.log(`FAIL ${t}: not found`); failed++; continue; }
  const html = isUrl ? await (await fetch(t)).text() : readFileSync(t, "utf8");
  const m = metas(html);
  const all = (k) => m.filter(([x]) => x === k).map(([, v]) => v);
  const one = (k) => { const v = all(k); if (v.length !== 1) errs.push(`${k}: ${v.length} found, want 1`); return v[0]; };
  one("citation_title"); one("DC.title"); one("og:site_name");
  const type = one("DC.type");
  if (type && !TYPES.includes(type)) errs.push(`DC.type "${type}" not one of ${TYPES.join(", ")}`);
  if (want && type !== want) errs.push(`DC.type "${type}", want "${want}"`);
  const authors = all("citation_author");
  if (!authors.length) errs.push("no citation_author");
  for (const a of authors) if (a.includes(" ") && !a.includes(",")) errs.push(`citation_author "${a}" not "Surname, Given"`);
  if (/Z3988/.test(html)) errs.push("COinS (Z3988) present");
  if (all("citation_journal_title").length) errs.push("citation_journal_title present");
  if (live && isUrl) {
    try {
      const r = await fetch(`${ts}/web`, { method: "POST", headers: { "Content-Type": "text/plain" }, body: t, signal: AbortSignal.timeout(60000) });
      const d = await r.json().catch(() => null);
      if (r.status === 300 || !Array.isArray(d)) errs.push(`Zotero: multiple-item choice or no item (HTTP ${r.status})`);
      else if (d.length !== 1) errs.push(`Zotero: ${d.length} items`);
      else {
        const it = d[0];
        if ((want || type) && it.itemType !== (want || type)) errs.push(`Zotero itemType ${it.itemType}, want ${want || type}`);
        if (!(it.creators || []).some((c) => c.lastName && c.firstName) && !(it.creators || []).some((c) => c.name)) errs.push("Zotero: no split author");
        if (["webpage", "blogPost"].includes(it.itemType) && !(it.websiteTitle || it.blogTitle)) errs.push("Zotero: no Website Title");
        if (!errs.length) console.log(`     zotero: ${it.itemType} | ${it.title} | ${(it.creators || []).map((c) => c.lastName ? `${c.lastName}, ${c.firstName}` : c.name).join("; ")} | ${it.date || "n.d."} | ${it.websiteTitle || it.blogTitle || it.bookTitle || ""}`);
      }
    } catch (e) { errs.push(`Zotero: ${e.message}`); }
  }
  if (errs.length) { failed++; console.log(`FAIL ${t}\n  - ${errs.join("\n  - ")}`); }
  else console.log(`PASS ${t}`);
}
process.exit(failed ? 1 : 0);
