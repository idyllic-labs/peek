import { Collection, HandleError, word, words, type Item } from "./collection";
import { MONTHS, daysIn, edge, longDay, readPeriod } from "./dates";

type Step = { clause: string; keep: (items: Item[]) => Item[] };

/** `read()` gives the size instead of the text above this many characters, unless it is asked for "all". */
export const READ_LIMIT = 4000;
/** `groupBy()` names at most this many groups and counts the rest. */
export const GROUP_LIMIT = 24;

/**
 * A name for part of a collection.
 *
 * A handle stores the handle it came from and how it was narrowed. It stores
 * no items and no description. Both are worked out when somebody asks, so
 * they cannot disagree with the collection or with each other.
 */
export class Handle {
  readonly collection: Collection;
  name: string | undefined;
  readonly parent: Handle | undefined;
  readonly step: Step | undefined;
  private seen = -1;
  private found: Item[] = [];

  constructor(collection: Collection, parent?: Handle, step?: Step) {
    this.collection = collection;
    this.parent = parent;
    this.step = step;
    if (!parent) this.name = collection.name;
  }

  /** The items it points to now. */
  items(): Item[] {
    if (this.seen !== this.collection.version) {
      this.found = this.parent
        ? this.step!.keep(this.parent.items())
        : this.collection.items();
      this.seen = this.collection.version;
    }
    return this.found;
  }

  /** From the whole collection down to this handle. */
  lineage(): Handle[] { return this.parent ? [...this.parent.lineage(), this] : [this]; }

  /** How it was made, for example `Journal, between April 1 and April 30, kind umbrella`. */
  origin(): string {
    const [root, ...steps] = this.lineage();
    return [root.name, ...steps.map((h) => h.step!.clause)].join(", ");
  }

  /** The label. It is all a model knows about a handle it has not read. */
  label(): string {
    const size = this.collection.say(this.items().length);
    return `${this.name ? `${this.name}: ` : ""}${size}.${this.parent ? ` ${this.origin()}.` : ""}`;
  }

  // Narrowing. Each of these returns another handle.

