"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HeartHandshake, MessageSquareText, Phone, ShieldCheck } from "lucide-react";
import { ms } from "@/lib/i18n/ms";
import { safetyStore, telHref } from "@/lib/safetyPlan";

const COUNTDOWN_SECONDS = 5;
const HOLD_MS = 3000;

/**
 * Layar darurat: hitungan mundur lalu cuba membuka dialer 999.
 * Pelayar tidak boleh mendail sepenuhnya sendiri (iOS malah minta pengesahan),
 * jadi butang "Hubungi 999" sentiasa ada. Pembatalan mesti ditahan 3 saat
 * supaya tidak ditolak tanpa sengaja.
 */
export default function EmergencyPage() {
  const router = useRouter();
  const [seconds, setSeconds] = useState(COUNTDOWN_SECONDS);
  const [holding, setHolding] = useState(false);
  const plan = safetyStore.useValue();
  const dialed = useRef(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (seconds <= 0) {
      if (!dialed.current) {
        dialed.current = true;
        window.location.href = "tel:999";
      }
      return;
    }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const startHold = useCallback(() => {
    setHolding(true);
    clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => router.replace("/IPAKSI.AI"), HOLD_MS);
  }, [router]);

  const stopHold = useCallback(() => {
    setHolding(false);
    clearTimeout(holdTimer.current);
  }, []);

  useEffect(() => () => clearTimeout(holdTimer.current), []);

  const dialing = seconds <= 0;

  return (
    <main className="flex flex-1 flex-col bg-[#fbeeed] px-6 pb-8 pt-12">
      <div className="flex flex-col items-center text-center">
        <span className="grid size-16 place-items-center rounded-full bg-danger/15 text-danger">
          <HeartHandshake className="size-8" />
        </span>
        <h1 className="mt-5 text-[28px] font-extrabold leading-tight text-ink">{ms.emergency.title}</h1>
        <p className="mt-2 max-w-[18rem] text-sm text-ink/80">{ms.emergency.body}</p>
        <p role="status" aria-live="polite" className="mt-5 text-sm font-semibold text-danger">
          {dialing ? ms.emergency.dialing : ms.emergency.countdown(seconds)}
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <a
          href="tel:999"
          className="flex h-20 items-center justify-center gap-3 rounded-2xl bg-danger text-2xl font-extrabold text-white shadow-lg"
        >
          <Phone className="size-7" />
          {ms.emergency.call999}
        </a>
        <a
          href="tel:15999"
          className="flex items-center gap-3 rounded-2xl border border-ink/15 bg-white px-4 py-3.5"
        >
          <span className="grid size-10 place-items-center rounded-full bg-sage-100 text-brand">
            <Phone className="size-4" />
          </span>
          <span>
            <span className="block text-sm font-bold">{ms.emergency.talianKasih}</span>
            <span className="block text-xs text-muted">{ms.emergency.talianKasihNote}</span>
          </span>
        </a>
        {plan?.contacts.map((c) => (
          <a
            key={c.id}
            href={telHref(c.phone)}
            className="flex items-center gap-3 rounded-2xl border border-ink/15 bg-white px-4 py-3.5"
          >
            <span className="grid size-10 place-items-center rounded-full bg-sage-100 text-brand">
              <Phone className="size-4" />
            </span>
            <span>
              <span className="block text-sm font-bold">{ms.safety.callContact(c.name)}</span>
              <span className="block text-xs text-muted">{c.phone}</span>
            </span>
          </a>
        ))}
        <Link
          href="/chat/faiz"
          className="flex items-center gap-3 rounded-2xl border border-ink/15 bg-white px-4 py-3.5"
        >
          <span className="grid size-10 place-items-center rounded-full bg-sage-100 text-brand">
            <MessageSquareText className="size-4" />
          </span>
          <span className="text-sm font-bold">{ms.emergency.contactTherapist}</span>
        </Link>
      </div>

      <div className="mt-auto pt-8">
        <button
          type="button"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onKeyDown={(e) => {
            if ((e.key === " " || e.key === "Enter") && !e.repeat) startHold();
          }}
          onKeyUp={(e) => (e.key === " " || e.key === "Enter") && stopHold()}
          onBlur={stopHold}
          onContextMenu={(e) => e.preventDefault()}
          className="relative flex h-12 w-full select-none items-center justify-center gap-2 overflow-hidden rounded-xl border border-ink/20 bg-white text-sm font-semibold text-ink touch-none"
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 bg-sage-200"
            style={{
              width: holding ? "100%" : "0%",
              transition: holding ? `width ${HOLD_MS}ms linear` : "width 150ms ease-out",
            }}
          />
          <ShieldCheck className="relative size-4" />
          <span className="relative">{holding ? ms.emergency.safeHolding : ms.emergency.safe}</span>
        </button>
        <p className="mt-3 text-center text-[11px] text-muted">{ms.emergency.footer}</p>
      </div>
    </main>
  );
}
