import { toIso } from "./format";

export type Cell = string | number | boolean | Date | null;
export type Table = { headers: string[]; rows: Cell[][] };

export type FieldKey = "client" | "pet" | "date" | "platform" | "service" | "price" | "fee" | "net";

export const FIELDS: { key: FieldKey; label: string; match: RegExp }[] = [
  { key: "client", label: "Client name", match: /client|owner|customer|name/i },
  { key: "pet", label: "Pet name", match: /pet|animal|dog|cat/i },
  { key: "date", label: "Date of service", match: /date|start|day|when/i },
  { key: "platform", label: "Platform", match: /platform|source|app|channel|via/i },
  { key: "service", label: "Service type", match: /service|type|kind|job/i },
  { key: "price", label: "Service price", match: /price|total|amount|gross|charge|rate/i },
  { key: "fee", label: "Platform fee", match: /fee|commission|cut/i },
  { key: "net", label: "Net profit", match: /net|payout|profit|earn|take.?home/i },
];

export async function readTable(file: File): Promise<Table> {
  const name = file.name.toLowerCase();
  let grid: Cell[][];
  if (name.endsWith(".csv") || file.type === "text/csv") {
    grid = parseCsv(await file.text());
  } else if (name.endsWith(".xlsx")) {
    const { readSheet } = await import("read-excel-file/browser");
    grid = (await readSheet(file)) as Cell[][];
  } else {
    throw new Error("That file type isn't supported. Use .xlsx or .csv (in Excel: File › Save As › CSV).");
  }
  const nonEmpty = grid.filter((r) => r.some((c) => c !== null && String(c).trim() !== ""));
  if (nonEmpty.length < 2) throw new Error("We couldn't find any rows under a header row in that file.");
  const [head, ...rows] = nonEmpty;
  return { headers: head!.map((h, i) => String(h ?? "").trim() || `Column ${i + 1}`), rows };
}

export function parseCsv(text: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      out.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    out.push(row);
  }
  return out;
}

export function guessMapping(headers: string[]): Record<FieldKey, number> {
  const used = new Set<number>();
  const map = {} as Record<FieldKey, number>;
  // Match the more specific fields first so "Net payout" isn't taken by "price".
  const order: FieldKey[] = ["net", "fee", "pet", "platform", "service", "date", "client", "price"];
  for (const key of order) {
    const f = FIELDS.find((x) => x.key === key)!;
    const i = headers.findIndex((h, idx) => !used.has(idx) && f.match.test(h));
    map[key] = i;
    if (i >= 0) used.add(i);
  }
  return map;
}

export function cellText(c: Cell | undefined) {
  if (c === null || c === undefined) return "";
  if (c instanceof Date) return toIso(c.getUTCFullYear(), c.getUTCMonth(), c.getUTCDate());
  return String(c).trim();
}

export function parseMoney(c: Cell | undefined) {
  if (typeof c === "number") return c;
  const n = Number(cellText(c).replace(/[$,\s]/g, "").replace(/^\((.*)\)$/, "-$1"));
  return Number.isFinite(n) ? n : null;
}

function parseOneDate(s: string): string | null {
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return toIso(+m[1]!, +m[2]! - 1, +m[3]!);
  m = s.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{2,4})$/);
  if (m) {
    const y = m[3]!.length === 2 ? 2000 + +m[3]! : +m[3]!;
    return toIso(y, +m[1]! - 1, +m[2]!);
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : toIso(d.getFullYear(), d.getMonth(), d.getDate());
}

export function parseDateCell(c: Cell | undefined): { start: string; end?: string } | null {
  if (c instanceof Date) return { start: cellText(c) };
  const s = cellText(c);
  if (!s) return null;
  const parts = s.split(/\s+(?:-|–|to)\s+/);
  const start = parseOneDate(parts[0]!);
  if (!start) return null;
  const end = parts[1] ? parseOneDate(parts[1]) : null;
  return end && end > start ? { start, end } : { start };
}

export const TEMPLATE_CSV =
  "Client name,Pet name,Date of service,Platform,Service type,Service price,Platform fee,Net profit\n" +
  "Jordan Lee,Biscuit · Dog,2026-12-02 - 2026-12-05,Rover,Boarding,240,48,192\n";