  /** Items dated from one day to another, both included. A month or a year stands for all of its days. */
  between(from: string, to: string): Handle {
    const a = this.day(from, "from"), b = this.day(to, "to");
    if (a > b) throw new HandleError(`${longDay(a)} is after ${longDay(b)}. Put the earlier date first.`);
    return this.narrow(`between ${longDay(a)} and ${longDay(b)}`, (all) => all.filter((i) => i.date !== undefined && i.date >= a && i.date <= b));
  }
  /** Items whose field has this value. A list matches if any of its entries does. */
  where(field: string, value: string | number | boolean): Handle {
    const f = this.field(field), want = word(value).toLowerCase();
    if (!f.values.some((v) => v.toLowerCase() === want)) {
      const near = closest(want, f.values);
      throw new HandleError(`No ${this.collection.noun} has the ${f.name} "${word(value)}".${near ? ` Did you mean "${near}"?` : ""}${f.values.length <= GROUP_LIMIT ? ` It can be ${f.values.join(", ")}.` : ""}`);
    }
    const clause = f.type === "yes or no" ? (want === "yes" ? f.name : `not ${f.name}`) : `${f.name} ${word(value)}`;
    return this.narrow(clause, (all) => all.filter((i) => words(i.fields?.[f.name]).some((v) => v.toLowerCase() === want)));
  }
  /** Items that contain a whole word or phrase, in any case. "rain" does not find "train". */
  containing(text: string): Handle {
    const t = text.trim();
    if (!t) throw new HandleError("containing() needs a word.");
    const at = new RegExp(`(?<![\\p{L}\\p{N}])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "iu");
    return this.narrow(`containing "${t}"`, (all) => all.filter((i) => at.test(i.text)));
  }
  /** Items whose number is this or more. */
  atLeast(field: string, n: number): Handle {
    const f = this.numeric(field);
    return this.narrow(`${f} at least ${n}`, (all) => all.filter((i) => num(i, f) >= n));
  }
  /** Items whose number is this or less. */
  atMost(field: string, n: number): Handle {
    const f = this.numeric(field);
    return this.narrow(`${f} at most ${n}`, (all) => all.filter((i) => num(i, f) <= n));
  }
  /** The first n, oldest first. */
  first(n: number): Handle { return this.narrow(`first ${whole(n)}`, (all) => all.slice(0, n)); }
  last(n: number): Handle { return this.narrow(`last ${whole(n)}`, (all) => all.slice(-n)); }
  /** Items that are in both. */
  and(other: Handle): Handle { return this.with(other, "also in", (has) => this.items().filter(has)); }
  /** Items that are in either. */
  or(other: Handle): Handle { return this.with(other, "or in", (has) => { const mine = new Set(this.items()); return this.collection.items().filter((i) => mine.has(i) || has(i)); }); }
  /** Items that are not in the other. */
  without(other: Handle): Handle { return this.with(other, "without", (has) => this.items().filter((i) => !has(i))); }

  // Answers. None of these contains the text of an item.

  count(): number { return this.items().length; }
  /** Days that have at least one item. */
  countDays(): number { return new Set(this.items().flatMap((i) => i.date ?? [])).size; }
  /** The total of a number field. */
  sum(field: string): number { const f = this.numeric(field); return this.items().reduce((s, i) => s + (num(i, f) || 0), 0); }
  /** How many items there are by "month", by "year", or for each value of a field. */
  groupBy(by: string): [string, number][] {
    const groups = new Map<string, number>(), add = (k: string) => groups.set(k, (groups.get(k) ?? 0) + 1);
    const key = by.toLowerCase(), dated = this.collection.items().some((i) => i.date);
    if (dated && (key === "month" || (key === "year" && this.collection.years().length))) {
      for (const { date } of this.items()) {
        const [m, y] = date ? date.split("-").reverse().slice(1) : [];
        add(!date ? "no date" : key === "year" ? y : `${MONTHS[+m - 1]}${y ? ` ${y}` : ""}`);
      }
      return [...groups];
    }
    const f = this.field(by, dated ? ["month", ...(this.collection.years().length ? ["year"] : [])] : []);
    for (const i of this.items()) { const w = words(i.fields?.[f.name]); if (w.length) new Set(w).forEach(add); else add(`no ${f.name}`); }
    return [...groups].sort((a, b) => b[1] - a[1]);
  }
  /** How large it is and what it covers. */
  peek(): string {
    const all = this.items(), say = this.collection.say(all.length);
    if (!all.length) return `${this.name ?? "This handle"} is empty.`;
    const dated = all.filter((i) => i.date), size = this.text().length;
    const span = !dated.length ? "" : `, ${longDay(dated[0].date!)}${dated.length > 1 ? ` to ${longDay(dated[dated.length - 1].date!)}` : ""}`;
    const undated = dated.length && dated.length < all.length ? ` ${this.collection.say(all.length - dated.length)} ${all.length - dated.length === 1 ? "has" : "have"} no date.` : "";
    return `${say}${span}.${undated} Reading ${all.length === 1 ? "it" : "them all"} takes ${size.toLocaleString("en-US")} characters.`;
  }
  /** The items themselves, as text. The only thing here that shows their contents. */
  text(): string { return this.items().map(render).join("\n"); }

  /**
   * Makes a handle from any test of your own. `clause` goes into the label as it is,
   * and it is all a model will know about the step, so it has to say what `keep` does.
   */
  narrow(clause: string, keep: (items: Item[]) => Item[]): Handle { return new Handle(this.collection, this, { clause, keep }); }
  private with(other: Handle, how: string, keep: (has: (i: Item) => boolean) => Item[]) {
    if (other.collection !== this.collection) throw new HandleError("The two handles belong to different collections.");
    const how2 = other.parent ? other.origin().slice(other.collection.name.length + 2) : "everything";
    return this.narrow(`${how} ${other.name ? `${other.name} (${how2})` : `(${how2})`}`, () => { const theirs = new Set(other.items()); return keep((i) => theirs.has(i)); });
  }
  private field(name: string, also: string[] = []) {
    const all = this.collection.fields(), f = all.find((x) => x.name.toLowerCase() === name.trim().toLowerCase());
    if (f) return f;
    const names = [...also, ...all.map((x) => x.name)], near = closest(name, names);
    throw new HandleError(names.length ? `There is no field "${name}".${near ? ` Did you mean "${near}"?` : ""} There is ${names.join(", ")}.` : `These ${this.collection.say(2).slice(2)} have no fields.`);
  }
  private numeric(name: string) {
    const f = this.field(name);
    if (f.type !== "number") throw new HandleError(`${f.name} is not a number.`);
    return f.name;
  }
  private day(text: string, end: "from" | "to"): string {
    const p = readPeriod(text), years = this.collection.years();
    if (!p) throw new HandleError(`"${text}" is not a date here. Write it like "April 1"${years.length ? ` or "${years[0]}-04-01"` : ""}.`);
    if (p.month !== undefined && (p.month < 0 || p.month > 11)) throw new HandleError(`"${text}" has no such month.`);
    if (!years.length) p.year = undefined;
    else if (p.year === undefined) {
      if (years.length > 1) throw new HandleError(`These cover ${Math.min(...years)} to ${Math.max(...years)}, so "${text}" needs a year.`);
      p.year = years[0];
    }
    if (p.date !== undefined && (p.date < 1 || p.date > daysIn(p.month!, p.year))) throw new HandleError(`${MONTHS[p.month!]} has ${daysIn(p.month!, p.year)} days.`);
    return edge(p, end, years.length > 0);
  }
}

const num = (i: Item, field: string) => { const v = i.fields?.[field]; return typeof v === "number" ? v : NaN; };
function whole(n: number) {
  if (!Number.isInteger(n) || n < 1) throw new HandleError("The number has to be 1 or more.");
  return n;
}

/** One item as a model reads it. */
export function render(i: Item): string {
  const facts = Object.entries(i.fields ?? {}).flatMap(([k, v]) => (v === false ? [] : v === true ? [k] : [`${k} ${words(v).join(" and ")}`]));
  return [`${i.id}.`, i.date && `${longDay(i.date)}.`, facts.length && `${facts.join(", ")}.`, i.text].filter(Boolean).join(" ");
}

/** The nearest known word, if it is near enough to be a slip. */
export function closest(given: string, known: string[]): string | undefined {
  const best = known.map((k) => [distance(given.toLowerCase(), k.toLowerCase()), k] as const).sort((a, b) => a[0] - b[0])[0];
  return best && best[0] <= Math.max(1, Math.floor(given.length / 3)) ? best[1] : undefined;
}
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
