#!/usr/bin/env node
// web-design-elements kit: check-look.mjs v1
// First-screen and readability measurements for built pages, plus the screenshots a reviewer looks at.
// Measures what the owner judges on sight: where the page heading sits, how much sits above it, how tall the
// page is, the smallest visible text, the longest reading line, and sideways scroll. Laptop (1440x900) and
// phone (390x844).
//
//   node check-look.mjs <url> [...] [--out <dir>] [--old <url>]
//
// Give one URL of each page type (home, list, record, reading page). --out saves first-screen and full-page
// screenshots there. --old adds the same measurements for the page being replaced, for comparison.
// Playwright comes from the site: run from the site folder, or set PLAYWRIGHT_MODULE and CHROMIUM.
// Exit 0 when every page is inside the limits, 1 otherwise, 2 on a usage error.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const LIMITS = { headingTop: 200, minFont: 16, maxLine: 80, screens: { laptop: 12, phone: 25 }, navLinks: 8 };
const VIEWS = { laptop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const out = opt("--out");
const old = opt("--old");
const urls = args.filter((a, i) => !a.startsWith("--") && !["--out", "--old"].includes(args[i - 1]));
if (!urls.length) {
  console.error("usage: node check-look.mjs <url> [...] [--out <dir>] [--old <url>]");
  process.exit(2);
}
const require = createRequire(join(process.cwd(), "x.js"));
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const measure = () => {
  const vh = window.innerHeight;
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0;
  };
  const main = document.querySelector("main") || document.body;
  const h1 = [...document.querySelectorAll("h1")].find(shown);
  let minFont = 999, minText = "", maxLine = 0, lineText = "";
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent.trim();
    const el = n.parentElement;
    if (!text || !el || !shown(el) || el.closest("dialog:not([open]), [hidden], .sr-only, .visually-hidden, svg")) continue;
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (size < minFont) { minFont = size; minText = text.slice(0, 40); }
  }
  for (const p of main.querySelectorAll("p, li")) {
    if (!shown(p) || p.textContent.trim().length < 200) continue;
    const range = document.createRange();
    range.selectNodeContents(p);
    const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size || 1;
    const perLine = Math.round(p.textContent.trim().length / lines);
    if (perLine > maxLine) { maxLine = perLine; lineText = p.textContent.trim().slice(0, 40); }
  }
  // Share of the first screen, below the header, that carries main content.
  const header = document.querySelector("header");
  const headerBottom = header && shown(header) ? Math.min(header.getBoundingClientRect().bottom, vh) : 0;
  const firstContent = [...main.querySelectorAll("h1, h2, p, li, article, table, img, figure, a, button, input")]
    .filter(shown).map((e) => e.getBoundingClientRect().top).sort((a, b) => a - b)[0];
  return {
    headingTop: h1 ? Math.round(h1.getBoundingClientRect().top) : null,
    headerHeight: Math.round(headerBottom),
    firstContentTop: firstContent === undefined ? null : Math.round(firstContent),
    navLinks: [...document.querySelectorAll("header nav a")].filter(shown).length,
    screens: +(document.documentElement.scrollHeight / vh).toFixed(1),
    minFont, minText, maxLine, lineText,
    sideways: document.documentElement.scrollWidth > window.innerWidth + 1,
  };
};

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM || undefined });
if (out) mkdirSync(out, { recursive: true });
let failed = false;
const slug = (u) => new URL(u).pathname.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "home";

const run = async (url, label, judge) => {
  for (const [view, viewport] of Object.entries(VIEWS)) {
    const page = await browser.newPage({ viewport });
    await page.goto(url, { waitUntil: "networkidle" });
    const m = await page.evaluate(measure);
    if (out) {
      await page.screenshot({ path: join(out, `${label}${slug(url)}-${view}.png`) });
      await page.screenshot({ path: join(out, `${label}${slug(url)}-${view}-full.png`), fullPage: true });
    }
    await page.close();
    const faults = [];
    if (m.headingTop === null) faults.push("no visible h1");
    else if (m.headingTop > LIMITS.headingTop) faults.push(`heading ${m.headingTop}px down (limit ${LIMITS.headingTop})`);
    if (m.minFont < LIMITS.minFont) faults.push(`text at ${m.minFont}px: "${m.minText}"`);
    if (m.maxLine > LIMITS.maxLine) faults.push(`${m.maxLine} characters a line: "${m.lineText}"`);
    if (m.screens > LIMITS.screens[view]) faults.push(`${m.screens} screens tall (limit ${LIMITS.screens[view]}): page or filter the list`);
    if (m.sideways) faults.push("scrolls sideways");
    if (view === "laptop" && m.navLinks > LIMITS.navLinks) faults.push(`${m.navLinks} links in the header (limit ${LIMITS.navLinks})`);
    console.log(`${judge ? (faults.length ? "FAIL" : "ok  ") : "old "} ${view.padEnd(6)} ${url}`);
    console.log(`     heading ${m.headingTop}px, header ${m.headerHeight}px, first content ${m.firstContentTop}px, ${m.screens} screens, smallest text ${m.minFont}px, longest line ${m.maxLine} characters, ${m.navLinks} header links`);
    for (const f of faults) console.log(`     ${judge ? "-" : "(old)"} ${f}`);
    if (judge && faults.length) failed = true;
  }
};

if (old) await run(old, "old-", false);
for (const url of urls) await run(url, "", true);
await browser.close();
if (out) console.log(`\nScreenshots: ${out}`);
process.exit(failed ? 1 : 0);
