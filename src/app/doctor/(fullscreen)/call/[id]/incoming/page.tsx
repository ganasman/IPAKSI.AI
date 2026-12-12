"use client";

import { useParams, useRouter } from "next/navigation";
import { Phone, PhoneOff } from "lucide-react";
import { PatientAvatar } from "@/components/portal/PatientAvatar";
import { ButtonLink } from "@/components/ui/Button";
import { formatTime } from "@/lib/date";
import { getPatient, usePortal } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";

/** Simulasi panggilan masuk daripada pesakit sebelum sesi dijawab. */
export default function IncomingCallPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const portal = usePortal();
  if (!portal) return null;
  const session = portal.sessions.find((s) => s.id === id);
  const patient = session ? getPatient(portal, session.patientId) : undefined;

  if (!session || !patient || session.kind === "inPerson") {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-sm text-muted">{ms.dre.live.notFound}</p>
        <ButtonLink href="/doctor/patients" variant="outline">
          {ms.dre.live.backToPatients}
        </ButtonLink>
      </main>
    );
  }

  const last = patient.checkIns[0];
  const lines: string[] =
    patient.consent.checkIns && last
      ? [ms.dre.incoming.lastCheckIn(last.daysAgo, patient.topic.toLowerCase()), ms.dre.incoming.sleep(last.sleep)]
      : [ms.dre.incoming.notShared];
  lines.push(patient.recordingConsent ? ms.dre.incoming.recording : ms.dre.incoming.noRecording);

  return (
    <main className="flex flex-1 flex-col px-6 pb-10 pt-10 text-center">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted" role="status">
        {session.kind === "video" ? ms.dre.incoming.video : ms.dre.incoming.voice}
      </p>
      <div className="mx-auto mt-6 grid size-40 place-items-center rounded-full bg-sage-50">
        <div className="grid size-32 place-items-center rounded-full bg-sage-100">
          <PatientAvatar name={patient.name} size={92} tone="calm" />
        </div>
      </div>
      <h1 className="mt-4 font-heading text-[28px] font-extrabold text-forest">{patient.name}</h1>
      <p className="text-xs text-muted">{ms.dre.incoming.meta(patient.sessionsCount + 1, formatTime(new Date(session.start)))}</p>

      <section className="mt-5 rounded-2xl bg-paper p-4 text-left shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
        <h2 className="text-sm font-bold">{ms.dre.incoming.before}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>

      <div className="mt-auto flex justify-around pt-10">
        <button type="button" onClick={() => router.replace(`/doctor/patients/${patient.id}`)} className="flex flex-col items-center gap-1.5">
          <span className="grid size-16 place-items-center rounded-full bg-[#a8452f] text-white">
            <PhoneOff className="size-6" aria-hidden="true" />
          </span>
          <span className="text-xs font-semibold">{ms.dre.incoming.decline}</span>
        </button>
        <button type="button" onClick={() => router.replace(`/doctor/call/${session.id}`)} className="flex flex-col items-center gap-1.5">
          <span className="grid size-16 place-items-center rounded-full bg-forest text-white">
            <Phone className="size-6" aria-hidden="true" />
          </span>
          <span className="text-xs font-semibold">{ms.dre.incoming.accept}</span>
        </button>
      </div>
    </main>
  );
}
