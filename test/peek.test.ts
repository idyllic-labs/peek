import { describe, expect, test } from "bun:test";
import { Collection, Handle, READ_LIMIT, Session, asTool, daybook, operations, parse, render, type Item, type Operation } from "../src";
import { longDay, readPeriod, toDay } from "../src/dates";

const small = (): Item[] => [
  { id: "1", date: "03-31", fields: { kind: "umbrella" }, text: "Black. It rained." },
  { id: "2", date: "04-01", fields: { kind: "umbrella", claimed: true }, text: "Left on the train in the rain." },
  { id: "3", date: "04-01", fields: { kind: "glove", claimed: false }, text: "Left, off the last train." },
  { id: "4", date: "04-30", fields: { kind: "umbrella" }, text: "Green." },
  { id: "5", date: "05-01", fields: { kind: "glove" }, text: "A right one." },
];
function open(items: Iterable<Item> = small()) {
  const collection = new Collection(items, { name: "Journal" }), session = new Session(collection);
  return { collection, session, run: (l: string) => session.run(l), text: (l: string) => session.run(l).text, h: session.root };
}

describe("narrowing", () => {
  test("a range includes both ends and gives a handle without any item text", () => {
    const { text } = open();
    expect(text('April = Journal.between("April 1", "April 30")')).toBe("April: 3 notes. Journal, between April 1 and April 30.");
    expect(text("April.count()")).toBe("3");
    expect(text("April.countDays()")).toBe("2");
  });
  test("a month stands for all of its days", () => {
    const { h } = open();
    expect(h.between("April", "May").count()).toBe(4);
    expect(h.between("Apr 1", "april 30").count()).toBe(3);
  });
  test("a label says how the handle was made, from the collection down", () => {
    const { text } = open();
    text('Spring = Journal.between("March", "May")');
    expect(text('Kept = Spring.where("kind", "umbrella").where("claimed", "yes")')).toBe("Kept: 1 note. Journal, between March 1 and May 31, kind umbrella, claimed.");
  });
  test("handles can be given to other handles", () => {
    const { text } = open();
    text('U = Journal.where("kind", "umbrella")'); text('C = Journal.where("claimed", "yes")'); text('G = Journal.where("kind", "glove")');
    expect(text("Both = U.and(C)")).toBe("Both: 1 note. Journal, kind umbrella, also in C (claimed).");
    expect(text("Either = G.or(C)")).toContain("3 notes");
    expect(text("Rest = U.without(C)")).toContain("2 notes");
  });
  test("containing matches whole words, so rain does not find train", () => {
    const { h } = open();
    expect(h.containing("rain").count()).toBe(1);
    expect(h.containing("RAINED").count()).toBe(1);
    expect(h.containing(".*").count()).toBe(0);
    expect(new Collection([{ id: "a", text: "Le café." }, { id: "b", text: "cafés" }]) && new Handle(new Collection([{ id: "a", text: "Le café." }, { id: "b", text: "cafés" }])).containing("café").count()).toBe(1);
  });
  test("numbers and lists", () => {
    const { h, text } = open([{ id: "a", text: "x", fields: { minutes: 10, parts: ["pad", "Cable"] } }, { id: "b", text: "y", fields: { minutes: 90.5, parts: ["cable", "cable"] } }, { id: "c", text: "z" }]);
    expect(h.atLeast("minutes", 10).count()).toBe(2);
    expect(h.atMost("Minutes", 10).count()).toBe(1);
    expect(h.sum("minutes")).toBe(100.5);
    expect(h.where("parts", "cable").count()).toBe(2);
    expect(h.groupBy("parts")).toEqual([["pad", 1], ["Cable", 1], ["cable", 1], ["no parts", 1]]);
    expect(text('Journal.sum("parts")')).toBe("parts is not a number.");
  });
  test("items without a date come last and are outside every range", () => {
    const { h } = open([{ id: "a", text: "x" }, ...small()]);
    expect(h.items().at(-1)!.id).toBe("a");
    expect(h.between("January", "December").count()).toBe(5);
    expect(h.peek()).toContain("1 note has no date.");
  });
});

describe("dates", () => {
  test("stored dates", () => {
    expect([toDay("2024-02-29"), toDay("2023-02-29"), toDay("2024-04-12T09:00:00Z"), toDay(1712880000), toDay(1712880000000), toDay("12/04/2024"), toDay("04-31"), toDay(7)])
      .toEqual(["2024-02-29", undefined, "2024-04-12", "2024-04-12", "2024-04-12", undefined, undefined, undefined]);
    expect(longDay("2024-04-02")).toBe("April 2, 2024");
  });
  test("written dates", () => {
    expect(readPeriod("April 2, 2024")).toEqual({ month: 3, date: 2, year: 2024 });
    expect(readPeriod("2024-04")).toEqual({ year: 2024, month: 3 });
    expect(readPeriod("Easter")).toBeUndefined();
  });
  test("a day needs its year when the collection covers several", () => {
    const { text, h } = open([{ id: "a", date: "2023-04-01", text: "x" }, { id: "b", date: "2024-04-01", text: "y" }]);
    expect(text('A = Journal.between("April 1", "April 30")')).toBe('These cover 2023 to 2024, so "April 1" needs a year.');
    expect(h.between("April 2024", "April 2024").count()).toBe(1);
    expect(h.between("2023", "2023").origin()).toBe("Journal, between January 1, 2023 and December 31, 2023");
    expect(h.groupBy("month")).toEqual([["April 2023", 1], ["April 2024", 1]]);
  });
});

