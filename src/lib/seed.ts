export type Unit = "per night" | "per visit" | "per 30 min" | "per day" | "per walk";
export const UNITS: Unit[] = ["per night", "per visit", "per 30 min", "per day", "per walk"];

export type Service = { id: string; name: string; unit: Unit; price: number };
export type Platform = { id: string; name: string; fee: number; services: Service[] };

export type Booking = {
  id: string;
  start: string;
  end?: string;
  /** The client record this booking belongs to. */
  clientId: string;
  /** Display name, filled in from the client record. */
  client: string;
  pet: string;
  platform: string;
  service: string;
  price: number;
  feePct: number;
  startTime?: string;
  endTime?: string;
};

/** A booking as created or edited; the display name comes from the client record. */
export type NewBooking = Omit<Booking, "id" | "client">;

export type Pet = { name: string; kind: string; meta?: string; notes?: string };

export type Client = {
  id: string;
  name: string;
  pets: Pet[];
  platforms: string[];
  since?: string;
  phone?: string;
  email?: string;
  address?: string;
  /** Net and booking count from before the bookings kept in the app. */
  pastNet: number;
  pastBookings: number;
  pastLast?: string;
  pastLastService?: string;
};

export const PRESET_SERVICES: { name: string; unit: Unit }[] = [
  { name: "Dog walking", unit: "per 30 min" },
  { name: "Drop-in visit", unit: "per visit" },
  { name: "Boarding", unit: "per night" },
  { name: "House sitting", unit: "per night" },
  { name: "Doggy day care", unit: "per day" },
];

export const STANDARD_FEES: Record<string, number> = { rover: 20, wag: 40, private: 0 };

const svc = (name: string, unit: Unit, price: number): Service => ({
  id: name.toLowerCase().replace(/\s+/g, "-"),
  name,
  unit,
  price,
});

export const SEED_PLATFORMS: Platform[] = [
  {
    id: "rover",
    name: "Rover",
    fee: 20,
    services: [
      svc("Boarding", "per night", 60),
      svc("House sitting", "per night", 70),
      svc("Drop-in visit", "per visit", 25),
      svc("Dog walking", "per 30 min", 22),
      svc("Doggy day care", "per day", 40),
    ],
  },
  {
    id: "wag",
    name: "Wag",
    fee: 40,
    services: [svc("Dog walking", "per walk", 30), svc("Drop-in visit", "per visit", 25)],
  },
  {
    id: "private",
    name: "Private",
    fee: 0,
    services: [svc("Drop-in visit", "per visit", 45), svc("Boarding", "per night", 45)],
  },
];

let n = 0;
const b = (x: Omit<Booking, "id" | "clientId">): Booking => ({ id: `seed-${++n}`, clientId: x.client.toLowerCase().replace(/\s+/g, "-"), ...x });

export const SEED_BOOKINGS: Booking[] = [
  b({ start: "2026-12-02", end: "2026-12-05", client: "Jordan Lee", pet: "Biscuit · Dog", platform: "rover", service: "Boarding", price: 240, feePct: 20 }),
  b({ start: "2026-12-04", client: "Priya Shah", pet: "Mochi · Cat", platform: "private", service: "Drop-in visit", price: 45, feePct: 0 }),
  b({ start: "2026-12-06", client: "Sam Whitaker", pet: "Duke · Dog", platform: "wag", service: "Dog walking", price: 30, feePct: 40 }),
  b({ start: "2026-12-07", end: "2026-12-09", client: "Elena Park", pet: "Pepper & Salt", platform: "rover", service: "Boarding", price: 180, feePct: 20 }),
  b({ start: "2026-12-10", client: "Marcus Bell", pet: "Luna · Dog", platform: "wag", service: "Drop-in visit", price: 25, feePct: 40 }),
  b({ start: "2026-12-12", end: "2026-12-14", client: "Priya Shah", pet: "Mochi · Cat", platform: "private", service: "Boarding", price: 135, feePct: 0 }),
  b({ start: "2026-12-15", client: "Hannah Cole", pet: "Otis · Dog", platform: "rover", service: "House sitting", price: 35, feePct: 20 }),
  b({ start: "2026-12-18", end: "2026-12-22", client: "Tom Nguyen", pet: "Kiwi · Bird", platform: "rover", service: "House sitting", price: 200, feePct: 20 }),
  b({ start: "2026-11-28", client: "Tom Nguyen", pet: "Kiwi · Bird", platform: "rover", service: "Drop-in visit", price: 25, feePct: 20 }),
  b({ start: "2026-11-25", client: "Hannah Cole", pet: "Otis · Dog", platform: "rover", service: "House sitting", price: 70, feePct: 20 }),
  b({ start: "2026-11-22", end: "2026-11-24", client: "Priya Shah", pet: "Mochi · Cat", platform: "private", service: "Boarding", price: 135, feePct: 0 }),
  b({ start: "2026-11-20", client: "Sam Whitaker", pet: "Duke · Dog", platform: "wag", service: "Dog walking", price: 30, feePct: 40 }),
  b({ start: "2026-11-18", client: "Marcus Bell", pet: "Luna · Dog", platform: "wag", service: "Drop-in visit", price: 25, feePct: 40 }),
  b({ start: "2026-11-07", end: "2026-11-09", client: "Elena Park", pet: "Pepper & Salt", platform: "rover", service: "Boarding", price: 180, feePct: 20 }),
  b({ start: "2026-11-14", end: "2026-11-16", client: "Jordan Lee", pet: "Biscuit · Dog", platform: "rover", service: "Boarding", price: 180, feePct: 20 }),
  b({ start: "2026-11-21", client: "Ava Moreno", pet: "Clover · Rabbit", platform: "wag", service: "Drop-in visit", price: 25, feePct: 40 }),
  b({ start: "2026-11-15", client: "Leah Kim", pet: "Nala · Dog", platform: "rover", service: "Dog walking", price: 22, feePct: 20 }),
  b({ start: "2026-10-30", client: "Jordan Lee", pet: "Biscuit · Dog", platform: "rover", service: "Drop-in visit", price: 25, feePct: 20 }),
];

