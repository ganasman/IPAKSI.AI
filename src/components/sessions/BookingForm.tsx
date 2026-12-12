"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, MessageSquareText, Phone, Video } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { BackButton } from "@/components/ui/BackButton";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ChipRadio } from "@/components/ui/ChipRadio";
import { Rating } from "@/components/ui/Rating";
import { SessionFocusCard } from "@/components/sessions/SessionFocusCard";
import { addDays, dayShort, formatDateLong, formatTime, isSameDay, parseISODate, startOfDay, toISODate } from "@/lib/date";
import { overlappingPrayer } from "@/lib/mock/prayer";
import { getDoctor } from "@/lib/mock/doctors";
import { bookSession, slotsFor, useSessions, type SessionKind } from "@/lib/mock/sessions";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const DAYS_AHEAD = 21;

const kinds: { value: SessionKind; label: string; icon: typeof Video }[] = [
  { value: "video", label: ms.sessions.kindShort.video, icon: Video },
  { value: "voice", label: ms.sessions.kindShort.voice, icon: Phone },
  { value: "inPerson", label: ms.sessions.kindShort.inPerson, icon: MapPin },
];

export function BookingForm({ doctorId, rescheduleId }: { doctorId: string; rescheduleId?: string }) {
  const router = useRouter();
  const doctor = getDoctor(doctorId);
  const sessions = useSessions();
  const [now] = useState(() => new Date());
  const days = useMemo(() => {
    const base = startOfDay(now);
    return Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(base, i));
  }, [now]);

  const [dayIso, setDayIso] = useState(() => {
    // Tarikh awal boleh datang daripada kalendar (?date=YYYY-MM-DD)
    const fromUrl = parseISODate(new URLSearchParams(window.location.search).get("date"));
    const start = startOfDay(new Date());
    return toISODate(fromUrl && fromUrl >= start ? fromUrl : start);
  });
  const [slotTime, setSlotTime] = useState<number | null>(null);
  const [kind, setKind] = useState<SessionKind>("video");

  if (!doctor) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-sm text-muted">{ms.booking.doctorNotFound}</p>
        <ButtonLink href="/sessions" variant="outline">
          {ms.detail.backToSessions}
        </ButtonLink>
      </main>
    );
  }
  if (!sessions) return null;

  const day = parseISODate(dayIso) ?? days[0];
  // Slot sesi yang sedang ditukar jadual tidak dikira penuh
  const others = rescheduleId ? sessions.filter((s) => s.id !== rescheduleId) : sessions;
  const slots = slotsFor(doctor, day, others, now);

  function submit() {
    if (slotTime === null || !doctor) return;
    const id = bookSession({ doctorId: doctor.id, start: new Date(slotTime), kind, replaceId: rescheduleId });
    router.replace(`/sessions/${id}`);
  }

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/sessions" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">
          {rescheduleId ? ms.booking.rescheduleTitle : ms.booking.title}
        </h1>
      </header>

      <div className="flex items-center gap-3 rounded-2xl bg-paper p-3 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
        <Avatar name={doctor.name} size={48} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 font-heading text-base font-bold">
            {doctor.name}
            <Rating value={doctor.rating} />
          </p>
          <p className="text-xs text-muted">{doctor.title}</p>
        </div>
        <Link
          href={`/chat/${doctor.id}`}
          aria-label={ms.sessions.messageDoctor(doctor.name)}
          className="grid size-9 place-items-center rounded-lg bg-sage-200/70 text-forest"
        >
          <MessageSquareText className="size-4" />
        </Link>
      </div>

      <section className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
        <fieldset>
          <legend className="text-[11px] font-semibold text-muted">{ms.booking.pickDate}</legend>
          <div className="-mx-1 mt-2 flex gap-2 overflow-x-auto px-1 pb-2">
            {days.map((d) => {
              const iso = toISODate(d);
              return (
                <ChipRadio
                  key={iso}
                  name="day"
                  value={iso}
                  checked={iso === dayIso}
                  onChange={(v) => {
                    setDayIso(v);
                    setSlotTime(null);
                  }}
                  className="h-16 w-12 flex-col gap-0.5 rounded-xl border-transparent bg-sage-300/70"
                  checkedClassName="border-forest bg-forest text-white"
                >
                  <span className="text-[10px] font-semibold uppercase">{dayShort(d)}</span>
                  <span className="font-heading text-lg font-bold leading-none">{d.getDate()}</span>
                  {isSameDay(d, now) && <span className="sr-only"> (hari ini)</span>}
                </ChipRadio>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mt-3">
          <legend className="text-xs font-semibold text-forest">
            {ms.booking.availableTimes(formatDateLong(day))}
          </legend>
          {slots.length === 0 ? (
            <p className="mt-2 text-sm text-muted">{ms.booking.noTimes}</p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {slots.map((slot) => (
                <ChipRadio
                  key={slot.start.getTime()}
                  name="time"
                  value={String(slot.start.getTime())}
                  checked={slotTime === slot.start.getTime()}
                  disabled={slot.taken}
                  onChange={(v) => setSlotTime(Number(v))}
                  className="h-9 px-4 text-xs font-semibold"
                >
                  {formatTime(slot.start)}
                  {slot.taken && <span className="sr-only"> {ms.booking.taken}</span>}
                </ChipRadio>
              ))}
            </div>
          )}
        </fieldset>

        {slotTime !== null && overlappingPrayer(new Date(slotTime), 80) && (
          <p role="status" className="mt-3 rounded-lg bg-meter-yellow/20 px-3 py-2 text-xs text-forest">
            {ms.prayer.overlap(ms.prayer.names[overlappingPrayer(new Date(slotTime), 80)!])}
          </p>
        )}

        <fieldset className="mt-4">
          <legend className="text-xs font-semibold text-forest">{ms.booking.sessionType}</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {kinds.map(({ value, label, icon: Icon }) => (
              <ChipRadio
                key={value}
                name="kind"
                value={value}
                checked={kind === value}
                onChange={(v) => setKind(v as SessionKind)}
                className={cn("h-11 gap-1.5 rounded-xl text-xs font-semibold")}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </ChipRadio>
            ))}
          </div>
        </fieldset>
      </section>

      <div>
        <Button size="lg" className="w-full rounded-xl" disabled={slotTime === null} onClick={submit}>
          {ms.booking.submit}
        </Button>
        <p className="mt-2 text-center text-xs text-muted">{ms.booking.note}</p>
      </div>

      <SessionFocusCard />
    </main>
  );
}
