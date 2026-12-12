"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Check, Lock, ShieldCheck } from "lucide-react";
import { PatientNotFound } from "@/components/portal/PatientBits";
import { PatientSection } from "@/components/portal/LockedSection";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { markSummaryReviewed, useCare } from "@/lib/care";
import { formatTime, monthShort } from "@/lib/date";
import { getPatient, requestAccess, upcomingSessions, useDoctorName, usePortal } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";

export default function ChatSummaryPage() {
  const { id } = useParams<{ id: string }>();
  const portal = usePortal();
  const care = useCare();
  const doctor = useDoctorName();
  const [approvedAt] = useState(() => Date.now() - 5 * 3_600_000);
  if (!portal || !care) return null;
  const p = getPatient(portal, id);
  if (!p) return <PatientNotFound />;

  const first = p.name.split(" ")[0];
  const when = new Date(approvedAt);
  const next = upcomingSessions(portal, new Date()).find((s) => s.patientId === p.id);
  const reviewed = care.summaryReviewed[p.id];

  return (
    <main className="flex flex-col gap-4 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref={`/doctor/patients/${p.id}`} />
        <p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-brand">{ms.drp.summary.eyebrow}</p>
        <h1 className="text-[28px] font-extrabold text-forest">{ms.drp.summary.title}</h1>
      </header>

      <PatientSection
        title={ms.drp.overview.reportTitle}
        allowed={p.consent.chatSummary}
        requested={p.requested.includes("chatSummary")}
        onRequest={() => requestAccess(p.id, "chatSummary")}
      >
        <div className="flex gap-3 rounded-xl bg-sage-100 p-3.5 text-[13px]">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden="true" />
          <div>
            <p className="font-bold text-forest">{ms.drp.summary.approvedBy(first)}</p>
            <p className="text-forest/80">
              {ms.drp.summary.sharedWith(doctor, `${when.getDate()} ${monthShort(when)}, ${formatTime(when)}`)}
            </p>
            {next && <p className="text-forest/80">{ms.drp.summary.followUp(formatTime(new Date(next.start)))}</p>}
          </div>
        </div>

        <div className="mt-3 rounded-xl bg-white p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{ms.drp.overview.reportEyebrow}</p>
          <p className="mt-1 font-heading text-xl font-extrabold text-forest">{p.focus.slice(0, 2).join(" & ") || p.topic}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {p.themes.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        <div className="mt-3 rounded-xl bg-white p-4">
          <p className="font-heading text-base font-bold text-forest">{ms.drp.summary.exploreTitle}</p>
          <p className="text-[11px] text-muted">{ms.drp.summary.exploreNote}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {ms.drp.summary.prompts.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </PatientSection>

      <div className="flex gap-3 rounded-xl bg-sage-100 p-3.5 text-[13px]">
        <Lock className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
        <div>
          <p className="font-bold text-forest">{ms.drp.summary.fullPrivate}</p>
          <p className="text-forest/80">{ms.drp.summary.notDx(first)}</p>
        </div>
      </div>

      {p.consent.chatSummary && (
        <Button
          size="lg"
          className="w-full rounded-xl"
          disabled={!!reviewed}
          onClick={() => markSummaryReviewed(p.id)}
        >
          <Check className="size-4" aria-hidden="true" />
          {reviewed ? ms.drp.summary.reviewed : ms.drp.summary.markReviewed}
        </Button>
      )}
    </main>
  );
}
