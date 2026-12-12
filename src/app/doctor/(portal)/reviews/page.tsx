"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { PatientAvatar } from "@/components/portal/PatientAvatar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ChipRadio } from "@/components/ui/ChipRadio";
import { Dialog } from "@/components/ui/Dialog";
import { approveIntervention, declineIntervention, useCare, type Intervention } from "@/lib/care";
import { getPatient, usePortal } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";

type Filter = "pending" | "approved" | "declined";
type Result = { kind: "approved" | "declined"; item: Intervention } | { kind: "audit" } | null;
const statusOf: Record<Filter, Intervention["status"]> = { pending: "pending", approved: "active", declined: "declined" };

export default function ReviewsPage() {
  const portal = usePortal();
  const care = useCare();
  const [filter, setFilter] = useState<Filter>("pending");
  const [result, setResult] = useState<Result>(null);
  if (!portal || !care) return null;

  // Cadangan AI sahaja (bukan tugasan yang ditetapkan sendiri oleh doktor)
  const suggestions = care.interventions.filter((i) => i.fromSuggestion);
  const count = (f: Filter) => suggestions.filter((i) => i.status === statusOf[f]).length;
  const list = suggestions.filter((i) => i.status === statusOf[filter]);
  const { audit } = care;

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-8">
      <header>
        <h1 className="text-[28px] font-extrabold text-forest">{ms.drc.reviews.title}</h1>
        <p className="mt-1 text-sm text-muted">{ms.drc.reviews.subtitle}</p>
      </header>

      <fieldset>
        <legend className="sr-only">{ms.drc.reviews.filterLabel}</legend>
        <div className="flex flex-wrap gap-2">
          {(["pending", "approved", "declined"] as Filter[]).map((f) => (
            <ChipRadio
              key={f}
              name="review-filter"
              value={f}
              checked={filter === f}
              onChange={() => setFilter(f)}
              className="h-9 px-4 text-xs font-semibold"
              checkedClassName="border-ink bg-ink text-white"
            >
              {ms.drc.reviews.filters[f]} · {count(f)}
            </ChipRadio>
          ))}
        </div>
      </fieldset>

      {list.length === 0 ? (
        <section className="flex flex-col items-center gap-2 py-6 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-sage-100 text-forest">
            <Check className="size-7" aria-hidden="true" />
          </span>
          <h2 className="font-heading text-xl font-extrabold text-forest">
            {filter === "pending" ? ms.drc.reviews.caughtUpTitle : filter === "approved" ? ms.drc.reviews.emptyApproved : ms.drc.reviews.emptyDeclined}
          </h2>
          {filter === "pending" && <p className="max-w-[17rem] text-sm text-muted">{ms.drc.reviews.caughtUpBody}</p>}
          <ButtonLink href="/doctor/patients" variant="outline" className="mt-2">
            {ms.drc.reviews.viewAssigned} →
          </ButtonLink>
        </section>
      ) : (
        <ul className="space-y-3" aria-live="polite">
          {list.map((i) => {
            const patient = getPatient(portal, i.patientId);
            if (!patient) return null;
            return (
              <li key={i.id} className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
                <div className="flex items-center gap-3">
                  <PatientAvatar name={patient.name} size={36} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{patient.name}</p>
                    <p className="truncate text-[11px] text-muted">{i.context}</p>
                  </div>
                </div>
                <div className="mt-3 rounded-xl bg-sage-100 p-3.5">
                  <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-forest/70">
                    <Sparkles className="size-3" aria-hidden="true" />
                    {ms.drc.reviews.eyebrow}
                  </p>
                  <p className="mt-1 font-heading text-base font-bold text-forest">{i.title}</p>
                  <p className="mt-1 whitespace-pre-line text-xs text-forest/90">{i.instructions}</p>
                </div>
                <p className="mt-2 text-[11px] text-muted">
                  <span className="font-semibold">{ms.drc.reviews.why}:</span> {i.why}
                </p>
                {i.status === "pending" ? (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      aria-label={ms.drc.reviews.declineLabel(i.title)}
                      onClick={() => {
                        declineIntervention(i.id);
                        setResult({ kind: "declined", item: i });
                      }}
                    >
                      {ms.drc.reviews.decline}
                    </Button>
                    <ButtonLink href={`/doctor/reviews/${i.id}/edit`} variant="outline" size="sm">
                      <span className="sr-only">{ms.drc.reviews.editLabel(i.title)}</span>
                      <span aria-hidden="true">{ms.drc.reviews.edit}</span>
                    </ButtonLink>
                    <Button
                      size="sm"
                      className="bg-ink"
                      aria-label={ms.drc.reviews.approveLabel(i.title)}
                      onClick={() => {
                        approveIntervention(i.id);
                        setResult({ kind: "approved", item: i });
                      }}
                    >
                      {ms.drc.reviews.approve}
                    </Button>
                  </div>
                ) : (
                  <div className="mt-3 flex items-center justify-between">
                    <span className="rounded-full bg-sage-100 px-3 py-1 text-[11px] font-bold text-forest">
                      {ms.drc.reviews.status[i.status === "active" ? "active" : "declined"]}
                    </span>
                    {i.status === "active" && (
                      <Link href={`/doctor/patients/${i.patientId}/care/${i.id}`} className="text-xs font-bold text-brand underline">
                        {ms.drc.reviews.openPlan}
                      </Link>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <section aria-labelledby="audit-title">
        <h2 id="audit-title" className="font-heading text-lg font-bold">
          {ms.drc.reviews.auditTitle}
        </h2>
        <button
          type="button"
          onClick={() => setResult({ kind: "audit" })}
          className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-paper p-4 text-left shadow-[0_4px_16px_rgba(23,56,47,0.08)]"
        >
          <Sparkles className="size-5 text-brand" aria-hidden="true" />
          <span>
            <span className="block text-sm font-bold">{ms.drc.reviews.auditChats(audit.chats)}</span>
            <span className="block text-xs text-muted">{ms.drc.reviews.auditLine(audit.appropriate, audit.flagged)}</span>
          </span>
        </button>
      </section>

      {result?.kind === "audit" && (
        <Dialog
          title={ms.drc.reviews.auditTitle}
          onClose={() => setResult(null)}
          actions={<Button size="sm" onClick={() => setResult(null)}>{ms.drc.reviews.done}</Button>}
        >
          <p>{ms.drc.reviews.auditLine(audit.appropriate, audit.flagged)}</p>
          <p className="mt-1">{ms.drc.reviews.auditPrivate}</p>
        </Dialog>
      )}
      {result && result.kind !== "audit" && (
        <Dialog
          title={result.kind === "approved" ? ms.drc.reviews.approvedTitle : ms.drc.reviews.declinedTitle}
          onClose={() => setResult(null)}
          actions={
            <>
              {result.kind === "approved" && (
                <ButtonLink href={`/doctor/patients/${result.item.patientId}/care`} size="sm">
                  {ms.drc.reviews.openPlan}
                </ButtonLink>
              )}
              <Button variant="outline" size="sm" onClick={() => setResult(null)}>
                {ms.drc.reviews.doneReviewing}
              </Button>
            </>
          }
        >
          {result.kind === "approved" ? ms.drc.reviews.approvedBody : ms.drc.reviews.declinedBody}
        </Dialog>
      )}
    </main>
  );
}
