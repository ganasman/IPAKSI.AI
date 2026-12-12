"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronRight, CircleAlert, ShieldCheck } from "lucide-react";
import { LineChart } from "@/components/charts/LineChart";
import { ConsentChip, PatientNotFound } from "@/components/portal/PatientBits";
import { PatientAvatar } from "@/components/portal/PatientAvatar";
import { PatientSection } from "@/components/portal/LockedSection";
import { BackButton } from "@/components/ui/BackButton";
import { Button, ButtonLink } from "@/components/ui/Button";
import { addDays, monthShort, startOfDay } from "@/lib/date";
import { canStart, demoStartNow, getPatient, requestAccess, usePortal, type ConsentKey } from "@/lib/portal";
import { useNow } from "@/lib/useNow";
import { ms } from "@/lib/i18n/ms";

const SHARE_ORDER: ConsentKey[] = ["moodTrends", "checkIns", "chatSummary", "pastRecaps", "interventionProgress", "islamicPreference", "voiceNotes"];

export default function PatientOverviewPage() {
  const { id } = useParams<{ id: string }>();
  const portal = usePortal();
  const now = useNow();
  const [moodNow] = useState(() => new Date());
  if (!portal) return null;
  const p = getPatient(portal, id);
  if (!p) return <PatientNotFound />;

  const first = p.name.split(" ")[0];
  const since = new Date(p.since);
  const shared = SHARE_ORDER.filter((k) => p.consent[k]);
  const startable = portal.sessions.find((s) => s.patientId === p.id && canStart(s, now));
  const demoSession = portal.sessions.find((s) => s.patientId === p.id && s.kind !== "inPerson" && (s.status === "confirmed"));
  const base = startOfDay(moodNow);
  const moodPoints = p.moods.map((value, i) => {
    const d = addDays(base, -(p.moods.length - 1 - i));
    return { label: String(d.getDate()), value, description: `${d.getDate()} ${monthShort(d)}: ${ms.checkin.moodLabels[value - 1]}` };
  });

  return (
    <main className="flex flex-col gap-4 px-5 pb-6 pt-6">
      <div className="flex items-center gap-2">
        <BackButton fallbackHref="/doctor/patients" />
        <ConsentChip patientId={p.id} />
      </div>

      <header className="flex items-center gap-3">
        <PatientAvatar name={p.name} size={56} tone="calm" />
        <div className="min-w-0">
          <h1 className="font-heading text-[26px] font-extrabold leading-tight text-forest">{p.name}</h1>
          <p className="text-xs text-muted">{ms.drp.overview.meta(p.age, p.occupation, `${monthShort(since)} ${since.getFullYear()}`)}</p>
          <p className="text-xs text-muted">{ms.drp.overview.meta2(p.sessionsCount, p.streak)}</p>
        </div>
      </header>

      {p.alertAt && !p.contacted && (
        <Link href={`/doctor/patients/${p.id}/checkin`} className="flex items-start gap-3 rounded-xl bg-danger/10 p-3.5">
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-[#8f2f22]" aria-hidden="true" />
          <span>
            <span className="block text-sm font-bold text-[#8f2f22]">{ms.drp.overview.alertTitle}</span>
            <span className="block text-xs text-[#8f2f22]/90">{ms.drp.overview.alertBody}</span>
            <span className="mt-1 block text-xs font-bold text-[#8f2f22]">{ms.drp.overview.reviewCrisis} →</span>
          </span>
        </Link>
      )}

      <div className="flex gap-3 rounded-xl bg-sage-100 p-3.5">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden="true" />
        <div className="text-[13px]">
          <p className="font-bold text-forest">{shared.length ? ms.drp.overview.sharedBy(first) : ms.drp.patients.noConsent}</p>
          <p className="mt-0.5 text-forest/80">
            {shared.length
              ? `${shared.map((k) => ms.drp.consent.items[k][0]).join(", ")}. ${ms.drp.overview.fullChatPrivate}`
              : ms.drp.overview.sharedNone}
          </p>
        </div>
      </div>

      <PatientSection
        title={ms.drp.overview.reportTitle}
        note={ms.drp.overview.reportEyebrow}
        allowed={p.consent.chatSummary}
        requested={p.requested.includes("chatSummary")}
        onRequest={() => requestAccess(p.id, "chatSummary")}
      >
        <p className="font-heading text-lg font-bold text-forest">{p.focus.slice(0, 2).join(" & ") || p.topic}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {p.themes.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <Link href={`/doctor/patients/${p.id}/summary`} className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand underline">
          {ms.drp.overview.openSummary}
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </Link>
      </PatientSection>

      <PatientSection
        title={ms.drp.overview.moodTitle}
        allowed={p.consent.moodTrends}
        requested={p.requested.includes("moodTrends")}
        onRequest={() => requestAccess(p.id, "moodTrends")}
      >
        <LineChart
          points={moodPoints}
          min={1}
          max={5}
          axis={[
            { value: 5, label: ms.profile.moodAxis.good },
            { value: 3, label: ms.profile.moodAxis.okay },
            { value: 1, label: ms.profile.moodAxis.sad },
          ]}
          ariaLabel={ms.drp.overview.moodTitle}
        />
      </PatientSection>

      <div className="space-y-3">
        {startable ? (
          <ButtonLink href={`/doctor/call/${startable.id}`} size="lg" className="w-full rounded-xl">
            {ms.drp.overview.startSession} →
          </ButtonLink>
        ) : (
          <div>
            <Button size="lg" disabled className="w-full rounded-xl">
              {ms.drp.overview.startSession} →
            </Button>
            <p className="mt-1.5 text-center text-[11px] text-muted">{ms.drp.overview.startHint}</p>
          </div>
        )}
        <ButtonLink href={`/doctor/patients/${p.id}/checkin`} variant="outline" size="lg" className="w-full rounded-xl">
          {ms.drp.overview.fullCheckIn}
        </ButtonLink>
        <ButtonLink href={`/doctor/patients/${p.id}/care`} variant="outline" size="lg" className="w-full rounded-xl">
          {ms.drp.overview.carePlan}
        </ButtonLink>
        <ButtonLink href={`/doctor/patients/${p.id}/messages`} variant="outline" size="lg" className="w-full rounded-xl">
          {ms.dre.messages.button}
        </ButtonLink>
        {process.env.NODE_ENV !== "production" && !startable && demoSession && (
          <Button variant="soft" size="sm" className="w-full" onClick={() => demoStartNow(demoSession.id)}>
            {ms.dre.demoStart}
          </Button>
        )}
      </div>
    </main>
  );
}
