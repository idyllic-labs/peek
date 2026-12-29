/* One conversation about one collection. A model writes a line such as
     April = Journal.between("April 1", "April 30")
   and `run` returns the exact text it should be sent back, mistakes included. */
import { Collection, HandleError, type Item } from "./collection";
import { GROUP_LIMIT, Handle, READ_LIMIT, closest } from "./handle";

export type Result = { line: string; text: string } & (
  | { type: "handle"; handle: Handle }
  | { type: "number"; value: number }
  | { type: "groups"; value: [string, number][] }
  | { type: "size" }
  | { type: "read"; ids: string[] }
  | { type: "error" }
);
/** A notice names at most this many handles and counts the rest. */
const NEWS_LIMIT = 8;
type Answer = Result extends infer R ? (R extends Result ? Omit<R, "line"> : never) : never;
type Arg = string | number | Handle;
/** What a model can write after a dot. `takes` names the values: "Handle", "number", "value", or any word for quoted text. */
export type Operation = { takes: string[]; gives: "handle" | "answer" | "text"; needs?: "dates" | "numbers" | "fields"; optional?: true; run(h: Handle, a: any[]): Handle | Answer };

const number = (value: number): Answer => ({ type: "number", value, text: value.toLocaleString("en-US", { maximumFractionDigits: 2 }) });

/** What a model can do unless a session is given another table. The card is printed from the table, so it cannot promise anything else. */
export const operations: Record<string, Operation> = {
  between: { takes: ["date", "date"], gives: "handle", needs: "dates", run: (h, [a, b]) => h.between(a, b) },
  where: { takes: ["field", "value"], gives: "handle", needs: "fields", run: (h, [f, v]) => h.where(f, v) },
  containing: { takes: ["word"], gives: "handle", run: (h, [w]) => h.containing(w) },
  atLeast: { takes: ["field", "number"], gives: "handle", needs: "numbers", run: (h, [f, n]) => h.atLeast(f, n) },
  atMost: { takes: ["field", "number"], gives: "handle", needs: "numbers", run: (h, [f, n]) => h.atMost(f, n) },
  first: { takes: ["number"], gives: "handle", run: (h, [n]) => h.first(n) },
  last: { takes: ["number"], gives: "handle", run: (h, [n]) => h.last(n) },
  and: { takes: ["Handle"], gives: "handle", run: (h, [o]) => h.and(o) },
  or: { takes: ["Handle"], gives: "handle", run: (h, [o]) => h.or(o) },
  without: { takes: ["Handle"], gives: "handle", run: (h, [o]) => h.without(o) },
  count: { takes: [], gives: "answer", run: (h) => number(h.count()) },
  countDays: { takes: [], gives: "answer", needs: "dates", run: (h) => number(h.countDays()) },
  sum: { takes: ["field"], gives: "answer", needs: "numbers", run: (h, [f]) => number(h.sum(f)) },
  groupBy: { takes: ["field"], gives: "answer", run(h, [f]) {
    const value = h.groupBy(f), rest = value.slice(GROUP_LIMIT);
    const text = value.slice(0, GROUP_LIMIT).map(([k, n]) => `${k} ${n}`).join(", ");
    return { type: "groups", value, text: rest.length ? `${text}, and ${rest.length} more groups` : text || `${h.name ?? "This handle"} is empty.` };
  } },
  peek: { takes: [], gives: "answer", run: (h) => ({ type: "size", text: h.peek() }) },
  read: { takes: ['"all"'], optional: true, gives: "text", run(h, [all]) {
    if (all !== undefined && all !== "all") throw new HandleError('read() takes nothing, or "all".');
    const text = h.text();
    if (!text) return { type: "size", text: h.peek() };
    if (text.length > READ_LIMIT && !all) return { type: "size", text: `Nothing was read. ${h.peek()} Narrow it first, or call read("all").` };
    return { type: "read", ids: h.items().map((i) => i.id), text };
  } },
};

const applies = (o: Operation, c: Collection) =>
  o.needs === "dates" ? c.items().some((i) => i.date) : o.needs === "numbers" ? c.fields().some((f) => f.type === "number") : o.needs === "fields" ? c.fields().length > 0 : true;

export class Session {
  readonly handles = new Map<string, Handle>();
  readonly results: Result[] = [];
  /** The card as it was when the conversation began. */
  readonly opening: string;
  private told = new Map<Handle, Item[]>();
  private checked: number;

