"use client";

import { useParams } from "next/navigation";
import { Check, Minus, ShieldAlert } from "lucide-react";
import { ConsentChip, PatientNotFound } from "@/components/portal/PatientBits";
import { BackButton } from "@/components/ui/BackButton";
import { ButtonLink } from "@/components/ui/Button";
import { doneCount, useCare, type DayState } from "@/lib/care";
import { monthShort } from "@/lib/date";
import { getPatient, usePortal } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const dayTone: Record<DayState, string> = {
  done: "bg-sage-100 text-forest",
  missed: "bg-danger/15 text-[#8f2f22]",
  pending: "bg-paper text-muted border border-line",
};

export default function InterventionDetailPage() {
  const { id, iid } = useParams<{ id: string; iid: string }>();
  const portal = usePortal();
  const care = useCare();
  if (!portal || !care) return null;
  const p = getPatient(portal, id);
  if (!p) return <PatientNotFound />;
  const item = care.interventions.find((i) => i.id === iid && i.patientId === p.id);

  if (!item) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-sm text-muted">{ms.drp.intervention.notFound}</p>
        <ButtonLink href={`/doctor/patients/${p.id}/care`} variant="outline">
          {ms.drp.intervention.back}
        </ButtonLink>
      </main>
    );
  }

  const first = p.name.split(" ")[0];
  const since = new Date(item.since);
  const isDua = item.type === "dua";
  const blocked = isDua && !p.consent.islamicPreference;
  const progressAllowed = p.consent.interventionProgress;

  return (
    <main className="flex flex-col gap-4 px-5 pb-6 pt-6">
      <div className="flex items-center gap-2">
        <BackButton fallbackHref={`/doctor/patients/${p.id}/care`} />
        <ConsentChip patientId={p.id} />
      </div>

      <header>
        <p className="text-xs text-muted">{ms.drp.care.types[item.type]}</p>
        <h1 className="text-[26px] font-extrabold leading-tight text-forest">{item.title}</h1>
        <p className="mt-1 text-xs text-muted">
          {ms.drp.intervention.meta(p.name, `${since.getDate()} ${monthShort(since)}`, `${ms.drp.care.freq[item.frequency]}, ${item.reminder}`)}
        </p>
        <p className="mt-1 text-[11px] font-semibold text-brand">
          {item.source === "ai" ? ms.drp.intervention.sourceAi : ms.drp.intervention.sourceDoctor}
        </p>
      </header>

      {blocked ? (
        <p className="flex gap-3 rounded-xl bg-meter-yellow/20 p-3.5 text-[13px] text-[#6b4a0d]">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {ms.drp.intervention.islamicLocked}
        </p>
      ) : (
        <section className="rounded-2xl bg-sage-100 p-4 text-center">
          <p className="text-[10px] font-bold uppercase tracking-wider text-forest/70">{ms.drp.intervention.shown}</p>
          {item.dua ? (
            <>
              <p lang="ar" dir="rtl" className="mt-2 font-arabic text-[28px] leading-[1.9] text-forest">
                {item.dua.arabic}
              </p>
              <p className="text-xs italic text-forest/80">{item.dua.transliteration}</p>
              <p className="mt-1 text-xs text-forest/80">“{item.dua.meaning}”</p>
              <p className="mt-3 text-[10px] text-forest/60">{ms.drp.intervention.reviewNote}</p>
            </>
          ) : (
            <div className="mt-2 text-left">
              <p className="text-xs font-bold text-forest">{ms.drp.intervention.instructions}</p>
              <p className="mt-1 whitespace-pre-line text-sm text-forest">{item.instructions}</p>
            </div>
          )}
        </section>
      )}

      <section className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
        <h2 className="font-heading text-base font-bold">{ms.drp.intervention.why}</h2>
        <p className="mt-1 text-sm text-muted">{item.why}</p>
      </section>

      {progressAllowed ? (
        <section className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
          <h2 className="font-heading text-base font-bold">{ms.drp.intervention.progressOf(first)}</h2>
          <ul className="mt-3 grid grid-cols-7 gap-1.5">
            {item.days.map((d, i) => (
              <li key={i} className={cn("grid place-items-center gap-0.5 rounded-lg px-0.5 py-2 text-center", dayTone[d])}>
                {d === "done" ? <Check className="size-4" aria-hidden="true" /> : d === "missed" ? <Minus className="size-4" aria-hidden="true" /> : <span className="size-4 text-center text-xs">·</span>}
                <span className="text-[9px] font-semibold">{ms.drp.intervention.week[i]}</span>
                <span className="sr-only">{ms.drp.intervention.dayState[d]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">{ms.drp.intervention.daysSummary(doneCount(item))}</p>
        </section>
      ) : (
        <p className="rounded-xl bg-sage-50 p-3.5 text-xs text-muted">{ms.drp.care.locked}</p>
      )}

      {progressAllowed && item.followUps.length > 0 && (
        <section className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
          <h2 className="font-heading text-base font-bold">{ms.drp.intervention.followUps}</h2>
          {item.aiCheckIn && <p className="text-[11px] text-muted">{ms.drp.intervention.aiCheckInAt(item.aiCheckIn)}</p>}
          <ul className="mt-3 space-y-2">
            {item.followUps.map((f, i) => (
              <li key={i} className={cn("flex", f.from === "patient" ? "justify-end" : "justify-start")}>
                <p
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
                    f.from === "ai" ? "bg-forest text-white" : "bg-sage-100 text-forest",
                  )}
                >
                  <span className="sr-only">{f.from === "ai" ? "TherapAI: " : `${first}: `}</span>
                  {f.text}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
