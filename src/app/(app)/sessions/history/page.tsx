"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { BackButton } from "@/components/ui/BackButton";
import { dayLong, formatTime, monthShort } from "@/lib/date";
import { useSessions } from "@/lib/mock/sessions";
import { ms } from "@/lib/i18n/ms";

export default function HistoryPage() {
  const sessions = useSessions();
  if (!sessions) return null;
  const past = sessions
    .filter((s) => s.status === "completed" || s.status === "cancelled" || s.status === "declined")
    .sort((a, b) => b.start.getTime() - a.start.getTime());

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/sessions" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.history.title}</h1>
      </header>
      {past.length === 0 ? (
        <p className="text-sm text-muted">{ms.history.empty}</p>
      ) : (
        <ul className="space-y-2.5">
          {past.map((s) => (
            <li key={s.id}>
              <Link
                href={s.status === "completed" ? `/sessions/${s.id}/recap` : `/sessions/${s.id}`}
                className="flex items-center gap-3 rounded-2xl bg-paper p-3 shadow-[0_4px_16px_rgba(23,56,47,0.08)]"
              >
                <span className="w-11 shrink-0 rounded-md bg-sage-100 py-1.5 text-center leading-none">
                  <span className="block text-[9px] font-semibold uppercase text-muted">{monthShort(s.start)}</span>
                  <span className="mt-0.5 block font-heading text-base font-bold">{s.start.getDate()}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">{ms.sessions.sessionWith(s.doctor.name)}</span>
                  <span className="block text-[11px] text-muted">
                    {dayLong(s.start)} {formatTime(s.start)} | {ms.sessions.kind[s.kind]} · {ms.sessions.status[s.status]}
                  </span>
                </span>
                <ChevronRight className="size-5 text-forest" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
