"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CircleAlert, ChevronLeft, ChevronRight, ShieldCheck, Sparkles } from "lucide-react";
import { PatientNotFound } from "@/components/portal/PatientBits";
import { PatientSection } from "@/components/portal/LockedSection";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { markReviewed, recordCrisisAction, setAccuracy, useCare } from "@/lib/care";
import { formatDateShort, formatTime } from "@/lib/date";
import { getPatient, markContacted, requestAccess, usePortal } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

type Modal = "call" | "escalate" | "feedback" | null;

export default function CheckInReviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const portal = usePortal();
  const care = useCare();
  const [picked, setPicked] = useState<number | null>(null);
  const [modal, setModal] = useState<Modal>(null);
  if (!portal || !care) return null;
  const p = getPatient(portal, id);
  if (!p) return <PatientNotFound />;

  const reviews = care.reviews.filter((r) => r.patientId === p.id).sort((a, b) => b.at - a.at);
  const firstPending = reviews.findIndex((r) => r.status === "pending");
  const index = Math.min(picked ?? (firstPending >= 0 ? firstPending : 0), Math.max(reviews.length - 1, 0));
  const r = reviews[index];
  const actions = care.crisisActions[p.id] ?? [];
  const first = p.name.split(" ")[0];

  if (!r) {
    return (
      <main className="flex flex-col gap-4 px-5 pb-6 pt-6">
        <BackButton fallbackHref={`/doctor/patients/${p.id}`} />
        <h1 className="text-[28px] font-extrabold text-forest">{ms.drp.checkin.title}</h1>
        <p className="text-sm text-muted">{ms.drp.checkin.empty}</p>
      </main>
    );
  }

  const when = new Date(r.at);
  const allowed = p.consent.checkIns;

  function finish() {
    markReviewed(r.id);
    if (index < reviews.length - 1) setPicked(index + 1);
    else router.push(`/doctor/patients/${p!.id}`);
  }

  return (
    <main className="flex flex-col gap-4 px-5 pb-6 pt-6">
      <div className="flex items-center justify-between">
        <BackButton fallbackHref={`/doctor/patients/${p.id}`} />
        <div role="group" aria-label={ms.drp.checkin.pagerLabel} className="flex items-center gap-1 text-xs text-muted">
          <button
            type="button"
            onClick={() => setPicked(index - 1)}
            disabled={index === 0}
            aria-label={ms.drp.checkin.prev}
            className="grid size-8 place-items-center rounded-full disabled:opacity-30"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span aria-live="polite">{ms.drp.checkin.pager(index + 1, reviews.length)}</span>
          <button
            type="button"
            onClick={() => setPicked(index + 1)}
            disabled={index >= reviews.length - 1}
            aria-label={ms.drp.checkin.next}
            className="grid size-8 place-items-center rounded-full disabled:opacity-30"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <header>
        <h1 className="text-[28px] font-extrabold text-forest">{ms.drp.checkin.title}</h1>
        <p className="text-xs text-muted">
          {p.name} · {formatDateShort(when)}, {formatTime(when)}
          {r.status === "reviewed" && ` · ${ms.drp.summary.reviewed}`}
        </p>
      </header>

      {r.crisis ? (
        <section role="alert" className="rounded-2xl bg-danger/10 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-[#8f2f22]">
            <CircleAlert className="size-4" aria-hidden="true" />
            {ms.drp.checkin.crisisTitle(r.answers.findIndex((a) => a.flagged) + 1)}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#8f2f22]">{ms.drp.checkin.crisisUrgent}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button variant="outline" size="md" className="border-[#8f2f22]/40 bg-white/60" onClick={() => setModal("call")}>
              {ms.drp.checkin.callPatient}
            </Button>
            <Button variant="outline" size="md" className="border-[#8f2f22]/40 bg-white/60" onClick={() => setModal("escalate")}>
              {ms.drp.checkin.escalate}
            </Button>
          </div>
          {actions.length > 0 && (
            <p role="status" className="mt-2 text-xs text-[#8f2f22]">
              {actions.includes("called") && `${ms.drp.checkin.contacted}. `}
              {actions.includes("escalated") && `${ms.drp.checkin.escalate} (demo).`}
            </p>
          )}
        </section>
      ) : (
        <div className="flex gap-3 rounded-xl bg-sage-100 p-3.5 text-[13px]">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden="true" />
          <div>
            <p className="font-bold text-forest">{ms.drp.checkin.aiScreenOk}</p>
            <p className="text-forest/80">{ms.drp.checkin.aiScreenNote}</p>
          </div>
        </div>
      )}

      <PatientSection
        title={ms.drp.checkin.summaryTitle}
        allowed={allowed}
        requested={p.requested.includes("checkIns")}
        onRequest={() => requestAccess(p.id, "checkIns")}
      >
        <div className="rounded-xl bg-sage-100 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-bold text-forest">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {ms.drp.checkin.summaryTitle}
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {r.summary.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <ul className="mt-3 flex flex-wrap gap-2">
            {r.tags.map((t) => (
              <li key={t} className="rounded-full border border-forest/40 px-3 py-1 text-[11px] font-semibold text-forest">
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs font-semibold">{ms.drp.checkin.accurateQ}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button
              size="md"
              variant={r.accuracy === "accurate" ? "primary" : "outline"}
              className={cn(r.accuracy === "accurate" && "bg-ink")}
              aria-pressed={r.accuracy === "accurate"}
              onClick={() => setAccuracy(r.id, "accurate")}
            >
              {ms.drp.checkin.accurate}
            </Button>
            <Button
              size="md"
              variant={r.accuracy === "changes" ? "primary" : "outline"}
              aria-pressed={r.accuracy === "changes"}
              onClick={() => setModal("feedback")}
            >
              {ms.drp.checkin.needsChanges}
            </Button>
          </div>
          {r.accuracy && (
            <p role="status" className="mt-2 text-[11px] text-muted">
              {ms.drp.checkin.accuracyThanks}
            </p>
          )}
        </div>

        <h2 className="mt-4 font-heading text-lg font-bold">{ms.drp.checkin.answersTitle}</h2>
        <ol className="mt-2 space-y-2">
          {r.answers.map((a, i) => (
            <li
              key={a.q}
              className={cn("rounded-xl bg-white p-3.5", a.flagged && "border border-danger/50")}
            >
              <p className="text-xs font-bold text-forest">
                {i + 1} · {a.q}: <span className="font-semibold">{a.a}</span>
              </p>
              {a.prev && <p className="mt-0.5 text-[11px] text-muted">{ms.drp.checkin.previous(a.prev)}</p>}
            </li>
          ))}
        </ol>
      </PatientSection>

      <Button size="lg" className="w-full rounded-xl" onClick={finish}>
        {ms.drp.checkin.done} →
      </Button>

      {modal === "call" && (
        <Dialog
          title={ms.drp.checkin.callTitle}
          onClose={() => setModal(null)}
          actions={
            <Button
              size="sm"
              onClick={() => {
                markContacted(p.id);
                recordCrisisAction(p.id, "called");
                setModal(null);
              }}
            >
              {ms.drp.checkin.returnToCrisis}
            </Button>
          }
        >
          {ms.drp.checkin.callBody} ({first})
        </Dialog>
      )}
      {modal === "escalate" && (
        <Dialog
          title={ms.drp.checkin.escalateTitle}
          onClose={() => setModal(null)}
          actions={
            <Button
              size="sm"
              onClick={() => {
                recordCrisisAction(p.id, "escalated");
                setModal(null);
              }}
            >
              {ms.drp.checkin.returnToCrisis}
            </Button>
          }
        >
          {ms.drp.checkin.escalateBody}
        </Dialog>
      )}
      {modal === "feedback" && (
        <Dialog
          title={ms.drp.checkin.feedbackTitle}
          onClose={() => setModal(null)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setModal(null)}>
                {ms.drp.checkin.cancel}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setAccuracy(r.id, "changes");
                  setModal(null);
                }}
              >
                {ms.drp.checkin.flag}
              </Button>
            </>
          }
        >
          {ms.drp.checkin.feedbackBody}
        </Dialog>
      )}
    </main>
  );
}
