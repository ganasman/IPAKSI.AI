"use client";

import { useState } from "react";
import { BackButton } from "@/components/ui/BackButton";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Switch } from "@/components/ui/Switch";
import { setConsent, useConsent, type Consent } from "@/lib/consent";
import { exportAllData, wipeAllData } from "@/lib/data";
import { doctors } from "@/lib/mock/doctors";
import { ms } from "@/lib/i18n/ms";

const FLAGS = [
  ["moodTrends", ms.privacy.moodTrends],
  ["chatSummary", ms.privacy.chatSummary],
  ["pastRecaps", ms.privacy.pastRecaps],
  ["checkIns", ms.privacy.checkIns],
  ["interventionProgress", ms.privacy.interventionProgress],
  ["islamicPreference", ms.privacy.islamicPreference],
] as const;

function DoctorConsent({ doctorId }: { doctorId: string }) {
  const doctor = doctors.find((d) => d.id === doctorId)!;
  const consent = useConsent(doctorId);
  if (!consent) return null;
  const anyOn = consent.voiceNotes === "allowed" || FLAGS.some(([k]) => consent[k]);

  return (
    <li className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
      <div className="flex items-center gap-3">
        <Avatar name={doctor.name} size={40} />
        <p className="flex-1 font-heading text-base font-bold">{doctor.name}</p>
        {anyOn && (
          <button
            type="button"
            onClick={() =>
              setConsent(doctorId, {
                voiceNotes: "denied",
                moodTrends: false,
                chatSummary: false,
                pastRecaps: false,
                checkIns: false,
                interventionProgress: false,
                islamicPreference: false,
              } satisfies Partial<Consent>)
            }
            className="text-xs font-bold text-danger underline"
          >
            {ms.privacy.revokeAll}
          </button>
        )}
      </div>
      <div className="mt-3 space-y-2">
        <Switch
          label={`${doctor.name}: ${ms.privacy.voiceNotes}`}
          description={consent.voiceNotes === "allowed" ? ms.privacy.voiceAllowed : ms.privacy.voiceOff}
          checked={consent.voiceNotes === "allowed"}
          onChange={(v) => setConsent(doctorId, { voiceNotes: v ? "allowed" : "denied" })}
        />
        {FLAGS.map(([key, label]) => (
          <Switch
            key={key}
            label={`${doctor.name}: ${label}`}
            checked={consent[key]}
            onChange={(v) => setConsent(doctorId, { [key]: v })}
          />
        ))}
      </div>
    </li>
  );
}

export default function PrivacyPage() {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/profile" />
        <h1 className="mt-3 text-[28px] font-extrabold leading-tight text-forest">{ms.privacy.title}</h1>
        <p className="mt-1 text-sm text-muted">{ms.privacy.intro}</p>
      </header>

      <section aria-labelledby="share-title">
        <h2 id="share-title" className="font-heading text-lg font-bold">
          {ms.privacy.sharingTitle}
        </h2>
        <ul className="mt-3 space-y-3">
          {/* Doktor yang pernah berhubung dengan pengguna dalam mock */}
          {["faiz", "alfie"].map((id) => (
            <DoctorConsent key={id} doctorId={id} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="data-title" className="space-y-3">
        <h2 id="data-title" className="font-heading text-lg font-bold">
          {ms.privacy.yourData}
        </h2>
        <div className="flex items-center justify-between gap-3 rounded-xl bg-paper p-4 shadow-[0_2px_10px_rgba(23,56,47,0.06)]">
          <div>
            <p className="text-sm font-bold">{ms.privacy.exportTitle}</p>
            <p className="text-xs text-muted">{ms.privacy.exportDesc}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              exportAllData();
              setToast(ms.privacy.exported);
              setTimeout(() => setToast(null), 2800);
            }}
          >
            {ms.privacy.exportButton}
          </Button>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-danger/30 p-4">
          <div>
            <p className="text-sm font-bold">{ms.privacy.deleteTitle}</p>
            <p className="text-xs text-muted">{ms.privacy.deleteDesc}</p>
          </div>
          <Button variant="outline" size="sm" className="border-danger/60 text-danger" onClick={() => setConfirmDelete(true)}>
            {ms.privacy.deleteButton}
          </Button>
        </div>
      </section>

      {confirmDelete && (
        <Dialog
          title={ms.privacy.deleteDialogTitle}
          onClose={() => setConfirmDelete(false)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setConfirmDelete(false)}>
                {ms.privacy.cancel}
              </Button>
              <Button size="sm" className="bg-danger hover:bg-danger/90" onClick={wipeAllData}>
                {ms.privacy.deleteConfirm}
              </Button>
            </>
          }
        >
          {ms.privacy.deleteDialogBody}
        </Dialog>
      )}

      {toast && (
        <div role="status" className="fixed bottom-28 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </main>
  );
}
