import type { Metadata } from "next";
import { ImportView } from "@/components/import/ImportView";

export const metadata: Metadata = { title: "Import bookings" };

export default function ImportPage() {
  return <ImportView />;
}