describe("labels", () => {
  test("follow the items", () => {
    const { collection, session, text } = open();
    text('April = Journal.between("April", "April")'); text('Umbrellas = April.where("kind", "umbrella")'); text("Rest = April.without(Umbrellas)");
    collection.put({ ...collection.get("3")!, fields: { kind: "umbrella" } });
    expect(session.handles.get("Umbrellas")!.label()).toContain("3 notes");
    expect(session.handles.get("Rest")!.label()).toContain("0 notes");
    collection.remove("2");
    expect(session.handles.get("April")!.label()).toBe("April: 2 notes. Journal, between April 1 and April 30.");
  });
  test("the next reply names every label in the conversation that has gone out of date, once", () => {
    const { collection, text } = open();
    text('U = Journal.where("kind", "umbrella")');
    collection.remove("4");
    expect(text("U.count()")).toBe("Changed since you were told: Journal had 5 notes and now has 4. U had 3 notes and now has 2.\n2");
    expect(text("U.count()")).toBe("2");
    collection.put({ ...collection.get("1")!, text: "Blue." });
    expect(text("Journal.count()")).toBe("Changed since you were told: Journal still has 4 notes, but not all the same. U still has 2 notes, but not all the same.\n4");
    collection.put({ id: "9", date: "12-01", text: "Unrelated", fields: { kind: "glove" } });
    expect(text("U.count()")).toBe("Changed since you were told: Journal had 4 notes and now has 5.\n2");
    collection.remove("9");
    expect(text("U.cuont()")).toStartWith("Changed since you were told: Journal had 5 notes and now has 4.\nThere is no cuont().");
  });
  test("after any run of edits, old handles agree with a program run from the start", () => {
    let seed = 7; const pick = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    const program = ['A = Journal.between("March", "September")', 'B = A.where("kind", "umbrella")', 'C = Journal.containing("the")', "D = B.or(C)", "E = A.without(D)", "F = E.first(12)", "G = D.and(A).last(9)"];
    const { collection, session, run } = open(daybook);
    program.forEach(run);
    for (let i = 0; i < 300; i++) {
      const n = daybook[pick(700)], roll = pick(3);
      if (roll === 0) collection.remove(n.id); else collection.put({ ...n, date: daybook[pick(700)].date, fields: { ...n.fields, kind: roll === 1 ? "umbrella" : n.fields.kind } });
      if (i % 30) continue;
      const fresh = new Session(collection); program.forEach((l) => fresh.run(l));
      for (const k of "ABCDEFG") expect(session.handles.get(k)!.label()).toBe(fresh.handles.get(k)!.label());
      for (const k of "ABCDEFG") expect(session.handles.get(k)!.items()).toEqual(fresh.handles.get(k)!.items());
    }
  });
  test("an item that is put back returns to its place", () => {
    const { collection } = open(), n = collection.get("2")!;
    collection.remove("2"); collection.put(n);
    expect(collection.items().map((i) => i.id)).toEqual(["1", "2", "3", "4", "5"]);
  });
});

describe("reading", () => {
  test("peek gives the exact size of what read returns", () => {
    const { text } = open();
    expect(text("Journal.peek()")).toContain(`${text("Journal.read()").length} characters`);
  });
  test("a long read has to be asked for", () => {
    const { run } = open(daybook), r = run("Journal.read()"), all = run('Journal.read("all")');
    expect(r.type).toBe("size");
    expect(r.text).toStartWith("Nothing was read.");
    expect(all.type === "read" && all.ids.length).toBe(700);
    expect(all.text.length).toBeGreaterThan(READ_LIMIT);
  });
  test("empty handles", () => {
    const { text } = open(); text('June = Journal.between("June", "June")');
    for (const op of ["peek()", "read()", 'groupBy("kind")']) expect(text(`June.${op}`)).toBe("June is empty.");
    expect(text("June.count()")).toBe("0");
  });
  test("no item text reaches the transcript until something is read", () => {
    const { session, run } = open(daybook);
    ['April = Journal.between("April", "April")', 'U = April.where("kind", "umbrella")', "U.count()", "U.peek()", 'Journal.groupBy("month")', "Journal.countDays()"].forEach(run);
    const sent = session.transcript();
    expect(daybook.filter((n) => n.text.length > 20 && sent.includes(n.text))).toEqual([]);
  });
  test("many groups are cut short", () => {
    const { text } = open(Array.from({ length: 60 }, (_, i) => ({ id: String(i), text: "x", fields: { who: `p${i}` } })));
    expect(text('Journal.groupBy("who")')).toEndWith("and 36 more groups");
  });
});

