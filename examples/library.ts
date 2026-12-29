/* Handles as an ordinary library, with nothing between you and the methods.
   bun examples/library.ts */
import { Collection, Session, daybook } from "peek";

const journal = new Collection(daybook, { name: "Journal" });
const all = new Session(journal).root;

const april = all.between("April 1", "April 30");
const umbrellas = april.where("kind", "umbrella");
console.log(umbrellas.label());
console.log(umbrellas.count(), "umbrellas on", umbrellas.countDays(), "days");

// Change a note. The handles that already exist answer for the new collection.
const note = umbrellas.items()[0];
journal.put({ ...note, fields: { ...note.fields, kind: "glove" } });
console.log(umbrellas.label());
