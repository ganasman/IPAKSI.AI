"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { DoctorGate } from "@/components/portal/DoctorGate";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { createPinRecord, isValidPin, isWeakPin, patchDevice } from "@/lib/doctor-device";
import { ms } from "@/lib/i18n/ms";

function CreatePin() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const digitsOnly = (v: string) => v.replace(/\D/g, "").slice(0, 6);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValidPin(pin)) return setError(ms.dr.auth.pinInvalid);
    if (isWeakPin(pin)) return setError(ms.dr.auth.pinWeak);
    if (pin !== confirm) return setError(ms.dr.auth.pinMismatch);
    setBusy(true);
    patchDevice({ pin: await createPinRecord(pin) });
    router.back();
  }

  return (
    <main className="flex flex-1 flex-col px-6 pb-8 pt-6">
      <BackButton fallbackHref="/login/doctor/setup" />
      <form onSubmit={onSubmit} noValidate className="mt-4 flex flex-col">
        <h1 className="text-[28px] font-extrabold text-forest">{ms.dr.auth.pinCreateTitle}</h1>
        <p className="mt-2 text-sm text-forest/80">{ms.dr.auth.pinCreateBody}</p>
        <div className="mt-5 space-y-4">
          <TextField
            label={ms.dr.auth.newPin}
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            placeholder={ms.dr.auth.newPinPlaceholder}
            value={pin}
            onChange={(v) => setPin(digitsOnly(v))}
          />
          <TextField
            label={ms.dr.auth.confirmPin}
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            placeholder={ms.dr.auth.confirmPinPlaceholder}
            value={confirm}
            onChange={(v) => setConfirm(digitsOnly(v))}
          />
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-danger">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="mt-5 w-full" disabled={busy}>
          {ms.dr.auth.enablePin}
        </Button>
        <p className="mt-4 text-xs text-muted">{ms.dr.auth.pinNote}</p>
      </form>
    </main>
  );
}

export default function CreatePinPage() {
  return (
    <DoctorGate>
      <CreatePin />
    </DoctorGate>
  );
}
