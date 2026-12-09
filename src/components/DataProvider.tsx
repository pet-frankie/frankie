import { connection } from "next/server";
import type { ReactNode } from "react";
import { loadData } from "@/lib/data";
import { StoreProvider } from "@/lib/store";

/** Loads the app's data at request time and hands it to the client-side store. */
export async function DataProvider({ children }: { children: ReactNode }) {
  await connection();
  const data = await loadData();
  return <StoreProvider initial={data}>{children}</StoreProvider>;
}
