"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { InterventionForm } from "@/components/portal/InterventionForm";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { approveWithEdits, useCare } from "@/lib/care";
import { getPatient, usePortal } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";

export default function EditSuggestionPage() {
  const { iid } = useParams<{ iid: string }>();
  const router = useRouter();
  const portal = usePortal();
  const care = useCare();
  const [done, setDone] = useState(false);
  if (!portal || !care) return null;
  const item = care.interventions.find((i) => i.id === iid && (i.status === "pending" || done));
  const patient = item ? getPatient(portal, item.patientId) : undefined;

  if (!item || !patient) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-sm text-muted">{ms.drc.reviews.notFound}</p>
        <ButtonLink href="/doctor/reviews" variant="outline">
          {ms.drc.reviews.back}
        </ButtonLink>
      </main>
    );
  }

  return (
    <>
      <InterventionForm
        patient={patient}
        initial={item}
        title={ms.drc.form.editTitle}
        submitLabel={ms.drc.form.approveEdited}
        backHref="/doctor/reviews"
        onSubmit={(v) => {
          approveWithEdits(item.id, v);
          setDone(true);
        }}
      />
      {done && (
        <Dialog
          title={ms.drc.reviews.assignedTitle}
          onClose={() => router.replace("/doctor/reviews")}
          actions={
            <>
              <ButtonLink href={`/doctor/patients/${patient.id}/care`} size="sm">
                {ms.drc.reviews.openPlan}
              </ButtonLink>
              <Button variant="outline" size="sm" onClick={() => router.replace("/doctor/reviews")}>
                {ms.drc.reviews.close}
              </Button>
            </>
          }
        >
          {ms.drc.reviews.assignedBody(patient.name.split(" ")[0])}
        </Dialog>
      )}
    </>
  );
}
