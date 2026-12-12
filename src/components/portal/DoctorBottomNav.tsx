"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CircleUser, ClipboardList, House, Users } from "lucide-react";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const tabs = [
  { href: "/doctor", exact: true, label: ms.dr.nav.today, Icon: House },
  { href: "/doctor/patients", label: ms.dr.nav.patients, Icon: Users },
  { href: "/doctor/reviews", label: ms.dr.nav.reviews, Icon: ClipboardList },
  { href: "/doctor/schedule", label: ms.dr.nav.schedule, Icon: CalendarDays },
  { href: "/doctor/profile", label: ms.dr.nav.profile, Icon: CircleUser },
];

export function DoctorBottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label={ms.dr.nav.label}
      className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex">
        {tabs.map(({ href, exact, label, Icon }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-0.5 pb-2.5 pt-2.5 text-[11px]",
                  active ? "font-bold text-forest" : "font-medium text-ink/80",
                )}
              >
                <span className={cn("rounded-full px-4 py-1", active && "bg-sage-100")}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
