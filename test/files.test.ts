import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Collection, Session } from "../src";
import { frontMatter, openPath } from "../src/files";
import { answer } from "../src/mcp";

const dir = mkdtempSync(join(tmpdir(), "peek-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const file = (name: string, text: string) => { const f = join(dir, name); mkdirSync(join(f, ".."), { recursive: true }); writeFileSync(f, text); return f; };

describe("Markdown", () => {
  test("front matter, dates from file names, folders, and hidden files left alone", () => {
    file("md/2024/2024-04-02 walk.md", "---\r\nmood: good\r\ntags: [sea, \"long walk\"]\r\n---\r\nWalked.\r\n");
    file("md/plain.md", "No front matter.\n\n---\n\nA rule is not front matter.");
    file("md/given.md", "---\ndate: 2024-05-01\nmiles: 3\ndone: true\n---\nText");
    file("md/.hidden/x.md", "secret"); file("md/node_modules/y.md", "secret"); file("md/picture.png", "x");
    const { collection: c } = openPath(join(dir, "md"));
    expect(c.name).toBe("Md");
    expect(c.items()).toEqual([
      { id: "2024/2024-04-02 walk.md", text: "Walked.", date: "2024-04-02", fields: { folder: "2024", mood: "good", tags: ["sea", "long walk"] } },
      { id: "given.md", text: "Text", date: "2024-05-01", fields: { miles: 3, done: true } },
      { id: "plain.md", text: "No front matter.\n\n---\n\nA rule is not front matter.", fields: {} },
    ]);
  });
  test("the plain part of YAML", () => {
    expect(frontMatter("a: 1\nzip: 01234\nb: 'two: three'\nc:\n  - x\n  - y\nd:\n  e: nested\nf: # nothing\ng: no\nh: >\n  folded"))
      .toMatchObject({ a: 1, zip: "01234", b: "two: three", c: ["x", "y"], g: false });
  });
  test("edits on disk reach handles that already exist", () => {
    file("live/a.md", "one"); file("live/b.md", "two");
    const { collection, refresh } = openPath(join(dir, "live"), { name: "Live" }), s = new Session(collection);
    s.run("Two = Live.first(2)");
    expect(refresh()).toBe(0);
    rmSync(join(dir, "live/a.md")); file("live/c.md", "three!");
    expect(refresh()).toBe(2);
    expect(s.run('Two.read()').text).toBe("Changed since you were told: Live still has 2 notes, but not all the same. Two still has 2 notes, but not all the same.\nb.md. two\nc.md. three!");
  });
});

describe("rows", () => {
  test("finds the text, the date and the fields, and says what it left out", () => {
    const f = file("rows.jsonl", '{"id":7,"body":"Hello","created_at":"2024-04-02T10:00:00Z","who":"Ann","n":2,"meta":{"a":1},"gone":null}\n\n{"id":8,"body":"Bye","created_at":1712880000,"who":"Bo","n":3,"tags":["x"]}\n');
    const { collection, remarks } = openPath(f);
    expect(collection.items()).toEqual([
      { id: "7", text: "Hello", date: "2024-04-02", fields: { who: "Ann", n: 2 } },
      { id: "8", text: "Bye", date: "2024-04-12", fields: { who: "Bo", n: 3, tags: ["x"] } },
    ]);
    expect(remarks).toEqual(['Text is "body" and the date is "created_at".', "Left out because they are nested: meta."]);
  });
  test("ids that repeat are replaced by line numbers", () => {
    expect(openPath(file("same.json", '[{"id":1,"text":"a"},{"id":1,"text":"b"}]')).collection.items().map((i) => i.id)).toEqual(["1", "2"]);
  });
  test.each([
    ["bad.jsonl", '{"text":"a"}\n{oops', "bad.jsonl is not valid JSON on line 2."],
    ["list.jsonl", "[1]", "Line 1 of list.jsonl is not an object."],
    ["object.json", "{}", "object.json has to be a JSON array."],
    ["none.jsonl", '{"a":1}', "None of the rows has a field that looks like text. Choose one with --text: a."],
    ["empty.jsonl", "\n", "has no rows."],
    ["picture.png", "x", "is not a kind of file"],
  ])("%s", (name, text, message) => { const f = file(name, text); expect(() => openPath(f)).toThrow(message); });
  test("a named field has to exist", () => {
    expect(() => openPath(file("t.jsonl", '{"text":"a"}'), { text: "words" })).toThrow('No row has a field called "words". There is text.');
  });
});

test("the server answers in the protocol's shape", () => {
  const s = new Session(new Collection([{ id: "1", text: "a" }], { name: "Notes" }));
  const ask = (method: string, params?: object) => answer(s, { jsonrpc: "2.0", id: 1, method, params }) as any;
  expect(ask("initialize", { protocolVersion: "2025-06-18" }).result.capabilities).toEqual({ tools: {} });
  expect(ask("tools/list").result.tools[0]).toMatchObject({ name: "ask_notes", inputSchema: { required: ["line"] } });
  expect(ask("tools/call", { name: "ask_notes", arguments: { line: "Notes.count()" } }).result).toEqual({ content: [{ type: "text", text: "1" }], isError: false });
  expect(ask("tools/call", { name: "other" }).error.code).toBe(-32602);
  expect(ask("resources/list").error.code).toBe(-32601);
  expect(answer(s, { jsonrpc: "2.0", method: "notifications/initialized" })).toBeUndefined();
});
