"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { InterventionForm } from "@/components/portal/InterventionForm";
import { PatientNotFound } from "@/components/portal/PatientBits";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { assignIntervention } from "@/lib/care";
import { getPatient, usePortal } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";

export default function NewInterventionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const portal = usePortal();
  const [done, setDone] = useState(false);
  if (!portal) return null;
  const patient = getPatient(portal, id);
  if (!patient) return <PatientNotFound />;

  return (
    <>
      <InterventionForm
        patient={patient}
        title={ms.drc.form.newTitle}
        submitLabel={ms.drc.form.assign}
        backHref={`/doctor/patients/${patient.id}/care`}
        onSubmit={(v) => {
          assignIntervention(patient.id, v);
          setDone(true);
        }}
      />
      {done && (
        <Dialog
          title={ms.drc.reviews.assignedTitle}
          onClose={() => router.replace(`/doctor/patients/${patient.id}/care`)}
          actions={
            <>
              <ButtonLink href={`/doctor/patients/${patient.id}/care`} size="sm">
                {ms.drc.reviews.openPlan}
              </ButtonLink>
              <Button variant="outline" size="sm" onClick={() => router.replace("/doctor")}>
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
