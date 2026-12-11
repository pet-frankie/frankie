"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { useDismiss } from "@/components/ui";
import { initials } from "@/lib/format";
import { signOutAndReset, useOptionalStore } from "@/lib/store";
import {
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  UserRound,
  PanelLeftClose,
  PanelLeftOpen,
  PawPrint,
  Users,
  type LucideIcon,
} from "lucide-react";

const NAV: { href: string; label: string; icon: LucideIcon; also?: string[] }[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/earnings", label: "Earnings", icon: CalendarCheck, also: ["/import"] },
  { href: "/clients", label: "Clients", icon: Users },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  const isActive = (href: string, also: string[] = []) =>
    [href, ...also].some((h) => pathname.startsWith(h));

  return (
    <>
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 flex h-[64px] border-t border-[var(--line)] bg-[var(--surface)] pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {NAV.map(({ href, label, icon: Icon, also }) => {
        const active = isActive(href, also);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-[3px] text-[11px] ${
              active ? "font-semibold text-[var(--accent)]" : "font-medium text-[var(--muted)]"
            }`}
          >
            <span className={`flex h-[26px] w-[48px] items-center justify-center rounded-[13px] ${active ? "bg-[var(--accent-soft)]" : ""}`}>
              <Icon className="size-[18px]" />
            </span>
            {label}
          </Link>
        );
      })}
      <div className="flex flex-1 items-center justify-center">
        <AccountMenu mobile />
      </div>
    </nav>
    <aside
      className={`hidden h-full shrink-0 flex-col gap-[28px] border-r md:flex border-[var(--line)] bg-[var(--surface)] py-[24px] ${
        collapsed ? "w-[72px] items-center px-[12px]" : "w-[232px] px-[16px]"
      }`}
    >
      <div
        className={`flex items-center ${
          collapsed ? "flex-col gap-[16px]" : "w-full gap-[10px] pl-[8px]"
        }`}
      >
        <Link href="/" aria-label="Frankie home" title="petfrankie.com" className="flex size-[30px] items-center justify-center rounded-[8px] bg-[var(--accent)]">
          <PawPrint className="size-[16px] text-white" aria-hidden="true" />
        </Link>
        {!collapsed && <div className="flex-1" />}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex size-[30px] items-center justify-center rounded-[7px] text-[var(--muted)] hover:bg-[var(--bg)]"
        >
          <ToggleIcon className="size-[17px]" />
        </button>
      </div>

      <nav className={`flex flex-col ${collapsed ? "gap-[4px]" : "w-full gap-[2px]"}`}>
        {NAV.map(({ href, label, icon: Icon, also }) => {
          const active = isActive(href, also);
          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-[10px] rounded-[8px] text-[14px] ${
                collapsed ? "p-[10px]" : "w-full px-[10px] py-[9px]"
              } ${
                active
                  ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                  : "font-medium text-[var(--muted)] hover:bg-[var(--bg)]"
              }`}
            >
              <Icon className="size-[17px] shrink-0" />
              {!collapsed && label}
            </Link>
          );
        })}
      </nav>

      <div className="flex-1" />

      <div className={`flex flex-col gap-[12px] ${collapsed ? "items-center" : "w-full"}`}>
        <div className={`flex items-center gap-[10px] ${collapsed ? "" : "w-full pl-[8px]"}`}>
          <AccountMenu collapsed={collapsed} />
          {!collapsed && <SignOutButton padding="p-[8px]" />}
        </div>
        {collapsed && <SignOutButton padding="p-[10px]" />}
      </div>
    </aside>
    </>
  );
}

function SignOutButton({ padding }: { padding: string }) {
  const store = useOptionalStore();
  if (!store?.user) return null;
  return (
    <form action={signOutAndReset}>
      <button
        type="submit"
        aria-label="Sign out"
        title="Sign out"
        className={`flex items-center rounded-[8px] text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--ink)] ${padding}`}
      >
        <LogOut className="size-[17px]" />
      </button>
    </form>
  );
}

function AccountMenu({ collapsed, mobile }: { collapsed?: boolean; mobile?: boolean }) {
  const store = useOptionalStore();
  const user = store?.user;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, () => setOpen(false), open);
  const name = user?.name ?? (store ? "Sample data" : "");
  const avatar = (
    <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[var(--avatar)] text-[11px] font-semibold text-[var(--accent)]">
      {user ? initials(user.name) : ""}
    </span>
  );

  return (
    <div ref={ref} className={`relative ${mobile || collapsed ? "" : "min-w-0 flex-1"}`}>
      <button
        type="button"
        onClick={() => user && setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={user ? `Account: ${user.name}` : name}
        className={
          mobile
            ? "flex flex-col items-center gap-[3px] text-[11px] font-medium text-[var(--muted)]"
            : "flex w-full min-w-0 items-center gap-[10px] rounded-[8px] text-left"
        }
      >
        {mobile ? <span className="flex h-[26px] items-center">{avatar}</span> : avatar}
        {mobile
          ? "Account"
          : !collapsed && (
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-[13px] font-semibold text-[var(--ink)]">{name}</span>
                {user?.email && <span className="truncate text-[11px] text-[var(--muted)]">{user.email}</span>}
              </span>
            )}
      </button>
      {open && user && (
        <div
          className={`absolute z-40 flex w-[240px] flex-col rounded-[10px] bg-[var(--surface)] p-[6px] shadow-[0_10px_28px_#0000001F] ring-1 ring-[var(--line)] ${
            mobile ? "right-0 bottom-[calc(100%+10px)]" : "bottom-[calc(100%+8px)] left-0"
          }`}
        >
          <div className="flex flex-col gap-[2px] border-b border-[var(--line)] px-[10px] pt-[8px] pb-[10px]">
            <span className="truncate text-[14px] font-semibold text-[var(--ink)]">{user.name}</span>
            <span className="truncate text-[12px] text-[var(--muted)]">{user.email}</span>
          </div>
          <Link
            href="/account"
            onClick={() => setOpen(false)}
            className="mt-[4px] flex w-full items-center gap-[10px] rounded-[7px] p-[10px] text-left text-[14px] font-medium text-[var(--ink)] hover:bg-[var(--hover)]"
          >
            <UserRound className="size-[16px] text-[var(--muted)]" />
            Account &amp; data
          </Link>
          <form action={signOutAndReset}>
            <button
              type="submit"
              className="flex w-full items-center gap-[10px] rounded-[7px] p-[10px] text-left text-[14px] font-medium text-[var(--ink)] hover:bg-[var(--hover)]"
            >
              <LogOut className="size-[16px] text-[var(--muted)]" />
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
