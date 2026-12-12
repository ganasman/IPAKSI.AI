"use client";

import Link from "next/link";
import { ArrowRight, Bell } from "lucide-react";
import { PatientAvatar } from "@/components/portal/PatientAvatar";
import { ButtonLink } from "@/components/ui/Button";
import { dayLong, formatTime, isSameDay, monthLong } from "@/lib/date";
import { buildNotices, getPatient, needsAttention, patientsToReview, upcomingSessions, usePortal, useDoctorName, type Attention } from "@/lib/portal";
import { pendingInterventions, reviewCounts, useCare } from "@/lib/care";
import { useNow } from "@/lib/useNow";
import { ms } from "@/lib/i18n/ms";

function reason(a: Attention) {
  if (a.kind === "crisis") return ms.dr.today.reasonCrisis;
  if (a.kind === "rising") return ms.dr.today.reasonRising(a.stress, a.rise);
  return ms.dr.today.reasonMissed(a.count);
}

export default function DoctorTodayPage() {
  const portal = usePortal();
  const care = useCare();
  const doctor = useDoctorName();
  const now = useNow();
  if (!portal || !care) return null;
  const counts = reviewCounts(care);

  const next = upcomingSessions(portal, now)[0];
  const nextPatient = next ? getPatient(portal, next.patientId) : undefined;
  const todayCount = portal.sessions.filter(
    (s) => isSameDay(new Date(s.start), now) && (s.status === "confirmed" || s.status === "completed"),
  ).length;
  const attention = needsAttention(portal);
  const noticeCount = buildNotices(portal, now, counts, pendingInterventions(care).length).total;

  return (
    <main className="flex flex-col gap-6 px-5 pb-6 pt-8">
      <header className="flex items-start justify-between">
        <div>
          <p className="text-sm text-forest/80">{ms.dr.today.greeting}</p>
          <h1 className="text-[28px] font-extrabold leading-tight text-forest">{doctor}</h1>
          <p className="mt-1 text-xs text-muted">
            {dayLong(now)}, {now.getDate()} {monthLong(now)}
          </p>
        </div>
        <Link
          href="/doctor/notifications"
          aria-label={ms.dr.today.notifications(noticeCount)}
          className="relative grid size-10 place-items-center rounded-full border border-forest/60 text-forest"
        >
          <Bell className="size-5" aria-hidden="true" />
          {noticeCount > 0 && <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full bg-danger" />}
        </Link>
      </header>

      <section aria-labelledby="next-title">
        <h2 id="next-title" className="font-heading text-lg font-bold">
          {ms.dr.today.next}
        </h2>
        <div className="mt-3 rounded-2xl bg-sage-100 p-4">
          {next && nextPatient ? (
            <>
              <p className="font-heading text-lg font-bold text-forest">
                {formatTime(new Date(next.start))}
                <span className="ml-3 text-base">{nextPatient.name}</span>
              </p>
              <p className="mt-0.5 text-xs text-forest/80">
                {ms.dr.today.mins(next.durationMin)} · {next.topic ? `${next.topic} · ` : ""}
                {ms.sessions.kind[next.kind]}
              </p>
              <ButtonLink href={`/doctor/patients/${nextPatient.id}`} size="lg" className="mt-4 w-full rounded-xl">
                {ms.dr.today.openPatient}
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
              {process.env.NODE_ENV !== "production" && next.kind !== "inPerson" && (
                <Link href={`/doctor/call/${next.id}/incoming`} className="mt-3 block text-center text-xs font-semibold text-forest underline">
                  {ms.dre.demoIncoming}
                </Link>
              )}
            </>
          ) : (
            <p className="py-3 text-sm text-forest/80">{ms.dr.today.noNext}</p>
          )}
        </div>
      </section>

      <section aria-labelledby="glance-title" className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
        <h2 id="glance-title" className="text-sm font-semibold">
          {ms.dr.today.glance}
        </h2>
        <dl className="mt-3 grid grid-cols-3 text-center">
          {[
            [todayCount, ms.dr.today.sessions],
            [patientsToReview(portal, counts).length, ms.dr.today.toReview],
            [portal.patients.length, ms.dr.today.patients],
          ].map(([n, label]) => (
            <div key={label}>
              <dd className="font-heading text-[28px] font-extrabold leading-none text-forest">{n}</dd>
              <dt className="mt-1 text-[11px] text-muted">{label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="att-title">
        <div className="flex items-baseline justify-between">
          <h2 id="att-title" className="font-heading text-lg font-bold">
            {ms.dr.today.attention}
          </h2>
          <Link href="/doctor/patients" className="text-xs font-semibold text-forest">
            {ms.dr.today.seeAll}
          </Link>
        </div>
        {attention.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{ms.dr.today.noAttention}</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {attention.slice(0, 3).map(({ patient, attention: a }) => (
              <li key={patient.id}>
                <Link
                  href={a.kind === "crisis" ? `/doctor/patients/${patient.id}/checkin` : `/doctor/patients/${patient.id}`}
                  className="flex items-center gap-3 rounded-2xl bg-paper p-3.5 shadow-[0_4px_16px_rgba(23,56,47,0.08)]"
                >
                  <PatientAvatar
                    name={patient.name}
                    tone={a.kind === "missed" ? "warn" : "urgent"}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{patient.name}</span>
                    <span className="block text-[11px] text-muted">{reason(a)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