describe("mistakes", () => {
  test.each([
    ["Journal.countDay()", "There is no countDay(). Did you mean countDays()?"],
    ["Journl.count()", "Nothing is named Journl. Did you mean Journal? You have Journal."],
    ['A = Journal.between("April 1")', "between() needs two values: between(date, date)."],
    ['A = Journal.between("April 31", "May 2")', "April has 30 days."],
    ['A = Journal.between("May 2", "April 1")', "May 2 is after April 1. Put the earlier date first."],
    ['A = Journal.between("Easter", "May 2")', '"Easter" is not a date here. Write it like "April 1".'],
    ['A = Journal.where("kind", "umbrela")', 'No note has the kind "umbrela". Did you mean "umbrella"? It can be umbrella, glove.'],
    ['A = Journal.where("sort", "glove")', 'There is no field "sort". There is kind, claimed.'],
    ['A = Journal.without("April")', "without() needs the name of a handle, without quotation marks."],
    ["A = Journal.first(0)", "The number has to be 1 or more."],
    ["A = Journal.first(1.5)", "The number has to be 1 or more."],
    ["Journal.count().count()", "count() needs a handle, and the call before it gave an answer."],
    ["A = Journal.count()", "Only a handle can be named, and this gives an answer. Leave out the name."],
    ["Journal.first(1)", "This gives a handle, so it needs a name. Write Name = Journal.first(1)"],
    ["Journal = Journal.first(1)", "Journal is already a handle. Choose another name."],
    ["A = Journal", "A would be the same as Journal. Narrow it, or keep using Journal."],
    ["Journal.count(", "A value is missing inside count()."],
    ["Journal.count", "There should be a ( at the end."],
    ['Journal.containing("umbrella', "A quotation mark is not closed."],
    ["Journal; drop", '";" does not belong here.'],
    ["", "The name of a handle is missing."],
  ])("%s", (line, message) => {
    const { run, session } = open(), r = run(line);
    expect(r).toMatchObject({ type: "error", text: message });
    expect([...session.handles.keys()]).toEqual(["Journal"]);
  });
  test("names from the prototype chain are not operations", () => {
    for (const op of ["constructor", "toString", "__proto__", "hasOwnProperty"]) expect(open().run(`Journal.${op}()`).type).toBe("error");
  });
  test("the caller is told about bad data", () => {
    expect(() => new Collection([{ id: "1", text: "" }, { id: "1", text: "" }])).toThrow('Two items have the id "1".');
    expect(() => new Collection([{ id: "1", text: "", date: "yesterday" }])).toThrow("is not a day");
    expect(() => new Handle(new Collection(small())).and(new Handle(new Collection([])))).toThrow("different collections");
  });
});

describe("what a model is offered", () => {
  test("the card lists each operation that applies and no other", () => {
    const card = open().session.card();
    for (const op of Object.keys(operations)) expect(card.includes(`${op}(`)).toBe(!["atLeast", "atMost", "sum"].includes(op));
    expect(open([{ id: "1", text: "plain" }]).session.card()).not.toContain("between(");
  });
  test("one tool, and a mistake is marked as an error", () => {
    const tool = asTool(open().session);
    expect(tool.name).toBe("ask_journal");
    expect(tool.run({ line: "Journal.count()" })).toEqual({ text: "5", isError: false });
    expect(tool.run({ line: "nope" }).isError).toBe(true);
    expect(tool.run({} as never).isError).toBe(true);
  });
  test("an operation added to the table is offered, labelled and corrected like the others", () => {
    const longerThan: Operation = { takes: ["number"], gives: "handle", run: (h, [n]) => h.narrow(`longer than ${n} characters`, (all) => all.filter((i) => i.text.length > n)) };
    const s = new Session(new Collection(small(), { name: "Journal" }), { operations: { ...operations, longerThan } });
    expect(s.card()).toContain("longerThan(number)");
    expect(s.run("Long = Journal.longerThan(20)").text).toBe("Long: 2 notes. Journal, longer than 20 characters.");
    expect(s.run("X = Journal.longrThan(20)").text).toBe("There is no longrThan(). Did you mean longerThan()?");
    expect(open().session.card()).not.toContain("longerThan");
  });
  test("spaces do not matter, and values can be written plainly", () => {
    expect(parse(" A=Journal . first( 3 )  ")).toMatchObject({ target: "A", from: "Journal", calls: [{ op: "first" }] });
    expect(open().text('A = Journal.where("claimed", yes)')).toContain("1 note");
  });
});

test("the daybook has 700 notes in order, at most four a day", () => {
  expect(daybook.length).toBe(700);
  expect(daybook.every((n, i) => !i || n.date >= daybook[i - 1].date)).toBe(true);
  const days = new Map<string, number>(); for (const n of daybook) days.set(n.date, (days.get(n.date) ?? 0) + 1);
  expect(Math.max(...days.values())).toBeLessThanOrEqual(4);
  expect(render(daybook[1])).toStartWith("2. January 1. kind umbrella, claimed. Black umbrella");
});
