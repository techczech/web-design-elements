#!/usr/bin/env node
// web-design-elements kit: check-kit.mjs v2
// Compares a site's copies of kit modules with this kit. A copy is any file whose first line carries
// "web-design-elements kit: <file> v<n>". Each copy is reported as same, behind (older version), edited
// (same version, different text) or ahead. Kit modules the site does not use are listed for information.
//
//   node check-kit.mjs <site-folder> [--diff]
//
// Exit code 0 when every copy matches the kit, 1 when any copy differs, 2 on a usage error.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const HEADER = /web-design-elements kit: (\S+) v(\d+)/;
const SKIP = new Set(["node_modules", "dist", ".git", ".astro", ".next", "build", ".svelte-kit", "coverage"]);
const kitDir = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const site = args.find((a) => !a.startsWith("--"));
const showDiff = args.includes("--diff");
if (!site || !existsSync(site)) {
  console.error("usage: node check-kit.mjs <site-folder> [--diff]");
  process.exit(2);
}

const header = (file) => {
  const first = readFileSync(file, "utf8").split("\n", 2).join("\n");
  const m = HEADER.exec(first);
  return m ? { name: m[1], version: Number(m[2]) } : null;
};

const kit = new Map();
for (const f of readdirSync(kitDir)) {
  const p = join(kitDir, f);
  if (!statSync(p).isFile()) continue;
  const h = header(p);
  if (h && h.name !== "check-kit.mjs") kit.set(h.name, { path: p, version: h.version });
}

const copies = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    if (SKIP.has(f)) continue;
    const p = join(dir, f);
    const s = statSync(p);
    if (s.isDirectory()) walk(p);
    else if (s.isFile() && s.size < 512_000 && /\.(ts|js|mjs|css|astro|py)$/.test(f)) {
      const h = header(p);
      if (h) copies.push({ path: p, ...h });
    }
  }
})(site);

let differs = 0;
const used = new Set();
for (const c of copies) {
  const k = kit.get(c.name);
  const rel = relative(site, c.path);
  if (!k) { console.log(`unknown  ${rel} (no kit module named ${c.name})`); differs++; continue; }
  used.add(c.name);
  const same = readFileSync(c.path, "utf8") === readFileSync(k.path, "utf8");
  const status = same ? "same" : c.version < k.version ? "behind" : c.version > k.version ? "ahead" : "edited";
  if (!same) differs++;
  console.log(`${status.padEnd(8)} ${rel} (site v${c.version}, kit v${k.version})`);
  if (!same && showDiff) spawnSync("diff", ["-u", k.path, c.path], { stdio: "inherit" });
}
const unused = [...kit.keys()].filter((n) => !used.has(n));
if (unused.length) console.log(`not used: ${unused.join(", ")}`);
if (!copies.length) console.log(`no kit copies found under ${basename(site)}`);
process.exit(differs ? 1 : 0);
