"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Fingerprint, Lock, ScanFace, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { deviceStore, patchDevice, rememberDoctor } from "@/lib/doctor-device";
import { authStore } from "@/lib/session";
import { ms } from "@/lib/i18n/ms";

type Bio = "face" | "fingerprint";

/**
 * Pilihan log masuk pantas. Face ID/cap jari ialah SIMULASI (tiada data biometrik dibaca).
 * Sokongan sebenar menggunakan WebAuthn/pelayan pada tahap BE.
 */
export function QuickSignInList() {
  const device = deviceStore.useValue();
  const auth = authStore.useValue();
  const [pending, setPending] = useState<Bio | null>(null);

  // Sesi doktor lama tanpa rekod peranti: cipta rekod supaya pilihan boleh disediakan
  useEffect(() => {
    if (device === null && auth && auth.role === "doctor") rememberDoctor(auth.name);
  }, [device, auth]);
  if (!device) return null;

  const label = (b: Bio) => (b === "face" ? ms.dr.auth.face : ms.dr.auth.fingerprint);
  const rows: { key: Bio | "pin"; Icon: LucideIcon; name: string; on: boolean }[] = [
    { key: "face", Icon: ScanFace, name: ms.dr.auth.face, on: device.face },
    { key: "fingerprint", Icon: Fingerprint, name: ms.dr.auth.fingerprint, on: device.fingerprint },
    { key: "pin", Icon: Lock, name: ms.dr.auth.pin, on: !!device.pin },
  ];

  function toggle(key: Bio | "pin", on: boolean) {
    if (key === "pin") {
      if (on) patchDevice({ pin: null });
      return;
    }
    if (on) patchDevice({ [key]: false });
    else setPending(key);
  }

  return (
    <>
      <ul className="space-y-3">
        {rows.map(({ key, Icon, name, on }) => (
          <li key={key} className="flex items-center gap-3 rounded-xl bg-paper p-4 shadow-[0_2px_10px_rgba(23,56,47,0.06)]">
            <Icon className="size-6 shrink-0 text-forest" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">{name}</p>
              <p className="text-xs text-muted">{on ? ms.dr.auth.enabled : ms.dr.auth.setUp}</p>
            </div>
            {on ? (
              <button
                type="button"
                onClick={() => toggle(key, true)}
                aria-label={ms.dr.auth.turnOffLabel(name)}
                className="text-xs font-bold text-danger underline"
              >
                {ms.dr.auth.turnOff}
              </button>
            ) : key === "pin" ? (
              <Link href="/login/doctor/setup/pin" aria-label={`${ms.dr.auth.setUp}: ${name}`}>
                <ChevronRight className="size-5" aria-hidden="true" />
              </Link>
            ) : (
              <button type="button" onClick={() => toggle(key, false)} aria-label={`${ms.dr.auth.setUp}: ${name}`}>
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
      </ul>

      {pending && (
        <Dialog
          title={ms.dr.auth.deviceTitle(label(pending))}
          onClose={() => setPending(null)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setPending(null)}>
                {ms.dr.auth.cancel}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  patchDevice({ [pending]: true });
                  setPending(null);
                }}
              >
                {ms.dr.auth.simulate}
              </Button>
            </>
          }
        >
          <p>{ms.dr.auth.deviceBody}</p>
          <p className="mt-2 text-xs">{ms.dr.auth.deviceDemo}</p>
        </Dialog>
      )}
    </>
  );
}
