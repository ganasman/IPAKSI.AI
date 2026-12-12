"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleHelp, Clock, History, LogOut, Settings, UserCog, X } from "lucide-react";
import { authStore, signOut } from "@/lib/session";
import { ms } from "@/lib/i18n/ms";

const items = [
  { href: "/profile/account", label: ms.menu.manageAccount, icon: UserCog },
  { href: "/sessions/history", label: ms.menu.history, icon: History },
  { href: "/sessions/timetable", label: ms.menu.timetable, icon: Clock },
  { href: "/profile/settings", label: ms.menu.settings, icon: Settings },
];

/** Butang avatar + menu profil (lembaran dari atas). */
export function ProfileMenu() {
  const router = useRouter();
  const auth = authStore.useValue();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const name = auth?.name ?? "Pengguna";
  const initial = name.charAt(0).toUpperCase();

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={ms.menu.open}
        aria-haspopup="dialog"
        className="grid size-10 place-items-center rounded-full border border-line bg-white text-base font-semibold text-ink"
      >
        {initial}
      </button>

      {open && (
        <div className="fixed inset-0 z-40 flex justify-center" role="dialog" aria-modal="true" aria-label={name}>
          <button
            type="button"
            aria-label={ms.menu.close}
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink/25 backdrop-blur-sm"
          />
          <div className="relative mt-16 h-fit w-full max-w-[430px] px-4">
            <div className="rounded-3xl bg-paper p-4 shadow-xl">
              <div className="flex items-center gap-3 rounded-2xl border border-line p-3">
                <div className="grid size-14 shrink-0 place-items-center rounded-full border border-line bg-white text-xl font-semibold">
                  {initial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading text-sm font-bold">{name}</p>
                  <p className="truncate text-xs text-muted">{auth?.identifier}</p>
                  <span className="mt-1 inline-block rounded-full bg-brand px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    {ms.menu.rolePatient}
                  </span>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={ms.menu.close}
                  className="grid size-8 place-items-center self-start rounded-full text-muted"
                >
                  <X className="size-4" />
                </button>
              </div>

              <ul className="mt-3 space-y-2">
                {items.map(({ href, label, icon: Icon }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold"
                    >
                      <Icon className="size-4 text-ink" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>

              <Link
                href="/help"
                onClick={() => setOpen(false)}
                className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-line bg-white py-3 text-sm font-semibold"
              >
                <CircleHelp className="size-4" />
                {ms.menu.help}
              </Link>
              <button
                type="button"
                onClick={() => {
                  signOut();
                  router.replace("/welcome");
                }}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-danger"
              >
                <LogOut className="size-4" />
                {ms.common.signOut}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
