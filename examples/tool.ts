/* What passes between a program and a model that has been given a handle.
   No model is called. The lines a model would write are written here.
   bun examples/tool.ts */
import { Collection, Session, asTool, daybook } from "peek";

const session = new Session(new Collection(daybook, { name: "Journal" }));
const { name, description, schema, run } = asTool(session);

// Most model APIs take a tool in this form. Some call the last field "parameters" or "inputSchema".
console.log(JSON.stringify({ name, description, input_schema: schema }, null, 2));

const written = [
  'Tuba = Journal.containing("tuba")',
  "Tuba.peak()",
  "Tuba.peek()",
  "Tuba.first(3).read()",
];
for (const line of written) {
  // In a real loop the model sends this call, and the result goes back in the next request.
  const { text, isError } = run({ line });
  console.log(`\n${name}(${JSON.stringify({ line })})`);
  console.log(isError ? `error: ${text}` : text);
}
console.log(`\n${session.transcript().length.toLocaleString()} characters in all. Pasting every note takes ${session.root.text().length.toLocaleString()}.`);
