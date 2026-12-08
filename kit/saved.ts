// web-design-elements kit: saved.ts v2
// The reader's own list: pages they saved, each with an optional note, kept in this browser only and exportable
// as Markdown (for a person or an agent) and JSON (to move the list to another browser). Nothing is sent anywhere.
// Storage goes through storage.ts, so the list still works for the life of the page when storage is blocked;
// save() and setNote() return false in that case so the site can say the list will not be kept.
// The site draws its own buttons and list; this module holds the list, its export and its change events.
// v2: every row read from storage or from an imported file is checked before use. A page address must be a path on
// this site or an http(s) address and a source must be http(s); anything else (javascript:, data:) is dropped, so a
// site can put row.url and row.source in an href.
import { readPref, writePref } from "./storage";

export type SavedItem = {
  /** Stable id of the page, normally its path. */
  id: string;
  title: string;
  /** Path or absolute URL of the page. */
  url: string;
  /** Group heading in the list and the export, for example "Accounts". */
  group?: string;
  /** One line shown under the title, for example author and date. */
  detail?: string;
  /** Address of the original source, when the page is a record of something elsewhere. */
  source?: string;
  note?: string;
  /** ISO date-time of the first save. */
  savedAt: string;
};

let key = "saved-items";
const listeners = new Set<() => void>();

/** True for an address that is safe in an href: a path on this site ("/x", not "//x") or an http(s) address. */
export const safeLink = (url: unknown): url is string =>
  typeof url === "string" && (/^\/(?!\/)/.test(url) || /^https?:\/\//i.test(url));
const text = (value: unknown): string | undefined => (typeof value === "string" ? value : undefined);
/** A row rebuilt from untrusted data with only the known fields, or null when it has no id, title or safe address. */
function clean(row: unknown): SavedItem | null {
  const r = (row ?? {}) as Record<string, unknown>;
  if (typeof r.id !== "string" || typeof r.title !== "string" || !safeLink(r.url)) return null;
  const savedAt = typeof r.savedAt === "string" && !Number.isNaN(Date.parse(r.savedAt)) ? r.savedAt : new Date().toISOString();
  return {
    id: r.id, title: r.title, url: r.url, group: text(r.group), detail: text(r.detail), note: text(r.note), savedAt,
    source: typeof r.source === "string" && /^https?:\/\//i.test(r.source) ? r.source : undefined,
  };
}
const cleanAll = (rows: unknown): SavedItem[] =>
  Array.isArray(rows) ? rows.map(clean).filter((row): row is SavedItem => row !== null) : [];
function load(): SavedItem[] {
  try { return cleanAll(JSON.parse(readPref(key) ?? "[]")); } catch { return []; }
}
function store(rows: SavedItem[]): boolean {
  const kept = writePref(key, rows.length ? JSON.stringify(rows) : null);
  for (const fn of listeners) fn();
  return kept;
}

/** Sets the storage key (one per site) and follows changes made in other tabs. Call once. */
export function initSaved(storageKey: string): void {
  key = storageKey;
  window.addEventListener("storage", (e) => { if (e.key === key) for (const fn of listeners) fn(); });
}
/** Runs fn after every change to the list, including changes from another tab. */
export function onSavedChange(fn: () => void): void { listeners.add(fn); }

/** Newest first. */
export const listSaved = (): SavedItem[] => load().sort((a, b) => b.savedAt.localeCompare(a.savedAt));
export const getSaved = (id: string): SavedItem | undefined => load().find((row) => row.id === id);
export const isSaved = (id: string): boolean => !!getSaved(id);

/** Adds the page, or updates its details when already saved (the note and the first save time are kept). False when storage is unavailable or the address is not a safe link. */
export function save(item: Omit<SavedItem, "savedAt" | "note">): boolean {
  if (!clean({ ...item, savedAt: "" })) return false;
  const rows = load();
  const old = rows.find((row) => row.id === item.id);
  const next = { ...item, note: old?.note, savedAt: old?.savedAt ?? new Date().toISOString() };
  return store([...rows.filter((row) => row.id !== item.id), next]);
}
export function removeSaved(id: string): boolean { return store(load().filter((row) => row.id !== id)); }
/** Sets or clears the note of a saved page. Returns false when the page is not saved or storage is unavailable. */
export function setNote(id: string, note: string): boolean {
  const rows = load();
  const row = rows.find((r) => r.id === id);
  if (!row) return false;
  row.note = note.trim() ? note : undefined;
  return store(rows);
}
export function clearSaved(): boolean { return store([]); }
/** Puts back a list taken with listSaved(), for an undo. */
export function restoreSaved(rows: SavedItem[]): boolean { return store(cleanAll(rows)); }

const absolute = (url: string, origin: string) => { try { return new URL(url, origin).href; } catch { return url; } };
const quote = (note: string) => note.trim().split("\n").map((line) => `> ${line}`.trimEnd()).join("\n");

/** The list as Markdown: a heading per group, each page with its link, source and note. `markdownCopy` maps a page URL to its Markdown copy when the site has one. */
export function savedMarkdown(opts: { title: string; origin: string; about?: string; markdownCopy?: (url: string) => string }): string {
  const rows = listSaved();
  const day = new Date().toISOString().slice(0, 10);
  const out = [`# ${opts.title}`, "", `Exported ${day} from ${opts.origin}. ${rows.length} saved ${rows.length === 1 ? "page" : "pages"}.`];
  if (opts.about) out.push("", opts.about);
  const groups = [...new Set(rows.map((row) => row.group ?? "Pages"))];
  for (const group of groups) {
    out.push("", `## ${group}`);
    for (const row of rows.filter((r) => (r.group ?? "Pages") === group)) {
      const url = absolute(row.url, opts.origin);
      out.push("", `### [${row.title.replace(/[[\]]/g, "")}](${url})`, "");
      if (row.detail) out.push(row.detail, "");
      const links = [`Saved ${row.savedAt.slice(0, 10)}`];
      if (row.source) links.push(`[original source](${row.source})`);
      if (opts.markdownCopy) links.push(`[Markdown copy](${absolute(opts.markdownCopy(row.url), opts.origin)})`);
      out.push(links.join(" | "));
      if (row.note?.trim()) out.push("", quote(row.note));
    }
  }
  return `${out.join("\n")}\n`;
}
export const savedJSON = (): string => JSON.stringify(listSaved(), null, 2);

/** Merges an exported JSON list into this browser's list. A page already saved keeps its own note unless it has none. Returns how many pages were added or given a note; throws on text that is not a saved list. */
export function importSaved(json: string): number {
  const incoming: unknown = JSON.parse(json);
  if (!Array.isArray(incoming)) throw new Error("not a saved list");
  const rows = load();
  let changed = 0;
  for (const row of cleanAll(incoming)) {
    const old = rows.find((r) => r.id === row.id);
    if (!old) { rows.push(row); changed++; }
    else if (!old.note && row.note) { old.note = row.note; changed++; }
  }
  store(rows);
  return changed;
}

/** Hands the reader a text file to save. */
export function downloadText(filename: string, text: string, type = "text/markdown"): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
