import { toDay } from "./dates";

export type Value = string | number | boolean | string[];
/** One thing in a collection: a note, a file, a row. */
export type Item = {
  id: string;
  text: string;
  /** "2024-04-12", or "04-12" where years do not matter. */
  date?: string;
  fields?: Record<string, Value>;
};
export type Field = { name: string; type: "text" | "number" | "yes or no" | "list"; count: number; values: string[] };

/** An error the caller can act on. Its text goes back to the model as it is. */
export class HandleError extends Error {}

/** The word a value is found by. Booleans are "yes" and "no". */
export const word = (v: string | number | boolean) => (typeof v === "boolean" ? (v ? "yes" : "no") : String(v));
export const words = (v: Value | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [word(v)]);
const PLURAL = (noun: string) => (/[^aeiou]y$/.test(noun) ? `${noun.slice(0, -1)}ies` : /(s|x|ch|sh)$/.test(noun) ? `${noun}es` : `${noun}s`);

/**
 * The items themselves. Handles point here and hold nothing of their own.
 * Every change raises `version`, which is how a handle knows to look again.
 */
export class Collection {
  readonly name: string;
  readonly noun: string;
  version = 0;
  private byId = new Map<string, Item>();
  private order = new Map<string, number>();
  private cache: { version: number; items: Item[]; fields: Field[] } | undefined;

  constructor(items: Iterable<Item>, options: { name?: string; noun?: string } = {}) {
    this.name = options.name ?? "Notes";
    this.noun = options.noun ?? "note";
    if (!/^[A-Za-z_]\w*$/.test(this.name)) throw new HandleError(`"${this.name}" cannot be used as a name. Use letters, digits and _.`);
    for (const item of items) {
      if (this.byId.has(item.id)) throw new HandleError(`Two items have the id "${item.id}".`);
      this.put(item);
    }
  }

  /** Adds an item, or replaces the one with the same id. */
  put(item: Item): void {
    if (item.date !== undefined && toDay(item.date) !== item.date) throw new HandleError(`"${item.date}" is not a day. Write it like 2024-04-12.`);
    if (!this.order.has(item.id)) this.order.set(item.id, this.order.size);
    this.byId.set(item.id, item);
    this.version++;
  }
  /** An item that is removed and put back returns to its old place. */
  remove(id: string): boolean {
    const had = this.byId.delete(id);
    if (had) this.version++;
    return had;
  }
  get(id: string): Item | undefined { return this.byId.get(id); }

  /** Everything, oldest first. Items without a date come last. */
  items(): Item[] { return this.now().items; }
  /** What the items have in common, worked out from the items. */
  fields(): Field[] { return this.now().fields; }
  /** "1 note" or "20 notes". */
  say(n: number): string { return `${n.toLocaleString("en-US")} ${n === 1 ? this.noun : PLURAL(this.noun)}`; }

  /** Whether dates carry a year, and which years there are. */
  years(): number[] { return [...new Set(this.items().flatMap((i) => (i.date?.length === 10 ? [+i.date.slice(0, 4)] : [])))]; }

  private now() {
    if (this.cache?.version === this.version) return this.cache;
    const place = (i: Item) => this.order.get(i.id)!;
    const items = [...this.byId.values()].sort((a, b) => {
      const x = a.date ?? "~", y = b.date ?? "~";
      return x < y ? -1 : x > y ? 1 : place(a) - place(b);
    });
    return (this.cache = { version: this.version, items, fields: describeFields(items) });
  }
}

function describeFields(items: Item[]): Field[] {
  const found = new Map<string, { types: Set<string>; count: number; values: Map<string, number> }>();
  for (const { fields = {} } of items) for (const [name, value] of Object.entries(fields)) {
    if (value === undefined) continue;
    const f = found.get(name) ?? { types: new Set(), count: 0, values: new Map() };
    found.set(name, f);
    f.types.add(Array.isArray(value) ? "list" : typeof value);
    f.count++;
    for (const w of words(value)) f.values.set(w, (f.values.get(w) ?? 0) + 1);
  }
  return [...found].map(([name, f]) => {
    const [only] = f.types, one = f.types.size === 1;
    return {
      name, count: f.count,
      type: one && only === "number" ? "number" as const : one && only === "boolean" ? "yes or no" as const : f.types.has("list") ? "list" as const : "text" as const,
      values: [...f.values].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([v]) => v),
    };
  });
}
