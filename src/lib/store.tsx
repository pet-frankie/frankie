"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import * as actions from "@/app/actions";
import { initials } from "./format";
import { net, type Booking, type Client, type Platform } from "./seed";

export type Toast = { message: string; action?: { label: string; onClick: () => void }; error?: boolean };

/** A panel another page wants the Earnings page to open: Add booking (optionally for a client) or Service rates. */
export type BookingDraftRequest = { client?: string; rates?: boolean };

export type InitialData = {
  platforms: Platform[];
  clients: Client[];
  bookings: Booking[];
  persisted: boolean;
  user: { name: string; email: string } | null;
};

type Store = {
  /** False when the app runs on sample data and changes aren't saved anywhere. */
  persisted: boolean;
  /** The signed-in sitter, or null in sample-data mode. */
  user: InitialData["user"];
  platforms: Platform[];
  setPlatforms: (p: Platform[]) => void;
  bookings: Booking[];
  addBookings: (b: Omit<Booking, "id">[]) => void;
  updateBooking: (id: string, patch: Partial<Booking>) => void;
  deleteBookings: (ids: string[]) => void;
  clients: Client[];
  addClient: (c: Omit<Client, "id" | "pastNet" | "pastBookings">) => Client;
  toast: Toast | null;
  showToast: (t: Toast) => void;
  dismissToast: () => void;
  bookingRequest: BookingDraftRequest | null;
  requestBooking: (r: BookingDraftRequest) => void;
  clearBookingRequest: () => void;
};

const StoreContext = createContext<Store | null>(null);

const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

export function StoreProvider({ initial, children }: { initial: InitialData; children: ReactNode }) {
  const [platforms, setPlatformsState] = useState(initial.platforms);
  const [bookings, setBookings] = useState(initial.bookings);
  const [clients, setClients] = useState(initial.clients);
  const [toast, setToast] = useState<Toast | null>(null);
  const [bookingRequest, setBookingRequest] = useState<BookingDraftRequest | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = useCallback((t: Toast) => {
    clearTimeout(toastTimer.current);
    setToast(t);
    toastTimer.current = setTimeout(() => setToast(null), t.error ? 10000 : 6000);
  }, []);

  // Changes show right away; the save runs in the background and reports if it fails.
  const persist = useCallback(
    (save: Promise<void>) =>
      save.catch((e: unknown) => {
        console.error(e);
        showToast({ message: "Couldn't save that change. Refresh the page and try again.", error: true });
      }),
    [showToast],
  );

  const addClient = useCallback(
    (c: Omit<Client, "id" | "pastNet" | "pastBookings">) => {
      const client: Client = { ...c, id: newId("client"), pastNet: 0, pastBookings: 0 };
      setClients((prev) => [...prev, client]);
      persist(actions.createClient(client));
      return client;
    },
    [persist],
  );

  const value = useMemo<Store>(
    () => ({
      persisted: initial.persisted,
      user: initial.user,
      platforms,
      setPlatforms: (next) => {
        setPlatformsState(next);
        persist(actions.savePlatforms(next));
      },
      bookings,
      addBookings: (list) => {
        const withIds = list.map((x) => ({ ...x, id: newId("bk") }));
        setBookings((prev) => [...prev, ...withIds]);
        persist(actions.saveBookings(withIds));
      },
      updateBooking: (id, patch) => {
        setBookings((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)));
        persist(actions.updateBooking(id, patch));
      },
      deleteBookings: (ids) => {
        setBookings((prev) => prev.filter((x) => !ids.includes(x.id)));
        persist(actions.deleteBookings(ids));
      },
      clients,
      addClient,
      toast,
      showToast,
      dismissToast: () => setToast(null),
      bookingRequest,
      requestBooking: setBookingRequest,
      clearBookingRequest: () => setBookingRequest(null),
    }),
    [initial.persisted, initial.user, platforms, bookings, clients, addClient, toast, showToast, bookingRequest, persist],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

/** The store, or null outside StoreProvider (e.g. the loading shell). */
export function useOptionalStore() {
  return useContext(StoreContext);
}

export function useStore() {
  const s = useContext(StoreContext);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}

export function platformName(platforms: Platform[], id: string) {
  return platforms.find((p) => p.id === id)?.name ?? id;
}

export type ClientStats = {
  net: number;
  count: number;
  last?: string;
  lastService?: string;
  bookings: Booking[];
};

export function clientStats(client: Client, bookings: Booking[]): ClientStats {
  const own = bookings
    .filter((b) => b.client === client.name)
    .sort((a, b) => b.start.localeCompare(a.start));
  return {
    net: client.pastNet + own.reduce((s, b) => s + net(b), 0),
    count: client.pastBookings + own.length,
    last: own[0]?.start ?? client.pastLast,
    lastService: own[0]?.service ?? client.pastLastService,
    bookings: own,
  };
}

export { initials, net };
