# Peek

Peek lets an AI narrow, count and search your data without loading it into the prompt.

![A field of small notes. One month lights up and a cord ties it to a tag that says April. Some of its notes rise, and a second tag says Umbrellas.](assets/hero.gif)

The model gets a **handle**, which is a name for the data with a line saying what it holds. It can ask a handle for a smaller part, for a count, for the number of characters in it, or for the text itself. Ordinary code goes through the data and sends back a short reply.

You need [Bun](https://bun.sh) 1.2 or later.

```sh
git clone https://github.com/idyllic-labs/peek.git
cd peek
bun install
bun run play
```

That opens a prompt where you write the lines a model would write. You can also [try it in the browser](https://idylliclabs.com/projects/peek).

## Example

The repository includes 700 invented notes, the daybook of a railway lost property office. This program finds the umbrellas handed in during April. To run it, save it as `umbrellas.ts` in the repository and type `bun umbrellas.ts`.

```ts
import { Collection, Session, daybook } from "peek";

const session = new Session(new Collection(daybook, { name: "Journal" }));

console.log(session.run('April = Journal.between("April 1", "April 30")').text);
console.log(session.run('Umbrellas = April.where("kind", "umbrella")').text);
console.log(session.run("Umbrellas.count()").text);
```

```text
April: 61 notes. Journal, between April 1 and April 30.
Umbrellas: 20 notes. Journal, between April 1 and April 30, kind umbrella.
20
```

The strings given to `run` stand in for the lines a model would write, and the three printed lines are the replies it would receive. `Journal`, `April` and `Umbrellas` are handles. None of the notes themselves have been sent. Counting an introduction, the question, the three lines and their replies, the conversation is 847 characters long. The notes are 65,370.

![Two parts. "Enters the model, 847 characters" shows the question, three lines and their replies. "Stays outside, 65,370 characters" shows 700 small marks in twelve months, with April lit and its 20 umbrellas brightest.](assets/context.svg)

## The prompt

`bun run play` starts with the daybook. After each line it shows how long the conversation would be so far, including the lines the model wrote. Type `.card` to read the introduction, `.sent` for the whole conversation, or `.help`.

![A terminal session. April is narrowed from the journal and grouped by kind as a bar chart. A misspelled peak() is answered with "Did you mean peek()?"](assets/terminal.png)

The [playground](https://idylliclabs.com/projects/peek) runs the same code in the browser. It lights the notes a handle holds, and you can open one, change it and see every answer follow.

![The playground answering "What is still unclaimed from December, leaving out gloves?" Four tags on a cord narrow 700 notes to 39, which are lit in the December column.](assets/playground.png)

## Your own data

Give it a folder of Markdown, a JSONL file or a JSON array. Your files are read and never changed. This example uses a bicycle workshop's records.

```sh
bun run play examples/repairs.jsonl --name Repairs --noun repair
```

Use `-e` to run lines and leave.

```sh
bun run play examples/repairs.jsonl --name Repairs --noun repair \
  -e 'Long = Repairs.atLeast("minutes", 60)' \
  -e 'Long.sum("minutes")'
```

```text
› Long = Repairs.atLeast("minutes", 60)
Long: 8 repairs. Repairs, minutes at least 60.
·▄  ··   ▄ ▄·  ▄   ·· ▄  ·   ··         ▄· ·    · ▄  ··   ·▄
› Long.sum("minutes")
730
827 characters so far. Pasting everything takes 3,381.
```

[Your own files](docs/files.md) explains how dates and fields are found. [Operations](docs/operations.md) lists everything a line can do.

## With a model

`--mcp` offers the data to any program that supports the [Model Context Protocol](https://modelcontextprotocol.io), as a single tool. Most take a configuration like this one, with full paths.

```json
{
  "mcpServers": {
    "notes": { "command": "bun", "args": ["/path/to/peek/src/cli.ts", "/path/to/notes", "--mcp"] }
  }
}
```

For an agent of your own, `asTool(session)` returns a name, a description, a JSON Schema and a `run` function. [`examples/tool.ts`](examples/tool.ts) prints them with a sample conversation and does not call a model.

A connected model can read the data. Whatever it reads goes to the company that runs it.

## What is inside

| Part | |
| --- | --- |
| [`src/collection.ts`](src/collection.ts) | The items, their order, and the fields they have in common |
| [`src/handle.ts`](src/handle.ts) | Narrowing, answers and labels |
| [`src/session.ts`](src/session.ts) | One conversation: reads a line, runs it and writes the reply |
| [`src/files.ts`](src/files.ts) | Markdown, JSONL and JSON |
| [`src/cli.ts`](src/cli.ts), [`src/mcp.ts`](src/mcp.ts) | The prompt and the protocol server |
| [`src/daybook.ts`](src/daybook.ts) | A year at the lost property office |
| [`examples/`](examples) | Four short programs and two sets of sample files |

There are no dependencies when it runs. To use it in another project, type `bun link` here and `bun link peek` there. That also puts a `peek` command on your path, which does the same as `bun run play`.

## How it works

A handle keeps two things, the handle it came from and the step that narrowed it. The label a model reads and the items behind it are both worked out from those, so they agree even after the data changes.

![Three tags hang on a cord. Journal keeps 700 notes. April keeps Journal and the step "between April 1 and April 30". Umbrellas keeps April and the step "kind umbrella". Below, the label and the 20 notes of Umbrellas are both worked out from those steps.](assets/how.svg)

A label that was sent earlier can still go out of date. The session remembers what the model was told, and its next reply names any handle that has changed. This is what [`examples/old-label.ts`](examples/old-label.ts) prints after a note is added, in part.

```text
> Tuba.count()
Changed since you were told: Journal had 700 notes and now has 701. Tuba had 27 notes and now has 28.
28
```

## Add an operation

An operation says what it takes, what it gives and how to run. This one keeps notes above a certain length.

```ts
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
```

```text
Long: 3 notes. Journal, longer than 150 characters.
```

The model's introduction now lists `longerThan(number)`. The complete program is [`examples/new-operation.ts`](examples/new-operation.ts).

## What it does not do

- **It does not understand the data.** `containing("rain")` finds that word and misses a downpour. A question that needs judgment about every note still needs every note to be read, and then a handle saves nothing.
- **It has not been measured with a model.** The tests cover labels, answers and sizes. They do not show how well a model uses them.
- **It tells a model about changes only when it replies.** A model that never asks again keeps the old answer.
- **It does not make untrusted data safe.** Field names and values appear in the introduction, before anything is read.
- **It keeps everything in memory** and sorts it again after each change.

## What we learned

A prototype gave Claude the right notes for April under a description that said April to June. The description had been copied from the larger collection. A model that has not read the notes cannot check their label, so the label should be made from the same steps that selected them. The [write-up](https://idylliclabs.com/projects/peek#write-up) follows this into the labels a model has already been sent.

## Related work

- [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp) from Anthropic and [Code Mode](https://blog.cloudflare.com/code-mode/) from Cloudflare have the model write code that filters data before it is read.
- [Recursive Language Models](https://arxiv.org/abs/2512.24601), by Alex Zhang, Tim Kraska and Omar Khattab, keep a long prompt outside the model, which examines it with code and can call itself on the pieces.
- Object references and database views are the older ideas underneath.

## Development

```sh
bun test
bun run check
```

`bun assets/draw.ts` draws the two diagrams again from the library.

## License

[MIT](LICENSE). Made by William Chen at [Idyllic Labs](https://idylliclabs.com). The lost property office, the allotment and the bicycle workshop are invented.
