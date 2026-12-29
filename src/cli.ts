#!/usr/bin/env bun
import { createInterface } from "node:readline";
import { parseArgs } from "node:util";
import { Collection, HandleError } from "./collection";
import { daybook } from "./daybook";
import { openPath, type Opened } from "./files";
import { Handle } from "./handle";
import { serve } from "./mcp";
import { Session, operations, type Result } from "./session";

const HELP = `peek [path] [options]

  path               A folder of Markdown, a .jsonl file or a .json array.
                     Without one you get the daybook of a lost property office.

  -e, --run <line>   Run a line and leave. Repeat it for more lines.
  --name <name>      What the collection is called, such as Journal.
  --noun <noun>      What one thing in it is called, such as letter.
  --text <field>     The field of a row that holds its text.
  --date <field>     The field that holds its date.
  --mcp              Serve the collection to a model over standard input and output.
  -h, --help

At the prompt
  .card              What a model is told first.
  .sent              Everything a model would have received and written so far.
  .handles           Every handle and how it was made.
  .quit`;

const tty = !!process.stdout.isTTY && !process.env.NO_COLOR || !!process.env.FORCE_COLOR;
const paint = (code: string) => (s: string) => (tty ? `\x1b[${code}m${s}\x1b[0m` : s);
const blue = paint("38;5;117"), accent = paint("38;5;111"), pink = paint("38;5;217"), amber = paint("38;5;221"), quiet = paint("38;5;245"), bold = paint("1");
const n = (v: number) => v.toLocaleString("en-US");

function main() {
  let args;
  try {
    args = parseArgs({ allowPositionals: true, options: { run: { type: "string", short: "e", multiple: true }, name: { type: "string" }, noun: { type: "string" }, text: { type: "string" }, date: { type: "string" }, mcp: { type: "boolean" }, help: { type: "boolean", short: "h" } } });
  } catch (e) { return fail((e as Error).message); }
  const { values, positionals } = args;
  if (values.help) return console.log(HELP);
  if (positionals.length > 1) return fail("Give one path at a time.");

  let opened: Opened;
  try {
    opened = positionals[0]
      ? openPath(positionals[0], values)
      : { collection: new Collection(daybook, { name: values.name ?? "Journal", noun: values.noun }), remarks: [], refresh: () => 0 };
  } catch (e) { if (e instanceof HandleError) return fail(e.message); throw e; }

  const session = new Session(opened.collection);
  const refresh = () => { try { opened.refresh(); } catch (e) { if (!(e instanceof HandleError)) throw e; console.error(pink(`${e.message} Keeping the last version that could be read.`)); } };
  if (values.mcp) return serve(session, refresh);
  if (values.run) {
    let bad = false;
    for (const line of values.run) { const r = session.run(line); show(session, r, true); bad ||= r.type === "error"; }
    console.log(quiet(sizes(session)));
    process.exitCode = bad ? 1 : 0;
    return;
  }
  prompt(session, opened, refresh);
}

