"use client";

import Link from "next/link";
import { AlarmClock, CircleAlert, PhoneMissed, Sparkles } from "lucide-react";
import { BackButton } from "@/components/ui/BackButton";
import { PatientAvatar } from "@/components/portal/PatientAvatar";
import { formatDateShort, formatTime, isSameDay } from "@/lib/date";
import { buildNotices, usePortal, type Notice } from "@/lib/portal";
import { pendingInterventions, reviewCounts, useCare } from "@/lib/care";
import { useNow } from "@/lib/useNow";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

function when(at: number, now: Date) {
  const d = new Date(at);
  return isSameDay(d, now) ? `${ms.dr.notif.today}, ${formatTime(d)}` : `${formatDateShort(d)}, ${formatTime(d)}`;
}

function NoticeCard({ n, now }: { n: Notice; now: Date }) {
  const card = "block rounded-2xl p-4";
  switch (n.kind) {
    case "crisis":
      return (
        <Link href={`/doctor/patients/${n.patient.id}/checkin`} className={cn(card, "bg-danger/10")}>
          <p className="flex items-center gap-2 text-sm font-bold text-[#8f2f22]">
            <CircleAlert className="size-4" aria-hidden="true" />
            {ms.dr.notif.crisis}
          </p>
          <p className="mt-1 text-xs text-[#8f2f22]/90">
            {n.patient.name} · {when(n.at, now)}
          </p>
          <p className="mt-2 text-xs font-bold text-[#8f2f22]">{ms.dr.notif.reviewNow} →</p>
        </Link>
      );
    case "missedCall":
      return (
        <Link href={`/doctor/patients/${n.patient.id}`} className={cn(card, "bg-meter-yellow/20")}>
          <p className="flex items-center gap-2 text-sm font-bold text-[#7a5410]">
            <PhoneMissed className="size-4" aria-hidden="true" />
            {ms.dr.notif.missedCall}
          </p>
          <p className="mt-1 text-xs text-[#7a5410]/90">
            {n.patient.name} · {when(n.at, now)}
          </p>
          <p className="mt-2 text-xs font-bold text-[#7a5410]">{ms.dr.notif.callBack} →</p>
        </Link>
      );
    case "checkInRequest":
      return (
        <Link href={`/doctor/patients/${n.patient.id}`} className={cn(card, "bg-paper shadow-[0_2px_10px_rgba(23,56,47,0.06)]")}>
          <p className="text-sm font-bold">
            {n.patient.name} · {ms.dr.notif.checkInRequest}
          </p>
          <p className="mt-0.5 text-xs text-muted">{ms.dr.notif.patientRequest(ms.dr.notif.today)}</p>
        </Link>
      );
    case "aiSuggestions":
      return (
        <Link href="/doctor/reviews" className={cn(card, "bg-paper shadow-[0_2px_10px_rgba(23,56,47,0.06)]")}>
          <p className="flex items-center gap-2 text-sm font-bold">
            <Sparkles className="size-4 text-brand" aria-hidden="true" />
            {ms.dr.notif.aiSuggestions(n.count)}
          </p>
          <p className="mt-0.5 text-xs text-muted">{ms.dr.notif.patientSeesApproved}</p>
        </Link>
      );
    case "sessionRequest":
      return (
        <Link href="/doctor/schedule" className={cn(card, "bg-paper shadow-[0_2px_10px_rgba(23,56,47,0.06)]")}>
          <p className="text-sm font-bold">
            {n.patient.name} · {ms.dr.notif.sessionRequest}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {n.session.topic === "Pesakit baharu" ? `${ms.dr.notif.newPatient} · ` : ""}
            {formatDateShort(new Date(n.session.start))}, {formatTime(new Date(n.session.start))} · {ms.sessions.kindShort[n.session.kind]}
          </p>
        </Link>
      );
    case "sessionSoon":
      return (
        <Link href="/doctor/schedule" className={cn(card, "bg-paper shadow-[0_2px_10px_rgba(23,56,47,0.06)]")}>
          <p className="flex items-center gap-2 text-sm font-bold">
            <AlarmClock className="size-4 text-brand" aria-hidden="true" />
            {ms.dr.notif.sessionIn(n.minutes)}
          </p>
          <p className="mt-0.5 flex items-center gap-2 text-xs text-muted">
            <PatientAvatar name={n.patient.name} size={20} />
            {n.patient.name} · {ms.sessions.kindShort[n.session.kind]} · {formatTime(new Date(n.session.start))}
          </p>
        </Link>
      );
  }
}

function Group({ title, items, now }: { title: string; items: Notice[]; now: Date }) {
  if (items.length === 0) return null;
  return (
    <section aria-label={title}>
      <h2 className="font-heading text-lg font-bold text-forest">{title}</h2>
      <ul className="mt-3 space-y-2.5">
        {items.map((n, i) => (
          <li key={`${n.kind}-${i}`}>
            <NoticeCard n={n} now={now} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function NotificationsPage() {
  const portal = usePortal();
  const care = useCare();
  const now = useNow();
  if (!portal || !care) return null;
  const { urgent, review, schedule, total } = buildNotices(portal, now, reviewCounts(care), pendingInterventions(care).length);

  return (
    <main className="flex flex-col gap-6 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/doctor" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.dr.notif.title}</h1>
      </header>
      {total === 0 && <p className="text-sm text-muted">{ms.dr.notif.empty}</p>}
      <Group title={ms.dr.notif.urgent} items={urgent} now={now} />
      <Group title={ms.dr.notif.review} items={review} now={now} />
      <Group title={ms.dr.notif.schedule} items={schedule} now={now} />
    </main>
  );
}
