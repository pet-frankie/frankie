"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { initials } from "./format";
import {
  SEED_BOOKINGS,
  SEED_CLIENTS,
  SEED_PLATFORMS,
  net,
  type Booking,
  type Client,
  type Platform,
} from "./seed";

export type Toast = { message: string; action?: { label: string; onClick: () => void } };

/** What the Add booking rail should open with, when another page asks for it. */
export type BookingDraftRequest = { client?: string };

type Store = {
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

let idCounter = 0;
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${++idCounter}`;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [platforms, setPlatforms] = useState(SEED_PLATFORMS);
  const [bookings, setBookings] = useState(SEED_BOOKINGS);
  const [clients, setClients] = useState(SEED_CLIENTS);
  const [toast, setToast] = useState<Toast | null>(null);
  const [bookingRequest, setBookingRequest] = useState<BookingDraftRequest | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = useCallback((t: Toast) => {
    clearTimeout(toastTimer.current);
    setToast(t);
    toastTimer.current = setTimeout(() => setToast(null), 6000);
  }, []);

  const addClient = useCallback((c: Omit<Client, "id" | "pastNet" | "pastBookings">) => {
    const client: Client = { ...c, id: newId("client"), pastNet: 0, pastBookings: 0 };
    setClients((prev) => [...prev, client]);
    return client;
  }, []);

  const value = useMemo<Store>(
    () => ({
      platforms,
      setPlatforms,
      bookings,
      addBookings: (list) => setBookings((prev) => [...prev, ...list.map((x) => ({ ...x, id: newId("bk") }))]),
      updateBooking: (id, patch) => setBookings((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x))),
      deleteBookings: (ids) => setBookings((prev) => prev.filter((x) => !ids.includes(x.id))),
      clients,
      addClient,
      toast,
      showToast,
      dismissToast: () => setToast(null),
      bookingRequest,
      requestBooking: setBookingRequest,
      clearBookingRequest: () => setBookingRequest(null),
    }),
    [platforms, bookings, clients, addClient, toast, showToast, bookingRequest],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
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
