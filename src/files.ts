/* Turns a folder of Markdown, a JSONL file or a JSON array into a collection,
   and keeps it up to date while you edit. Nothing is ever written. */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { basename, extname, join, relative, resolve, sep } from "node:path";
import { Collection, HandleError, type Item, type Value } from "./collection";
import { toDay } from "./dates";

export type OpenOptions = { name?: string; noun?: string; /** Which field of a row holds its text. */ text?: string; /** Which field holds its date. */ date?: string };
export type Opened = {
  collection: Collection;
  /** Things the reader should know, such as fields that were left out. */
  remarks: string[];
  /** Reads what has changed on disk. Returns how many items changed. */
  refresh(): number;
};

const TEXT = ["text", "content", "body", "message", "note", "description", "summary", "title"];
const DATE = ["date", "day", "created_at", "createdAt", "created", "timestamp", "time", "updated_at"];
const MARKDOWN = new Set([".md", ".markdown", ".mdx", ".txt"]);

export function openPath(path: string, options: OpenOptions = {}): Opened {
  const full = resolve(path);
  let folder: boolean;
  try { folder = statSync(full).isDirectory(); } catch { throw new HandleError(`There is nothing at ${path}.`); }
  const kind = extname(full).toLowerCase();
  if (!folder && !MARKDOWN.has(kind) && ![".jsonl", ".ndjson", ".json"].includes(kind)) throw new HandleError(`${basename(full)} is not a kind of file this can read. Give it a folder of Markdown, a .jsonl file or a .json array.`);

  const files = new Map<string, { stamp: string; items: Item[] }>(), remarks = new Set<string>();
  const load = (file: string) => {
    if (!folder && !MARKDOWN.has(kind)) return readRows(file, kind === ".json", options, remarks);
    return [readNote(file, folder ? full : resolve(full, ".."), options)];
  };
  const list = () => (folder ? walk(full) : [full]);
  const stamp = (file: string) => { const s = statSync(file); return `${s.mtimeMs} ${s.size}`; };

  for (const file of list()) files.set(file, { stamp: stamp(file), items: load(file) });
  const items = [...files.values()].flatMap((f) => f.items);
  if (!items.length) throw new HandleError(`${path} has no ${folder ? "Markdown files" : "rows"}.`);
  const collection = new Collection(items, { name: options.name ?? nameFor(full), noun: options.noun ?? (folder || MARKDOWN.has(kind) ? "note" : "row") });

  return {
    collection,
    get remarks() { return [...remarks]; },
    refresh() {
      let changed = 0;
      const now = new Set(list());
      for (const [file, f] of files) if (!now.has(file)) { f.items.forEach((i) => collection.remove(i.id)); changed += f.items.length; files.delete(file); }
      for (const file of now) {
        const s = stamp(file), old = files.get(file);
        if (old?.stamp === s) continue;
        const items = load(file), same = new Map((old?.items ?? []).map((i) => [i.id, i]));
        for (const item of items) {
          const before = same.get(item.id);
          same.delete(item.id);
          if (before && JSON.stringify(before) === JSON.stringify(item)) continue;
          collection.put(item); changed++;
        }
        for (const id of same.keys()) { collection.remove(id); changed++; }
        files.set(file, { stamp: s, items });
      }
      return changed;
    },
  };
}

function walk(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).flatMap((e) => {
    if (e.name.startsWith(".") || e.name === "node_modules") return [];
    const full = join(folder, e.name);
    return e.isDirectory() ? walk(full) : e.isFile() && MARKDOWN.has(extname(e.name).toLowerCase()) ? [full] : [];
  });
}

