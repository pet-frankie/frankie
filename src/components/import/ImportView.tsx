"use client";

import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { ImportFlow } from "./ImportFlow";

export function ImportView() {
  const router = useRouter();
  const { requestBooking } = useStore();
  return (
    <ImportFlow
      onDone={() => router.push("/bookings")}
      onAddManually={() => {
        requestBooking({});
        router.push("/bookings");
      }}
    />
  );
}
