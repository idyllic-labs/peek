/* Adding an operation of your own.
   bun examples/new-operation.ts */
import { Collection, Session, daybook, operations, type Operation } from "peek";

const longerThan: Operation = {
  takes: ["number"],
  gives: "handle",
  // The text becomes part of the label, so it has to describe the test beside it.
  run: (handle, [n]) => handle.narrow(`longer than ${n} characters`, (notes) => notes.filter((note) => note.text.length > n)),
};

const journal = new Collection(daybook, { name: "Journal" });
const session = new Session(journal, { operations: { ...operations, longerThan } });

console.log(session.run("Long = Journal.longerThan(150)").text);
console.log(session.run("Long.count()").text);
