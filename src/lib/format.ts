const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

/** Fixed "today" so sample data and prerendered pages stay consistent. */
export const TODAY = "2026-12-08";

export function money(n: number, { cents = true }: { cents?: boolean } = {}) {
  const abs = Math.abs(n).toLocaleString("en-US", {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
  return n < 0 ? `−$${abs}` : `$${abs}`;
}

export const fee = (n: number) => (n === 0 ? "$0.00" : `−${money(n)}`);

export function parseDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m: m - 1, d };
}

export function toIso(y: number, m: number, d: number) {
  const date = new Date(Date.UTC(y, m, d));
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number) {
  const { y, m, d } = parseDate(iso);
  return toIso(y, m, d + days);
}

export function daysBetween(a: string, b: string) {
  const pa = parseDate(a);
  const pb = parseDate(b);
  return Math.round((Date.UTC(pb.y, pb.m, pb.d) - Date.UTC(pa.y, pa.m, pa.d)) / 86400000);
}

export function shortDate(iso: string) {
  const { m, d } = parseDate(iso);
  return `${MONTHS[m]} ${d}`;
}

export function longDate(iso: string) {
  const { y, m, d } = parseDate(iso);
  return `${MONTHS[m]} ${d}, ${y}`;
}

export function dateRange(start: string, end?: string) {
  return end && end !== start ? `${shortDate(start)} – ${shortDate(end)}` : shortDate(start);
}

export function weekday(iso: string) {
  const { y, m, d } = parseDate(iso);
  return DAYS[new Date(Date.UTC(y, m, d)).getUTCDay()];
}

export function monthName(m: number) {
  return MONTHS[m];
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function pct(part: number, whole: number) {
  return whole === 0 ? 0 : Math.round((part / whole) * 100);
}

/** Half-hour slots from 6:00 AM to 10:00 PM. */
export const TIMES = Array.from({ length: 33 }, (_, i) => {
  const mins = 6 * 60 + i * 30;
  const h = Math.floor(mins / 60);
  return `${((h + 11) % 12) + 1}:${mins % 60 === 0 ? "00" : "30"} ${h < 12 ? "AM" : "PM"}`;
});