type ClientSeed = Omit<Client, "pastNet" | "pastBookings"> & { lifetimeNet: number; lifetimeBookings: number };

const CLIENT_SEEDS: ClientSeed[] = [
  { id: "priya-shah", name: "Priya Shah", pets: [{ name: "Mochi", kind: "Cat", meta: "Domestic shorthair · 6 yrs" }], platforms: ["private"], since: "Jan 2025", phone: "(415) 555-0118", email: "priya.shah@email.com", lifetimeNet: 2860, lifetimeBookings: 24 },
  {
    id: "jordan-lee",
    name: "Jordan Lee",
    pets: [{ name: "Biscuit", kind: "Dog", meta: "Golden Retriever · 4 yrs · 70 lb", notes: "Allergic to chicken. Two walks a day, loves the park on Larkin." }],
    platforms: ["rover"],
    since: "Mar 2025",
    phone: "(415) 555-0142",
    email: "jordan.lee@email.com",
    address: "2140 Larkin St, San Francisco",
    lifetimeNet: 2410,
    lifetimeBookings: 18,
  },
  { id: "elena-park", name: "Elena Park", pets: [{ name: "Pepper & Salt", kind: "Dogs", meta: "Two schnauzers · 3 and 5 yrs" }], platforms: ["rover"], since: "Jun 2025", lifetimeNet: 1980, lifetimeBookings: 15 },
  { id: "tom-nguyen", name: "Tom Nguyen", pets: [{ name: "Kiwi", kind: "Bird", meta: "Cockatiel · 2 yrs" }], platforms: ["rover", "private"], since: "Aug 2025", lifetimeNet: 1340, lifetimeBookings: 9 },
  { id: "sam-whitaker", name: "Sam Whitaker", pets: [{ name: "Duke", kind: "Dog", meta: "Boxer · 7 yrs" }], platforms: ["wag"], since: "Feb 2025", lifetimeNet: 1120, lifetimeBookings: 31 },
  { id: "hannah-cole", name: "Hannah Cole", pets: [{ name: "Otis", kind: "Dog", meta: "Beagle · 5 yrs" }], platforms: ["rover"], since: "Sep 2025", lifetimeNet: 960, lifetimeBookings: 12 },
  { id: "marcus-bell", name: "Marcus Bell", pets: [{ name: "Luna", kind: "Dog", meta: "Husky mix · 3 yrs" }], platforms: ["wag"], since: "Apr 2025", lifetimeNet: 740, lifetimeBookings: 22 },
  { id: "ava-moreno", name: "Ava Moreno", pets: [{ name: "Clover", kind: "Rabbit", meta: "Holland Lop · 1 yr" }], platforms: ["wag"], since: "Oct 2025", lifetimeNet: 540, lifetimeBookings: 6 },
  { id: "leah-kim", name: "Leah Kim", pets: [{ name: "Nala", kind: "Dog", meta: "Shiba Inu · 2 yrs" }], platforms: ["rover"], since: "Nov 2025", lifetimeNet: 480, lifetimeBookings: 5 },
  { id: "jorge-ramirez", name: "Jorge Ramirez", pets: [{ name: "Pickles", kind: "Cat" }], platforms: ["private"], since: "Jul 2026", lifetimeNet: 180, lifetimeBookings: 4, pastLast: "2026-10-03", pastLastService: "Drop-in visit" },
];

export const net = (bk: Booking) => bk.price - (bk.price * bk.feePct) / 100;

export const SEED_CLIENTS: Client[] = CLIENT_SEEDS.map(({ lifetimeNet, lifetimeBookings, ...c }) => {
  const own = SEED_BOOKINGS.filter((bk) => bk.clientId === c.id);
  return {
    ...c,
    pastNet: lifetimeNet - own.reduce((s, bk) => s + net(bk), 0),
    pastBookings: lifetimeBookings - own.length,
  };
});
