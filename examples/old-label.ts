/* A label in a conversation is a copy, so it can go out of date.
   Here the collection changes while the conversation is going on.
   bun examples/old-label.ts */
import { Collection, Session, daybook } from "peek";

const journal = new Collection(daybook, { name: "Journal" });
const session = new Session(journal);
const say = (line: string) => console.log(`> ${line}\n${session.run(line).text}\n`);

say('Tuba = Journal.containing("tuba")');

journal.put({ id: "701", date: "12-31", fields: { kind: "letter", claimed: false }, text: "Postcard. The tuba has a new mouthpiece and sends its regards." });

say("Tuba.count()");
say("Tuba.count()");
