import type { Metadata } from "next";
import { AccountView } from "@/components/account/AccountView";

export const metadata: Metadata = { title: "Account · Frankie" };

export default function AccountPage() {
  return <AccountView />;
}