  readonly collection: Collection;
  readonly operations: Record<string, Operation>;
  constructor(collection: Collection, options: { operations?: Record<string, Operation> } = {}) {
    this.collection = collection;
    this.operations = options.operations ?? operations;
    const root = new Handle(collection);
    this.handles.set(collection.name, root);
    this.told.set(root, root.items());
    this.checked = collection.version;
    this.opening = this.card();
  }
  get root(): Handle { return this.handles.get(this.collection.name)!; }

  /** What a model is told before it writes anything, for the collection as it is now. */
  card(): string {
    const c = this.collection, all = c.items(), dated = all.filter((i) => i.date).length, fields = c.fields();
    const list = (gives: Operation["gives"]) => {
      const rows = [""];
      for (const [name, o] of Object.entries(this.operations)) if (o.gives === gives && applies(o, c)) {
        const op = `  ${name}(${o.takes.join(", ")})`;
        if (rows[rows.length - 1].length + op.length > 58) rows.push(op); else rows[rows.length - 1] += op;
      }
      return rows.join("\n");
    };
    return [
      `${c.name} is a handle to ${c.say(all.length)}. You have not read them.`,
      dated === all.length ? "Each has a date and text." : dated ? `${dated.toLocaleString("en-US")} of them have a date. All have text.` : "They have text and no dates.",
      ...fields.map((f) => `Field ${f.name}: ${f.type === "number" ? "a number" : f.values.length <= 12 && f.values.join().length < 160 ? f.values.join(", ") : `${f.values.length.toLocaleString("en-US")} different values`}.`),
      "These give you another handle:", list("handle"),
      "These give you an answer:", list("answer"),
      'This gives you the text: read(), or read("all") when it is long.',
      `Name a handle with =, one line at a time: Some = ${c.name}.first(10)`,
    ].join("\n");
  }

  /** Runs one line and returns what the model should be sent. It does not throw for a mistake in the line. */
  run(line: string): Result {
    let result: Result;
    // Labels already in the conversation are copies, and a copy can go out of date.
    const news = this.news();
    try {
      const answer = this.perform(line);
      result = { ...answer, line, text: news + answer.text };
    } catch (e) {
      if (!(e instanceof HandleError)) throw e;
      result = { type: "error", text: news + e.message, line };
    }
    this.results.push(result);
    return result;
  }

  /** Everything the model has been sent or has written so far. */
  transcript(): string { return [this.opening, ...this.results.flatMap((r) => [r.line, r.text])].join("\n"); }

  /** Names every handle that no longer points to what the model was last told. */
  private news(): string {
    if (this.checked === this.collection.version) return "";
    this.checked = this.collection.version;
    const changes: string[] = [];
    for (const [h, was] of this.told) {
      const now = h.items();
      if (was.length === now.length && was.every((x, i) => x === now[i])) continue;
      this.told.set(h, now);
      changes.push(was.length === now.length
        ? `${h.name} still has ${this.collection.say(now.length)}, but not all the same.`
        : `${h.name} had ${this.collection.say(was.length)} and now has ${now.length.toLocaleString("en-US")}.`);
    }
    const rest = changes.length - NEWS_LIMIT;
    return changes.length ? `Changed since you were told: ${changes.slice(0, NEWS_LIMIT).join(" ")}${rest > 0 ? ` So have ${rest} more.` : ""}\n` : "";
  }

  private find(name: string): Handle {
    const h = this.handles.get(name);
    if (h) return h;
    const names = [...this.handles.keys()], near = closest(name, names);
    throw new HandleError(`Nothing is named ${name}.${near ? ` Did you mean ${near}?` : ""} You have ${names.join(", ")}.`);
  }

  private perform(line: string): Answer {
    const { target, from: name, calls } = parse(line);
    if (target && this.handles.has(target)) throw new HandleError(`${target} is already a handle. Choose another name.`);
    const from = this.find(name);
    let now: Handle | Answer = from;
    for (const { op, args } of calls) {
      if (!(now instanceof Handle)) throw new HandleError(`${op}() needs a handle, and the call before it gave an answer.`);
      now = this.call(now, op, args);
    }
    if (!(now instanceof Handle)) {
      if (target) throw new HandleError("Only a handle can be named, and this gives an answer. Leave out the name.");
      return now;
    }
    if (target) {
      if (!calls.length) throw new HandleError(`${target} would be the same as ${name}. Narrow it, or keep using ${name}.`);
      now.name = target;
      this.handles.set(target, now);
      this.told.set(now, now.items());
    } else if (calls.length) throw new HandleError(`This gives a handle, so it needs a name. Write Name = ${line.trim()}`);
    return { type: "handle", handle: now, text: now.label() };
  }

