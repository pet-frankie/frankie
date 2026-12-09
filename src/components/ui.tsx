"use client";

import { Check, CircleCheck, Minus, X } from "lucide-react";
import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { useStore } from "@/lib/store";

type PlatformStyle = { dot: string; text: string; soft: string; light: string };

const PLATFORM_STYLES: Record<string, PlatformStyle> = {
  rover: { dot: "bg-[var(--rover)]", text: "text-[var(--rover)]", soft: "bg-[var(--rover-soft)]", light: "bg-[var(--rover-light)]" },
  wag: { dot: "bg-[var(--wag)]", text: "text-[var(--wag)]", soft: "bg-[var(--wag-soft)]", light: "bg-[var(--wag-light)]" },
  private: { dot: "bg-[var(--private)]", text: "text-[var(--private)]", soft: "bg-[var(--private-soft)]", light: "bg-[var(--private-light)]" },
  other: { dot: "bg-[var(--other)]", text: "text-[var(--other)]", soft: "bg-[var(--other-soft)]", light: "bg-[var(--other-light)]" },
};

export const platformStyle = (id: string) => PLATFORM_STYLES[id] ?? PLATFORM_STYLES.other;

export function PlatformDot({ id, size = "size-[8px]" }: { id: string; size?: string }) {
  return <span className={`${size} shrink-0 rounded-full ${platformStyle(id).dot}`} />;
}

export function PlatformPill({ id, name }: { id: string; name: string }) {
  const s = platformStyle(id);
  return (
    <span className={`inline-flex items-center gap-[6px] rounded-[20px] px-[9px] py-[3px] ${s.soft}`}>
      <span className={`size-[6px] rounded-full ${s.dot}`} />
      <span className={`text-[12px] font-semibold ${s.text}`}>{name}</span>
    </span>
  );
}

export function Checkbox({
  checked,
  indeterminate,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  const on = checked || indeterminate;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={`flex size-[16px] shrink-0 items-center justify-center rounded-[4px] ${
        on ? "bg-[var(--accent)] text-white" : "border-[1.5px] border-[var(--field-border)] bg-[var(--surface)]"
      }`}
    >
      {indeterminate ? <Minus className="size-[12px]" strokeWidth={3} /> : checked && <Check className="size-[12px]" strokeWidth={3} />}
    </button>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-[10px] text-[14px] font-medium text-[var(--ink)]"
    >
      <span
        className={`flex h-[20px] w-[34px] rounded-[10px] p-[2px] transition-colors ${
          checked ? "justify-end bg-[var(--accent)]" : "bg-[var(--field-border)]"
        }`}
      >
        <span className="size-[16px] rounded-full bg-white" />
      </span>
      {label}
    </button>
  );
}

const BUTTON = {
  primary: "bg-[var(--accent)] text-white font-semibold hover:brightness-110",
  secondary: "border border-[var(--field-border)] bg-[var(--surface)] text-[var(--ink)] font-medium hover:bg-[var(--hover)]",
  ghost: "text-[var(--ink)] font-medium hover:bg-[var(--hover)]",
  dark: "bg-[var(--ink)] text-white font-semibold hover:brightness-125",
  disabled: "bg-[var(--line)] text-[var(--muted)] font-semibold cursor-not-allowed",
};

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BUTTON }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-[8px] rounded-[8px] text-[14px] disabled:cursor-not-allowed ${
        BUTTON[props.disabled ? "disabled" : variant]
      } ${className}`}
    >
      {children}
    </button>
  );
}

/** Closes on Escape and on clicks outside `ref`. */
export function useDismiss(ref: RefObject<HTMLElement | null>, onClose: () => void, active = true) {
  const cb = useRef(onClose);
  useEffect(() => {
    cb.current = onClose;
  });
  useEffect(() => {
    if (!active) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) cb.current();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && cb.current();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, active]);
}

/**
 * Page layout with an optional right panel. The panel sits beside the page instead of covering it,
 * so the page reflows to the remaining width and both stay usable.
 */
export function WithPanel({ panel, children }: { panel?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex h-full">
      <div className="@container min-w-0 flex-1 overflow-auto">{children}</div>
      {panel}
    </div>
  );
}

export function SidePanel({
  label,
  onClose,
  width = "md:w-[520px]",
  children,
}: {
  label: string;
  onClose: () => void;
  width?: string;
  children: ReactNode;
}) {
  return (
    <aside
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.defaultPrevented) onClose();
      }}
      className={`flex h-full shrink-0 flex-col border-l border-[var(--line)] bg-[var(--surface)] max-md:fixed max-md:inset-0 max-md:z-40 ${width}`}
    >
      {children}
    </aside>
  );
}

export function Rail({
  title,
  onClose,
  footer,
  children,
}: {
  title: string;
  onClose: () => void;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <SidePanel label={title} onClose={onClose}>
      <div className="flex items-center justify-between border-b border-[var(--line)] px-[24px] py-[20px]">
        <h2 className="text-[18px] font-bold text-[var(--ink)]">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded-[6px] p-[2px] text-[var(--muted)] hover:bg-[var(--hover)]">
          <X className="size-[18px]" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      <div className="flex justify-end gap-[10px] border-t border-[var(--line)] px-[24px] py-[16px]">{footer}</div>
    </SidePanel>
  );
}

export const FIELD =
  "flex items-center gap-[8px] rounded-[8px] border border-[var(--field-border)] bg-[var(--surface)] px-[12px] py-[10px] text-[14px] text-[var(--ink)] focus-within:border-[var(--accent)] focus-within:shadow-[0_0_0_3px_#1E6B4733]";

export const INPUT = "min-w-0 flex-1 bg-transparent outline-none placeholder:text-[var(--muted)]";

export function FieldLabel({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="text-[13px] font-semibold text-[var(--ink)]">
      {children}
    </label>
  );
}

export function Menu({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`absolute z-30 flex flex-col rounded-[10px] bg-[var(--surface)] p-[6px] shadow-[0_10px_28px_#0000001F] ring-1 ring-[var(--line)] ${className}`}>
      {children}
    </div>
  );
}

export function MenuItem({
  active,
  onClick,
  children,
  className = "",
}: {
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-[10px] rounded-[7px] p-[10px] text-left text-[14px] text-[var(--ink)] ${
        active ? "bg-[var(--menu-active)] font-semibold" : "font-medium hover:bg-[var(--hover)]"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function ToastHost() {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;
  return (
    <div
      role="status"
      className="fixed bottom-[80px] left-1/2 z-50 flex w-max max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-[14px] md:bottom-[32px] rounded-[10px] bg-[var(--ink)] px-[16px] py-[12px] shadow-[0_8px_24px_#00000033]"
    >
      <CircleCheck className="size-[18px] text-[var(--toast-action)]" />
      <span className="text-[14px] font-medium text-white">{toast.message}</span>
      {toast.action && (
        <button
          type="button"
          onClick={() => {
            toast.action!.onClick();
            dismissToast();
          }}
          className="text-[14px] font-semibold text-[var(--toast-action)] hover:underline"
        >
          {toast.action.label}
        </button>
      )}
    </div>
  );
}
