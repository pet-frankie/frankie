import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { DataProvider } from "@/components/DataProvider";
import { Sidebar } from "@/components/Sidebar";
import { ToastHost } from "@/components/ui";

// The signed-in app is private; keep it out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <>
          <Sidebar />
          <div aria-busy="true" className="min-w-0 flex-1" />
        </>
      }
    >
      <DataProvider>
        <Sidebar />
        <div className="min-w-0 flex-1 overflow-auto pb-[64px] md:pb-0">{children}</div>
        <ToastHost />
      </DataProvider>
    </Suspense>
  );
}
