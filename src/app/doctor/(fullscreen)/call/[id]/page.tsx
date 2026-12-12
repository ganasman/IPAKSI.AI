"use client";

import { useParams } from "next/navigation";
import { DoctorSession } from "@/components/portal/DoctorSession";
import { ButtonLink } from "@/components/ui/Button";
import { getPatient, usePortal } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";

/** Sesi berjalan dari sisi doktor (suara atau video). */
export default function DoctorCallPage() {
  const { id } = useParams<{ id: string }>();
  const portal = usePortal();
  if (!portal) return null;
  const session = portal.sessions.find((s) => s.id === id);
  const patient = session ? getPatient(portal, session.patientId) : undefined;

  if (!session || !patient || session.kind === "inPerson" || (session.status !== "confirmed" && session.status !== "completed")) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-sm text-muted">{ms.dre.live.notFound}</p>
        <ButtonLink href="/doctor/patients" variant="outline">
          {ms.dre.live.backToPatients}
        </ButtonLink>
      </main>
    );
  }
  return <DoctorSession key={session.id} session={session} patient={patient} />;
}
