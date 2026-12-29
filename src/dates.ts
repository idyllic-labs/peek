/* Days are kept as "2024-04-12", or as "04-12" in a collection that has no
   years, such as a diary that repeats. Both sort correctly as text. */

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const two = (n: number) => String(n).padStart(2, "0");

/** How many days a month has. Without a year, February has 29, so no real day is refused. */
export const daysIn = (month: number, year?: number) =>
  month === 1 && (year === undefined || (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0))) ? 29 : LENGTHS[month];

/** "2024-04-12" becomes "April 12, 2024", and "04-12" becomes "April 12". */
export function longDay(day: string): string {
  const parts = day.split("-"), [m, d] = parts.slice(-2);
  return `${MONTHS[+m - 1]} ${+d}${parts.length === 3 ? `, ${+parts[0]}` : ""}`;
}

/** Reads a stored date: "2024-04-12", "04-12", a longer timestamp, or a number of seconds or milliseconds. */
export function toDay(value: unknown): string | undefined {
  if (value instanceof Date) return Number.isNaN(+value) ? undefined : value.toISOString().slice(0, 10);
  if (typeof value === "number" && value > 1e8) return toDay(new Date(value < 1e11 ? value * 1000 : value));
  const [, y, m, d] = /^\s*(?:(\d{4})-)?(\d{2})-(\d{2})(?!\d)/.exec(String(value)) ?? [];
  if (!m || +m < 1 || +m > 12 || +d < 1 || +d > daysIn(+m - 1, y ? +y : undefined)) return undefined;
  return `${y ? `${y}-` : ""}${m}-${d}`;
}

export type Period = { year?: number; month?: number; date?: number };

/** Reads what a person or a model writes: "April 1", "April 1, 2024", "2024-04-01", "April", "April 2024" or "2024". */
export function readPeriod(text: string): Period | undefined {
  const t = text.trim();
  const number = /^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/.exec(t);
  if (number) return { year: +number[1], ...(number[2] && { month: +number[2] - 1 }), ...(number[3] && { date: +number[3] }) };
  const [, name = "", date, year] = /^([a-z]{3,})\.?(?:\s+(\d{1,2})(?!\d))?(?:,?\s+(\d{4}))?$/i.exec(t) ?? [];
  const month = name ? MONTHS.findIndex((m) => m.toLowerCase().startsWith(name.toLowerCase())) : -1;
  if (month < 0) return undefined;
  return { month, ...(date && { date: +date }), ...(year && { year: +year }) };
}

/** The first or the last day of a period, in the form the collection stores. */
export function edge(p: Period, end: "from" | "to", hasYears: boolean): string {
  const month = p.month ?? (end === "from" ? 0 : 11);
  const date = p.date ?? (end === "from" ? 1 : daysIn(month, p.year));
  return `${hasYears ? `${String(p.year).padStart(4, "0")}-` : ""}${two(month + 1)}-${two(date)}`;
}