  private call(h: Handle, name: string, given: Token[]): Handle | Answer {
    const op = Object.hasOwn(this.operations, name) ? this.operations[name] : undefined;
    if (!op) {
      const near = closest(name, Object.keys(this.operations));
      throw new HandleError(`There is no ${name}().${near ? ` Did you mean ${near}()?` : ` You can use ${Object.keys(this.operations).filter((o) => applies(this.operations[o], this.collection)).join(", ")}.`}`);
    }
    const { takes } = op, usage = `${name}(${takes.join(", ")})`;
    if (given.length > takes.length || (!op.optional && given.length < takes.length))
      throw new HandleError(takes.length ? `${name}() needs ${takes.length === 1 ? "one value" : "two values"}: ${usage}.` : `${name}() takes no values.`);
    return op.run(h, given.map((a, i): Arg => {
      if (takes[i] === "Handle") {
        if (a.name !== undefined) return this.find(a.name);
        throw new HandleError(`${name}() needs the name of a handle, without quotation marks.`);
      }
      if (takes[i] === "number") {
        if (a.number !== undefined) return +a.number;
        throw new HandleError(`${name}() needs a number: ${usage}.`);
      }
      if (a.text !== undefined) return a.text;
      if (takes[i] === "value" && (a.number ?? a.name) !== undefined && !this.handles.has(a.name ?? "")) return (a.number ?? a.name)!;
      throw new HandleError(`${name}() needs quotation marks around the ${takes[i].replace(/"/g, "")}: ${usage}.`);
    }));
  }
}

type Token = { name?: string; number?: string; text?: string; mark?: string };
type Call = { op: string; args: Token[] };
const TOKEN = /\s*(?:(?<name>[A-Za-z_]\w*)|(?<number>-?\d+(?:\.\d+)?)|"(?<text>[^"]*)"|(?<mark>[=.(),]))/y;

/** Name = From.operation(values).operation(values) */
export function parse(line: string): { target?: string; from: string; calls: Call[] } {
  const tokens: Token[] = [], end = line.trimEnd().length;
  for (let at = 0; at < end; at = TOKEN.lastIndex) {
    TOKEN.lastIndex = at;
    const m = TOKEN.exec(line);
    if (!m) {
      const rest = line.slice(at).trim();
      throw new HandleError(rest.startsWith('"') ? "A quotation mark is not closed." : `${JSON.stringify(rest[0])} does not belong here.`);
    }
    tokens.push(m.groups as Token);
  }
  let i = 0;
  const show = (t?: Token) => (t ? `before ${t.name ?? t.number ?? (t.text !== undefined ? `"${t.text}"` : t.mark)}` : "at the end");
  const mark = (c: string) => tokens[i]?.mark === c && !!++i;
  const need = (c: string) => { if (!mark(c)) throw new HandleError(`There should be a ${c} ${show(tokens[i])}.`); };
  const name = (what: string) => { const n = tokens[i]?.name; if (!n) throw new HandleError(`${what} is missing.`); i++; return n; };

  let from = name("The name of a handle"), target: string | undefined;
  if (mark("=")) { target = from; from = name("The name of a handle after ="); }
  const calls: Call[] = [];
  while (i < tokens.length) {
    need(".");
    const op = name("An operation after the dot"), args: Token[] = [];
    need("(");
    if (!mark(")")) {
      do {
        const t = tokens[i++];
        if (!t || t.mark) throw new HandleError(`A value is missing inside ${op}().`);
        args.push(t);
      } while (mark(","));
      need(")");
    }
    calls.push({ op, args });
  }
  return { target, from, calls };
}

/** The whole session as one tool that a model can call. The names follow the common JSON Schema form. */
export function asTool(session: Session, name = `ask_${session.collection.name.toLowerCase()}`) {
  return {
    name,
    description: session.card(),
    schema: { type: "object", properties: { line: { type: "string", description: "One line of the program." } }, required: ["line"], additionalProperties: false } as const,
    run: (input: { line: string }) => { const { type, text } = session.run(String(input?.line ?? "")); return { text, isError: type === "error" }; },
  };
}
