import type { Metadata } from "next";
import { BookingsView } from "@/components/bookings/BookingsView";

export const metadata: Metadata = { title: "Earnings · Frankie" };

export default function EarningsPage() {
  return <BookingsView />;
}