function prompt(session: Session, opened: Opened, refresh: () => void) {
  const { collection: c } = opened, root = c.name, fields = c.fields();
  const typed = !!process.stdin.isTTY;
  console.log(`${bold(root)}  ${c.say(c.items().length)}`);
  console.log(map(session.root));
  for (const r of opened.remarks) console.log(quiet(r));
  console.log(quiet(`A model would be told ${n(session.opening.length)} characters about them. Type .card to read that.`));
  const kind = fields.find((f) => f.type === "text" && f.values.length > 1 && f.values.length <= 24);
  const dated = c.items().find((i) => i.date);
  console.log(`\nTry  ${accent(dated && !c.years().length ? `April = ${root}.between("April 1", "April 30")` : kind ? `Some = ${root}.where("${kind.name}", "${kind.values[0]}")` : `Some = ${root}.first(5)`)}`);
  console.log(`or   ${accent(`${root}.peek()`)}, and .help for the rest.\n`);

  const complete = (line: string): [string[], string] => {
    const op = /(\w+)\.(\w*)$/.exec(line), word = /([\w.]*)$/.exec(line)![1];
    if (op) { const hits = Object.keys(operations).filter((o) => o.startsWith(op[2])).map((o) => `${op[1]}.${o}(`); return [hits, `${op[1]}.${op[2]}`]; }
    return [[...session.handles.keys(), ".card", ".sent", ".handles", ".help", ".quit"].filter((h) => h.startsWith(word)), word];
  };
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: typed, completer: complete, prompt: typed ? accent("› ") : "" });
  rl.prompt();
  rl.on("line", (raw) => {
    const line = raw.trim();
    if (line === ".quit" || line === ".exit") return rl.close();
    if (line === ".help") console.log(HELP.slice(HELP.indexOf("At the prompt")) + `\n\nOperations\n  ${Object.entries(operations).map(([k, o]) => `${k}(${o.takes.join(", ")})`).join("  ").replace(/(.{1,72})(?:  |$)/g, "$1\n  ").trimEnd()}`);
    else if (line === ".card") console.log(session.opening);
    else if (line === ".sent") console.log(session.transcript());
    else if (line === ".handles") for (const h of session.handles.values()) console.log(`${"  ".repeat(h.lineage().filter((x) => x.name).length - 1)}${h.label()}`);
    else if (line.startsWith(".")) console.log(pink(`There is no ${line}. Type .help.`));
    else if (line) { refresh(); show(session, session.run(line), !typed); console.log(quiet(sizes(session))); }
    rl.prompt();
  });
  rl.on("close", () => { if (typed) console.log(); });
}

function show(session: Session, r: Result, echo: boolean) {
  if (echo) console.log(accent(`› ${r.line}`));
  if (r.type === "error") return console.log(pink(r.text));
  if (r.type === "handle") { console.log(blue(r.text)); return console.log(map(r.handle)); }
  if (r.type === "groups" && r.value.length > 1) {
    const most = Math.max(...r.value.map(([, v]) => v)), wide = Math.max(...r.value.slice(0, 24).map(([k]) => k.length));
    if (r.text.startsWith("Changed since")) console.log(amber(r.text.split("\n")[0]));
    for (const [k, v] of r.value.slice(0, 24)) console.log(`${k.padEnd(wide)}  ${blue("█".repeat(Math.max(1, Math.round((v / most) * 32))))} ${v}`);
    if (r.value.length > 24) console.log(`and ${r.value.length - 24} more groups`);
    return;
  }
  console.log(r.type === "read" ? amber(r.text) : r.text);
}

/** The whole collection from its first day to its last, with this handle's part lit. */
function map(h: Handle): string {
  const all = h.collection.items().filter((i) => i.date), wide = 60;
  if (all.length < 2) return quiet("");
  const at = (d: string) => +new Date(`${d.length === 5 ? `2001-${d === "02-29" ? "02-28" : d}` : d}T00:00:00Z`);
  const a = at(all[0].date!), b = at(all[all.length - 1].date!), slot = (d: string) => Math.min(wide - 1, Math.floor(((at(d) - a) / Math.max(1, b - a)) * wide));
  const total = new Array<number>(wide).fill(0), mine = new Array<number>(wide).fill(0);
  for (const i of all) total[slot(i.date!)]++;
  for (const i of h.items()) if (i.date) mine[slot(i.date)]++;
  const top = Math.max(...total), bar = (v: number) => "▁▂▃▄▅▆▇█"[Math.min(7, Math.ceil((v / top) * 8) - 1)];
  return total.map((t, i) => (h.parent && mine[i] ? blue(bar(mine[i])) : t ? quiet(h.parent ? "·" : bar(t)) : " ")).join("");
}

function sizes(session: Session): string {
  const sent = session.transcript().length, all = session.root.text().length;
  return `${n(sent)} characters so far. Pasting everything takes ${n(all)}.`;
}
function fail(message: string) { console.error(pink(message)); process.exitCode = 1; }

main();
