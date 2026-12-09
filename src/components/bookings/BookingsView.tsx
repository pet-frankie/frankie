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

type RailState = { kind: "add"; booking?: Booking; client?: string } | { kind: "rates" } | null;

export function BookingsView() {
  const { bookings, platforms, bookingRequest, clearBookingRequest } = useStore();
  const [rail, setRail] = useState<RailState>(null);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(NO_FILTERS);

  // A request from another page (e.g. "New booking for Jordan" on Clients) opens the rail.
  const active: RailState = rail ?? (bookingRequest ? { kind: "add", client: bookingRequest.client } : null);
  const close = () => {
    setRail(null);
    clearBookingRequest();
  };
  const openAdd = () => setRail({ kind: "add" });

  const rows = applyFilters(bookings, filters, query).sort((a, b) => b.start.localeCompare(a.start));

  const panel =
    active?.kind === "add" ? (
      <AddBookingRail
        key={active.booking?.id ?? active.client ?? "new"}
        initial={active.booking}
        prefillClient={active.client}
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
        <main className="flex flex-col gap-[28px] px-[40px] py-[32px]">
          <header className="flex flex-wrap items-end justify-between gap-[16px]">
            <h1 className="text-[28px] font-bold tracking-[-0.5px] text-[var(--ink)]">Earnings</h1>
            <div className="flex flex-wrap gap-[10px]">
              <Button variant="secondary" className="px-[14px] py-[10px]" onClick={() => setRail({ kind: "rates" })}>
                <Tags className="size-[16px]" />
                Service rates
              </Button>
              <Link
                href="/import"
                className="inline-flex items-center gap-[8px] rounded-[8px] border border-[var(--field-border)] bg-[var(--surface)] px-[14px] py-[10px] text-[14px] font-medium text-[var(--ink)] hover:bg-[var(--hover)]"
              >
                <FileSpreadsheet className="size-[16px]" />
                Import Excel
              </Link>
              <Button className="px-[16px] py-[10px]" onClick={openAdd}>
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
