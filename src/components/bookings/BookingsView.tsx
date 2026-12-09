"use client";

import { FileSpreadsheet, Plus, Tags } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import type { Booking } from "@/lib/seed";
import { Button, WithPanel } from "@/components/ui";
import { ImportFlow } from "@/components/import/ImportFlow";
import { AddBookingRail } from "./AddBookingRail";
import { BookingsTable } from "./BookingsTable";
import { RatesRail } from "./RatesRail";
import { SummaryStrip } from "./SummaryStrip";
import { NO_FILTERS, applyFilters } from "./filters";

type RailState = { kind: "add"; booking?: Booking; clientId?: string } | { kind: "rates" } | null;

export function BookingsView() {
  const { bookings, platforms, bookingRequest, clearBookingRequest } = useStore();
  const [rail, setRail] = useState<RailState>(null);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(NO_FILTERS);

  // A request from another page (e.g. "New booking for Jordan" on Clients) opens the rail.
  const active: RailState =
    rail ?? (bookingRequest ? (bookingRequest.rates ? { kind: "rates" } : { kind: "add", clientId: bookingRequest.clientId }) : null);
  const close = () => {
    setRail(null);
    clearBookingRequest();
  };
  const openAdd = () => setRail({ kind: "add" });

  const rows = applyFilters(bookings, filters, query).sort((a, b) => b.start.localeCompare(a.start));

  const panel =
    active?.kind === "add" ? (
      <AddBookingRail
        key={active.booking?.id ?? active.clientId ?? "new"}
        initial={active.booking}
        prefillClientId={active.clientId}
        onClose={close}
      />
    ) : active?.kind === "rates" ? (
      <RatesRail onClose={close} onAddBooking={openAdd} />
    ) : null;

  return (
    <WithPanel panel={panel}>
      {bookings.length === 0 ? (
        <ImportFlow onDone={() => {}} onAddManually={openAdd} />
      ) : (
        <main className="flex flex-col gap-[28px] px-4 py-5 md:px-[40px] md:py-[32px]">
          <header className="flex items-center justify-between gap-[12px] sm:items-end">
            <h1 className="text-[24px] font-bold tracking-[-0.5px] text-[var(--ink)] sm:text-[28px]">Earnings</h1>
            <div className="flex gap-[8px] sm:gap-[10px]">
              <Button variant="secondary" className="px-[12px] py-[10px] sm:px-[14px]" aria-label="Service rates" onClick={() => setRail({ kind: "rates" })}>
                <Tags className="size-[16px]" />
                <span className="max-sm:hidden">Service rates</span>
              </Button>
              <Link
                href="/import"
                aria-label="Import Excel"
                className="inline-flex items-center gap-[8px] rounded-[8px] border border-[var(--field-border)] bg-[var(--surface)] px-[12px] py-[10px] text-[14px] font-medium text-[var(--ink)] hover:bg-[var(--hover)] sm:px-[14px]"
              >
                <FileSpreadsheet className="size-[16px]" />
                <span className="max-sm:hidden">Import Excel</span>
              </Link>
              <Button className="px-[12px] py-[10px] sm:px-[16px]" onClick={openAdd} aria-label="Add booking">
                <Plus className="size-[16px]" />
                Add booking
              </Button>
            </div>
          </header>

          <SummaryStrip bookings={bookings} platforms={platforms} />

          <BookingsTable
            rows={rows}
            total={bookings}
            query={query}
            setQuery={setQuery}
            filters={filters}
            setFilters={setFilters}
            onEdit={(b) => setRail({ kind: "add", booking: b })}
          />
        </main>
      )}
    </WithPanel>
  );
}
