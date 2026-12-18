"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, House, CircleUser } from "lucide-react";
import { Sparkle } from "@/components/brand/Sparkle";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const tabs: { href: string; alias?: string; label: string; icon: React.ReactNode }[] = [
  { href: "/today", label: ms.nav.today, icon: <House className="size-6" /> },
  { href: "/IPAKSI.AI", label: ms.nav.IPAKSI_AI, icon: <Sparkle className="size-6" /> },
  { href: "/sessions", alias: "/chat", label: ms.nav.sessions, icon: <CalendarDays className="size-6" /> },
  { href: "/profile", label: ms.nav.profile, icon: <CircleUser className="size-6" /> },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label={ms.nav.label}
      className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex">
        {tabs.map((tab) => {
          const matches = (base: string) => pathname === base || pathname.startsWith(`${base}/`);
          const active = matches(tab.href) || (tab.alias ? matches(tab.alias) : false);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 pb-2.5 pt-3 text-[11px]",
                  active ? "font-bold text-brand" : "font-medium text-ink",
                )}
              >
                {tab.icon}
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
