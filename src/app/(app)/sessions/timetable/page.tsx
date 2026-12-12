"use client";

import { useState } from "react";
import { BackButton } from "@/components/ui/BackButton";
import { ButtonLink } from "@/components/ui/Button";
import { SessionCard } from "@/components/home/SessionCard";
import { formatDateLong, isSameDay } from "@/lib/date";
import { isActive, useSessions } from "@/lib/mock/sessions";
import { ms } from "@/lib/i18n/ms";

export default function TimetablePage() {
  const sessions = useSessions();
  const [now] = useState(() => new Date());
  if (!sessions) return null;
  const upcoming = sessions.filter((s) => isActive(s) && s.end > now);

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/sessions" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.timetable.title}</h1>
      </header>
      {upcoming.length === 0 ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-muted">{ms.timetable.empty}</p>
          <ButtonLink href="/sessions" variant="outline">
            {ms.timetable.book}
          </ButtonLink>
        </div>
      ) : (
        <ul className="space-y-4">
          {upcoming.map((s, i) => (
            <li key={s.id}>
              {(i === 0 || !isSameDay(upcoming[i - 1].start, s.start)) && (
                <h2 className="mb-2 text-[11px] font-bold uppercase text-muted">{formatDateLong(s.start)}</h2>
              )}
              <SessionCard session={s} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
