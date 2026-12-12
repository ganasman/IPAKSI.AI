"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Fingerprint, ScanFace } from "lucide-react";
import { PinDots, PinPad } from "@/components/portal/PinPad";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { deviceStore, verifyPin } from "@/lib/doctor-device";
import { authStore } from "@/lib/session";
import { ms } from "@/lib/i18n/ms";

const MAX_ATTEMPTS = 5;

export default function DoctorPinPage() {
  const router = useRouter();
  const device = deviceStore.useValue();
  const [digits, setDigits] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [bio, setBio] = useState<"face" | "fingerprint" | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    if (device === null || (device && !device.pin && !device.face && !device.fingerprint)) {
      router.replace("/login/doctor");
    }
  }, [device, router]);

  const locked = attempts >= MAX_ATTEMPTS;

  const signIn = useCallback(() => {
    if (!device) return;
    authStore.set({ role: "doctor", name: device.username, identifier: device.username });
    router.replace("/doctor");
  }, [device, router]);

  const check = useCallback(
    async (pin: string) => {
      if (!device?.pin || busy.current) return;
      busy.current = true;
      const ok = await verifyPin(pin, device.pin);
      busy.current = false;
      if (ok) return signIn();
      const next = attempts + 1;
      setAttempts(next);
      setDigits("");
      setShake(true);
      setTimeout(() => setShake(false), 350);
      setMessage(next >= MAX_ATTEMPTS ? ms.dr.auth.pinLocked : ms.dr.auth.pinWrong(MAX_ATTEMPTS - next));
    },
    [device, attempts, signIn],
  );

  const addDigit = useCallback(
    (d: string) => {
      if (locked || busy.current) return;
      setMessage(null);
      setDigits((cur) => {
        if (cur.length >= 6) return cur;
        const next = cur + d;
        if (next.length === 6) void check(next);
        return next;
      });
    },
    [locked, check],
  );
  const removeDigit = useCallback(() => setDigits((c) => c.slice(0, -1)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (bio) return;
      if (/^\d$/.test(e.key)) addDigit(e.key);
      else if (e.key === "Backspace") removeDigit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [addDigit, removeDigit, bio]);

  if (!device) return <LoadingScreen />;

  const bioKinds = [
    device.face && { kind: "face" as const, label: ms.dr.auth.face, Icon: ScanFace },
    device.fingerprint && { kind: "fingerprint" as const, label: ms.dr.auth.fingerprint, Icon: Fingerprint },
  ].filter(Boolean) as { kind: "face" | "fingerprint"; label: string; Icon: typeof ScanFace }[];

  return (
    <main className="flex flex-1 flex-col px-6 pb-8 pt-12">
      <h1 className="text-[28px] font-extrabold text-forest">{ms.dr.auth.pinWelcome}</h1>
      <p className="mt-1 text-sm text-forest/80">{ms.dr.auth.pinEnter}</p>

      <div className="mt-8">
        <PinDots length={digits.length} shake={shake} />
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-center text-sm font-medium text-danger">
        {message}
      </p>

      <div className="mt-4">
        <PinPad onDigit={addDigit} onDelete={removeDigit} disabled={locked || !device.pin} />
      </div>

      <div className="mt-5 space-y-3">
        {bioKinds.map(({ kind, label, Icon }) => (
          <Button key={kind} variant="soft" className="w-full" onClick={() => setBio(kind)}>
            <Icon className="size-4" aria-hidden="true" />
            {ms.dr.auth.useBiometric(label)}
          </Button>
        ))}
        <Button variant="outline" size="lg" className="w-full" onClick={() => router.replace("/login/doctor")}>
          {ms.dr.auth.usePassword}
        </Button>
      </div>

      {bio && (
        <Dialog
          title={ms.dr.auth.deviceTitle(bio === "face" ? ms.dr.auth.face : ms.dr.auth.fingerprint)}
          onClose={() => setBio(null)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setBio(null)}>
                {ms.dr.auth.cancel}
              </Button>
              <Button size="sm" onClick={signIn}>
                {ms.dr.auth.simulate}
              </Button>
            </>
          }
        >
          <p>{ms.dr.auth.deviceBody}</p>
          <p className="mt-2 text-xs">{ms.dr.auth.deviceDemo}</p>
        </Dialog>
      )}
    </main>
  );
}
