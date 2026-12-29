/* Draws the two diagrams in the README from the library itself, so the numbers
   and labels in them are the ones it gives.   bun assets/draw.ts */
import { Collection, Session, daybook } from "peek";

const INK = { ground: "#0f1012", panel: "#17181c", mark: "#34363f", text: "#f1efe8", body: "#b4b8c1", blue: "#8fb8ff", dim: "#52698f", dark: "#0f1830" };
const W = 880, FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";
const safe = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const text = (x: number, y: number, s: string, fill = INK.text, more = "") => `<text x="${x}" y="${y}" fill="${fill}"${more}>${safe(s)}</text>`;
const bold = ` font-weight="700"`, right = ` text-anchor="end"`;
const page = (h: number, title: string, about: string, body: string[]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" font-family="${FONT}" font-size="20" role="img"><title>${title}</title><desc>${about}</desc>\n<rect width="${W}" height="${h}" rx="20" fill="${INK.ground}"/>\n${body.join("\n")}\n</svg>\n`;
/** Breaks a line between words. */
const wrap = (s: string, wide: number) => s.split(" ").reduce<string[]>((r, w) => (r.at(-1)! + w).length < wide ? [...r.slice(0, -1), `${r.at(-1)}${w} `] : [...r, `${w} `], [""]).map((l) => l.trim());
/** Many small marks as one path. */
const marks = (at: [number, number][], w: number, h: number, fill: string) => `<path fill="none" stroke="${fill}" stroke-width="${h}" stroke-linecap="round" d="${at.map(([x, y]) => `M${+(x + h / 2).toFixed(1)} ${+(y + h / 2).toFixed(1)}h${+(w - h).toFixed(1)}`).join("")}"/>`;

const session = new Session(new Collection(daybook, { name: "Journal" }));
const lines = ['April = Journal.between("April 1", "April 30")', 'Umbrellas = April.where("kind", "umbrella")', "Umbrellas.count()"];
const replies = lines.map((l) => session.run(l).text);
const question = "How many umbrellas came in during April?";
const n = (v: number) => v.toLocaleString("en-US");
const inside = `${session.transcript()}\n${question}`.length, outside = session.root.text().length;
const april = new Set(session.handles.get("April")!.items()), umbrellas = session.handles.get("Umbrellas")!, lit = new Set(umbrellas.items());

{ // What enters the model, beside what stays outside.
  const out: string[] = [`<rect x="20" y="20" width="${W - 40}" height="374" rx="16" fill="${INK.panel}"/>`];
  let y = 62;
  out.push(text(44, y, "Enters the model", INK.text, bold), text(W - 44, y, `${n(inside)} characters`, INK.text, bold + right));
  y += 42; out.push(text(44, y, `An introduction of ${session.opening.length} characters, then:`, INK.body));
  y += 34; out.push(text(44, y, question));
  y += 8;
  lines.forEach((l, i) => {
    y += 32; out.push(text(44, y, l, INK.blue));
    for (const part of wrap(replies[i], 62)) { y += 27; out.push(text(44, y, part)); }
  });
  y = 442;
  out.push(text(44, y, "Stays outside", INK.text, bold), text(W - 44, y, `${n(outside)} characters`, INK.text, bold + right));
  const spot = daybook.map((note, i): [number, number] => {
    const [m, d] = note.date.split("-").map(Number); let k = 0; while (daybook[i - k - 1]?.date === note.date) k++;
    return [44 + (m - 1) * 67 + k * 14.2, y + 22 + (d - 1) * 9.4];
  });
  const of = (want: (i: number) => boolean) => spot.filter((_, i) => want(i));
  out.push(marks(of((i) => !april.has(daybook[i])), 11.4, 6, INK.mark), marks(of((i) => april.has(daybook[i]) && !lit.has(daybook[i])), 11.4, 6, INK.dim), marks(of((i) => lit.has(daybook[i])), 11.4, 6, INK.blue));
  "JFMAMJJASOND".split("").forEach((m, i) => out.push(text(44 + i * 67, y + 340, m, i === 3 ? INK.text : INK.body)));
  await Bun.write(new URL("context.svg", import.meta.url), page(808, "What enters the model and what stays outside", `The model receives ${inside} characters: an introduction, a question, three lines and their replies. The ${daybook.length} notes stay outside. The ${april.size} from April are lit, and the ${lit.size} umbrellas among them are brighter.`, out));
}

{ // How a handle works out its label and its notes.
  const out: string[] = [], tag = (y: number, name: string, wide: number) => `<path d="M44 ${y} l16 -23 h${wide} a9 9 0 0 1 9 9 v28 a9 9 0 0 1 -9 9 h-${wide}z" fill="${INK.blue}"/><circle cx="62" cy="${y}" r="4.500" fill="${INK.ground}"/>${text(78, y + 7, name, INK.dark, bold)}`.replace("4.500", "4.5");
  const cord = (y: number) => `<path d="M100 ${y + 23} V${y + 61}" stroke="${INK.blue}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  out.push(text(44, 54, "Handle", INK.body), text(290, 54, "What it keeps", INK.body));
  [["Journal", `the collection, ${daybook.length} notes`], ["April", "Journal, and one step:", "between April 1 and April 30"], ["Umbrellas", "April, and one step:", "kind umbrella"]].forEach(([name, a, b], i) => {
    const y = 104 + i * 84;
    out.push(tag(y, name, 150)); if (i < 2) out.push(cord(y));
    out.push(text(290, b ? y - 6 : y + 7, a)); if (b) out.push(text(290, y + 21, b, INK.blue));
  });
  out.push(`<rect x="20" y="326" width="${W - 40}" height="230" rx="16" fill="${INK.panel}"/>`, text(44, 366, "What it works out when asked", INK.body));
  out.push(text(44, 408, "Its label", INK.text, bold), text(610, 408, "Its notes", INK.text, bold));
  wrap(umbrellas.label(), 42).forEach((l, i) => out.push(text(44, 444 + i * 29, l)));
  out.push(marks(Array.from({ length: lit.size }, (_, i): [number, number] => [610 + (i % 5) * 42, 428 + Math.floor(i / 5) * 25]), 32, 15, INK.blue));
  await Bun.write(new URL("how.svg", import.meta.url), page(576, "How a handle works", "Three handles hang from one another. Journal holds the notes. April keeps Journal and one step, between April 1 and April 30. Umbrellas keeps April and one step, kind umbrella. The label and the notes are both worked out from those steps.", out));
}