/** One file is one note. The date comes from the front matter or the file name, and never from the disk. */
function readNote(file: string, root: string, options: OpenOptions): Item {
  const id = relative(root, file).split(sep).join("/"), raw = readFileSync(file, "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const front = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(raw), fields = front ? frontMatter(front[1]) : {};
  const text = (front ? raw.slice(front[0].length) : raw).trim();
  const dateField = options.date ?? DATE.find((d) => toDay(fields[d]) !== undefined);
  const date = toDay(dateField ? fields[dateField] : undefined) ?? toDay(/\d{4}-\d{2}-\d{2}/.exec(basename(file))?.[0]);
  if (dateField && date) delete fields[dateField];
  const place = id.split("/").slice(0, -1).join("/");
  return { id, text, ...(date && { date }), fields: { ...(place && !("folder" in fields) && { folder: place }), ...fields } };
}

/** The plain part of YAML that notes use: `key: value`, `key: [a, b]` and lists of `- a`. Anything nested is skipped. */
export function frontMatter(source: string): Record<string, Value> {
  const out: Record<string, Value> = {};
  let key = "";
  for (const line of source.split("\n")) {
    const item = /^\s*-\s+(.+)$/.exec(line), pair = /^([\w][\w .-]*?)\s*:(?:\s+(.*))?$/.exec(line);
    if (item && key) (out[key] ??= [] as string[]) instanceof Array && (out[key] as string[]).push(String(scalar(item[1])));
    else if (pair) {
      key = "";
      const v = (pair[2] ?? "").trim();
      if (!v || v.startsWith("#")) key = pair[1];
      else if (v.startsWith("[") && v.endsWith("]")) out[pair[1]] = v.slice(1, -1).split(",").map((x) => String(scalar(x))).filter(Boolean);
      else if (!/^[{|>&*]/.test(v)) out[pair[1]] = scalar(v);
    }
  }
  return out;
}
function scalar(v: string): string | number | boolean {
  const t = v.trim(), quoted = /^(["'])(.*)\1$/.exec(t);
  if (quoted) return quoted[2];
  const plain = t.replace(/\s+#.*$/, "");
  if (/^(true|yes)$/i.test(plain)) return true;
  if (/^(false|no)$/i.test(plain)) return false;
  return /^-?(0|[1-9]\d*)(\.\d+)?$/.test(plain) ? +plain : plain;
}

function readRows(file: string, whole: boolean, options: OpenOptions, remarks: Set<string>): Item[] {
  const raw = readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  const parse = (text: string, where: string) => { try { return JSON.parse(text) as unknown; } catch { throw new HandleError(`${basename(file)} is not valid JSON${where}.`); } };
  const rows: [number, unknown][] = whole
    ? (() => { const all = parse(raw, ""); if (!Array.isArray(all)) throw new HandleError(`${basename(file)} has to be a JSON array.`); return all.map((r, i): [number, unknown] => [i + 1, r]); })()
    : raw.split("\n").flatMap((line, i): [number, unknown][] => (line.trim() ? [[i + 1, parse(line, ` on line ${i + 1}`)]] : []));
  if (!rows.length) return [];
  const objects = rows.map(([n, r]) => {
    if (typeof r !== "object" || r === null || Array.isArray(r)) throw new HandleError(`${whole ? "Entry" : "Line"} ${n} of ${basename(file)} is not an object.`);
    return [n, r as Record<string, unknown>] as const;
  });
  const has = (k: string) => objects.some(([, r]) => r[k] !== undefined);
  for (const k of [options.text, options.date]) if (k && !has(k)) throw new HandleError(`No row has a field called "${k}". There is ${[...new Set(objects.flatMap(([, r]) => Object.keys(r)))].join(", ")}.`);
  const text = options.text ?? TEXT.find((k) => objects.some(([, r]) => typeof r[k] === "string"));
  if (!text) throw new HandleError(`None of the rows has a field that looks like text. Choose one with --text: ${Object.keys(objects[0][1]).join(", ")}.`);
  const date = options.date ?? DATE.find((k) => objects.some(([, r]) => toDay(r[k])));
  remarks.add(`Text is "${text}"${date ? ` and the date is "${date}"` : ". No field looks like a date"}.`);
  const uses = new Set<string>(), left = new Set<string>(), ids = new Set(objects.map(([, r]) => r.id)), unique = ids.size === objects.length && !ids.has(undefined);
  const items = objects.map(([n, r]): Item => {
    const fields: Record<string, Value> = {}, day = date ? toDay(r[date]) : undefined;
    for (const [k, v] of Object.entries(r)) {
      if (k === text || k === date || (k === "id" && unique) || v === null || v === undefined) continue;
      if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") { fields[k] = v; uses.add(k); }
      else if (Array.isArray(v) && v.every((x) => typeof x === "string" || typeof x === "number")) { fields[k] = v.map(String); uses.add(k); }
      else left.add(k);
    }
    return { id: unique ? String(r.id) : String(n), text: typeof r[text] === "string" ? (r[text] as string) : JSON.stringify(r[text] ?? ""), ...(day && { date: day }), fields };
  });
  if (left.size) remarks.add(`Left out because they are nested: ${[...left].join(", ")}.`);
  return items;
}

/** A folder called "field notes" becomes FieldNotes. */
function nameFor(path: string): string {
  const parts = basename(path).replace(/\.[^.]*$/, "").match(/[A-Za-z0-9]+/g) ?? [];
  const name = parts.map((p) => p[0].toUpperCase() + p.slice(1)).join("");
  return /^[A-Za-z]/.test(name) ? name : `Notes${name}`;
}
