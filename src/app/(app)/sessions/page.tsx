"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, MessageSquareText } from "lucide-react";
import { Calendar } from "@/components/sessions/Calendar";
import { SessionCard } from "@/components/home/SessionCard";
import { ProfileMenu } from "@/components/layout/ProfileMenu";
import { ButtonLink } from "@/components/ui/Button";
import { Rating } from "@/components/ui/Rating";
import { formatDateLong, formatTime, isSameDay, monthShort, startOfDay, toISODate, dayLong } from "@/lib/date";
import { doctors, firstFreeSlot, isActive, sessionsOnDay, useSessions } from "@/lib/mock/sessions";
import { ms } from "@/lib/i18n/ms";

const MAX_MONTHS_AHEAD = 3;

export default function SessionsPage() {
  const sessions = useSessions();
  const [now] = useState(() => new Date());
  const today = startOfDay(now);
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  if (!sessions) return null;

  const monthOffset = (month.getFullYear() - today.getFullYear()) * 12 + month.getMonth() - today.getMonth();
  const isPast = selected < today;
  const isToday = isSameDay(selected, today);
  const daySessions = sessionsOnDay(sessions, selected).filter(
    (s) => s.status !== "cancelled" && s.status !== "declined",
  );
  const available = doctors
    .map((doctor) => ({ doctor, slot: firstFreeSlot(doctor, selected, sessions, now) }))
    .filter((x) => x.slot);
  const history = sessions.filter((s) => s.status === "completed").sort((a, b) => b.start.getTime() - a.start.getTime());

  return (
    <main className="flex flex-col gap-6 px-5 pb-6 pt-8">
      <header className="flex items-start justify-between gap-4">
        <h1 className="text-[28px] font-extrabold leading-[1.1] text-forest">{ms.sessions.findTitle}</h1>
        <ProfileMenu />
      </header>

      <Calendar
        month={month}
        selected={selected}
        today={today}
        markedDays={sessions.filter(isActive).map((s) => s.start)}
        canPrev={monthOffset > 0}
        canNext={monthOffset < MAX_MONTHS_AHEAD}
        onMonthChange={(delta) => setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1))}
        onSelect={setSelected}
      />

      <section aria-labelledby="scheduled-title">
        <h2 id="scheduled-title" className="font-heading text-lg font-bold">
          {ms.sessions.scheduled}
        </h2>
        <div className="mt-3 space-y-3">
          {daySessions.length > 0 ? (
            daySessions.map((s) => <SessionCard key={s.id} session={s} />)
          ) : (
            <div className="grid h-28 place-items-center rounded-2xl bg-paper px-4 text-center text-base font-bold shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
              {isToday ? ms.sessions.noSessionToday : ms.sessions.noSessionDate}
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="available-title">
        <h2 id="available-title" className="font-heading text-lg font-bold">
          {ms.sessions.availableDoctors}
        </h2>
        <p className="text-[11px] font-semibold uppercase text-muted">{formatDateLong(selected)}</p>
        {isPast ? (
          <p className="mt-3 text-sm text-muted">{ms.sessions.pastDate}</p>
        ) : available.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{ms.sessions.noDoctors}</p>
        ) : (
          <ul className="mt-3 grid grid-cols-2 gap-3">
            {available.map(({ doctor, slot }) => (
              <li key={doctor.id} className="rounded-2xl bg-paper p-3 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
                <div className="flex items-start justify-between">
                  <p className="font-heading text-sm font-bold text-forest">{formatTime(slot!.start)}</p>
                  <Rating value={doctor.rating} />
                </div>
                <p className="mt-1 text-sm font-semibold">{doctor.name}</p>
                <p className="text-[11px] text-muted">{doctor.title}</p>
                <div className="mt-3 flex items-center gap-2">
                  <Link
                    href={`/chat/${doctor.id}`}
                    aria-label={ms.sessions.messageDoctor(doctor.name)}
                    className="grid size-9 shrink-0 place-items-center rounded-lg bg-sage-200/70 text-forest"
                  >
                    <MessageSquareText className="size-4" />
                  </Link>
                  <ButtonLink
                    href={`/sessions/book/${doctor.id}?date=${toISODate(selected)}`}
                    size="sm"
                    className="flex-1 rounded-lg px-2"
                  >
                    {ms.sessions.bookSession}
                  </ButtonLink>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="history-title">
        <h2 id="history-title" className="font-heading text-lg font-bold">
          {ms.sessions.history}
        </h2>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{ms.sessions.noHistory}</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {history.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/sessions/${s.id}`}
                  className="flex items-center gap-3 rounded-2xl bg-paper p-3 shadow-[0_4px_16px_rgba(23,56,47,0.08)]"
                >
                  <span className="w-11 shrink-0 rounded-md bg-sage-100 py-1.5 text-center leading-none">
                    <span className="block text-[9px] font-semibold uppercase text-muted">{monthShort(s.start)}</span>
                    <span className="mt-0.5 block font-heading text-base font-bold">{s.start.getDate()}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">{ms.sessions.sessionWith(s.doctor.name)}</span>
                    <span className="block text-[11px] text-muted">
                      {dayLong(s.start)} {formatTime(s.start)} | {ms.sessions.kind[s.kind]}
                    </span>
                  </span>
                  <ChevronRight className="size-5 text-forest" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
