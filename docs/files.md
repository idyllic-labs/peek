# Your own files

```sh
bun run play path/to/notes
bun run play path/to/rows.jsonl --name Orders --noun order
```

Files are read and never changed. They are checked again before each line, so an edit made in another program shows up in the next reply.

## A folder of Markdown or text

Each `.md`, `.markdown`, `.mdx` or `.txt` file is one item. Folders inside it are included. Hidden folders and `node_modules` are not.

- **Fields** come from front matter at the top of the file: `key: value`, `key: [a, b]`, and lists with one `- item` on each line. Nested values are skipped. The folder is a field too.
- **The date** comes from the front matter, or from a file name that contains one, such as `2025-03-02.md`. The time a file was saved is not used.

## A JSONL file or a JSON array

Each object is one item.

- **The text** is the first of `text`, `content`, `body`, `message`, `note`, `description`, `summary` and `title` that is found. Choose another with `--text`.
- **The date** is the first of `date`, `day`, `created_at`, `createdAt`, `created`, `timestamp`, `time` and `updated_at` that can be read as one. Choose another with `--date`.
- **Other values** become fields if they are text, numbers, yes or no, or lists of text and numbers. Nested objects are left out.

The prompt prints which fields it chose and which it left out.

## Anything else

`Collection` takes any list of objects with an `id` and a `text`, and optionally a `date` and `fields`.

```ts
import { Collection, Session } from "peek";

const letters = new Collection(
  [{ id: "1", text: "Come at once.", date: "2025-03-02", fields: { from: "Ruth" } }],
  { name: "Letters", noun: "letter" },
);
console.log(new Session(letters).run('Letters.where("from", "Ruth").count()').text);
```

```text
1
```
