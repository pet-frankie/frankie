"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import posthog from "posthog-js";
import * as Sentry from "@sentry/nextjs";
import * as actions from "@/app/actions";
import { initials } from "./format";
import { net, type Booking, type Client, type NewBooking, type Platform } from "./seed";

export type Toast = { message: string; action?: { label: string; onClick: () => void }; error?: boolean };

/** A panel another page wants the Earnings page to open: Add booking (optionally for a client) or Service rates. */
export type BookingDraftRequest = { clientId?: string; rates?: boolean };

export type InitialData = {
  platforms: Platform[];
  clients: Client[];
  bookings: Booking[];
  persisted: boolean;
  user: { id: string; name: string; email: string } | null;
};

type Store = {
  /** False when the app runs on sample data and changes aren't saved anywhere. */
  persisted: boolean;
  /** The signed-in sitter, or null in sample-data mode. */
  user: InitialData["user"];
  platforms: Platform[];
  setPlatforms: (p: Platform[]) => void;
  bookings: Booking[];
  addBookings: (b: NewBooking[]) => void;
  updateBooking: (id: string, patch: Partial<Booking>) => void;
  deleteBookings: (ids: string[]) => void;
  clients: Client[];
  addClient: (c: Omit<Client, "id" | "pastNet" | "pastBookings">) => Client;
  updateClient: (id: string, c: Omit<Client, "id" | "pastNet" | "pastBookings" | "since">) => Client;
  clientName: (id: string) => string;
  /** A client the Clients page should open, e.g. right after one is created from a booking. */
  clientRequest: string | null;
  requestClient: (id: string | null) => void;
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
  const [rawBookings, setBookings] = useState(initial.bookings);
  const [clients, setClients] = useState(initial.clients);
  const [toast, setToast] = useState<Toast | null>(null);
  const [bookingRequest, setBookingRequest] = useState<BookingDraftRequest | null>(null);
  const [clientRequest, setClientRequest] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Tie this browser to the signed-in user's stable id; posthog-js remembers it until reset() on sign-out.
  const userId = initial.user?.id;
  const userName = initial.user?.name;
  const userEmail = initial.user?.email;
  useEffect(() => {
    if (!userId || !posthog.__loaded) return;
    if (posthog.get_distinct_id() !== userId) posthog.identify(userId, { email: userEmail, name: userName });
  }, [userId, userName, userEmail]);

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
        Sentry.captureException(e);
        posthog.capture("save_failed");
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

  // Names come from the client record, so renaming a client updates every booking.
  const clientNames = useMemo(() => new Map(clients.map((c) => [c.id, c.name])), [clients]);
  const bookings = useMemo(
    () => rawBookings.map((b) => ({ ...b, client: clientNames.get(b.clientId) ?? "Unknown client" })),
    [rawBookings, clientNames],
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
        const withIds: Booking[] = list.map((x) => ({ ...x, id: newId("bk"), client: "" }));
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
      updateClient: (id, details) => {
        const current = clients.find((c) => c.id === id)!;
        const next: Client = { ...current, ...details };
        setClients((prev) => prev.map((c) => (c.id === id ? next : c)));
        persist(actions.updateClient(next));
        return next;
      },
      clientName: (id) => clientNames.get(id) ?? "Unknown client",
      clientRequest,
      requestClient: setClientRequest,
      toast,
      showToast,
      dismissToast: () => setToast(null),
      bookingRequest,
      requestBooking: setBookingRequest,
      clearBookingRequest: () => setBookingRequest(null),
    }),
    [initial.persisted, initial.user, platforms, bookings, clients, clientNames, addClient, toast, showToast, bookingRequest, clientRequest, persist],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

/** Signs out, first clearing the PostHog identity so the next person on this browser starts anonymous. */
export async function signOutAndReset() {
  if (posthog.__loaded) {
    posthog.capture("signed_out");
    posthog.reset();
  }
  await actions.signOut();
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
    .filter((b) => b.clientId === client.id)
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
