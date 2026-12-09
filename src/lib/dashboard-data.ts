export type Platform = "rover" | "wag" | "private";

export const PLATFORMS: { key: Platform; label: string }[] = [
  { key: "rover", label: "Rover" },
  { key: "wag", label: "Wag" },
  { key: "private", label: "Private" },
];

export const PLATFORM_BG: Record<Platform, string> = {
  rover: "bg-[var(--rover)]",
  wag: "bg-[var(--wag)]",
  private: "bg-[var(--private)]",
};

export const KPIS = {
  netProfit: { label: "Net profit · 2026", value: "$38,420", delta: "+18% vs 2025" },
  taxSetAside: {
    label: "Save for taxes · 30%",
    value: "$11,526",
    note: "Take-home after tax: $26,894",
  },
  rest: [
    { label: "Gross booked", value: "$46,900", note: "562 bookings" },
    { label: "Fees paid", value: "$8,480", note: "18.1% of gross" },
    { label: "Avg net per booking", value: "$68.40", note: "+$5.10 vs 2025", positive: true },
  ],
};

export const CHART_MAX = 5000;
export const CHART_TICKS = [5000, 4000, 3000, 2000, 1000, 0];

export type MonthNet = { month: string; rover: number; wag: number; private: number; partial?: boolean };

export const MONTHLY_NET: MonthNet[] = [
  { month: "Jan", rover: 1500, wag: 600, private: 510 },
  { month: "Feb", rover: 1390, wag: 550, private: 510 },
  { month: "Mar", rover: 1700, wag: 710, private: 600 },
  { month: "Apr", rover: 1790, wag: 640, private: 710 },
  { month: "May", rover: 2100, wag: 800, private: 710 },
  { month: "Jun", rover: 2500, wag: 910, private: 910 },
  { month: "Jul", rover: 2810, wag: 1000, private: 1110 },
  { month: "Aug", rover: 2610, wag: 950, private: 1000 },
  { month: "Sep", rover: 1990, wag: 710, private: 800 },
  { month: "Oct", rover: 1900, wag: 640, private: 840 },
  { month: "Nov", rover: 2300, wag: 750, private: 950 },
  { month: "Dec", rover: 1790, wag: 710, private: 1000, partial: true },
];

export type ServiceNet = { name: string; net: number; swatch: string; fill: string };

export const NET_BY_SERVICE: ServiceNet[] = [
  { name: "Boarding", net: 15840, swatch: "bg-[var(--service-boarding)]", fill: "fill-[var(--service-boarding)]" },
  { name: "House sitting", net: 9860, swatch: "bg-[var(--service-house-sitting)]", fill: "fill-[var(--service-house-sitting)]" },
  { name: "Dog walking", net: 6120, swatch: "bg-[var(--service-dog-walking)]", fill: "fill-[var(--service-dog-walking)]" },
  { name: "Drop-in visit", net: 4310, swatch: "bg-[var(--service-drop-in)]", fill: "fill-[var(--service-drop-in)]" },
  { name: "Day care", net: 2290, swatch: "bg-[var(--service-day-care)]", fill: "fill-[var(--service-day-care)]" },
];

export const AVG_PROFIT: { service: string; avg: string }[] = [
  { service: "Boarding", avg: "$52" },
  { service: "House sitting", avg: "$61" },
  { service: "Dog walking", avg: "$17" },
  { service: "Drop-in visit", avg: "$22" },
  { service: "Day care", avg: "$34" },
];

export const AVG_INSIGHT = "House sitting earns the most per booking, about 4× a dog walk.";

export const TOP_CLIENTS: { initials: string; name: string; meta: string; net: string; platform: Platform }[] = [
  { initials: "PS", name: "Priya Shah", meta: "Mochi · 24 bookings", net: "$2,860", platform: "private" },
  { initials: "JL", name: "Jordan Lee", meta: "Biscuit · 18 bookings", net: "$2,410", platform: "rover" },
  { initials: "EP", name: "Elena Park", meta: "Pepper & Salt · 15 bookings", net: "$1,980", platform: "rover" },
  { initials: "TN", name: "Tom Nguyen", meta: "Kiwi · 9 bookings", net: "$1,340", platform: "rover" },
  { initials: "SW", name: "Sam Whitaker", meta: "Duke · 31 bookings", net: "$1,120", platform: "wag" },
];

export const UPCOMING: { day: string; date: number; client: string; service: string; platform: Platform }[] = [
  { day: "FRI", date: 4, client: "Priya Shah", service: "Drop-in · Mochi", platform: "private" },
  { day: "SUN", date: 6, client: "Sam Whitaker", service: "Walk · Duke", platform: "wag" },
  { day: "MON", date: 7, client: "Elena Park", service: "Boarding · 3 nights", platform: "rover" },
  { day: "WED", date: 9, client: "Hannah Cole", service: "House sitting", platform: "rover" },
];

export const UPCOMING_TOTAL = "$412 expected";
