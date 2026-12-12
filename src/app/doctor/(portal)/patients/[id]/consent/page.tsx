"use client";

import { useParams } from "next/navigation";
import { Lock, ShieldCheck } from "lucide-react";
import { PatientNotFound } from "@/components/portal/PatientBits";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { getPatient, requestAccess, usePortal, type ConsentKey } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const KEYS: ConsentKey[] = ["checkIns", "chatSummary", "interventionProgress", "islamicPreference", "voiceNotes", "moodTrends", "pastRecaps"];

export default function PatientConsentPage() {
  const { id } = useParams<{ id: string }>();
  const portal = usePortal();
  if (!portal) return null;
  const p = getPatient(portal, id);
  if (!p) return <PatientNotFound />;
  const first = p.name.split(" ")[0];

  return (
    <main className="flex flex-col gap-4 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref={`/doctor/patients/${p.id}`} />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.drp.consent.title}</h1>
        <p className="text-xs text-muted">{ms.drp.consent.subtitle(p.name)}</p>
      </header>

      <div className="flex gap-3 rounded-xl bg-sage-100 p-3.5 text-[13px]">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden="true" />
        <div>
          <p className="font-bold text-forest">{ms.drp.consent.controlled}</p>
          <p className="mt-0.5 text-forest/80">{ms.drp.consent.controlledBody(first)}</p>
        </div>
      </div>

      <ul className="space-y-2.5">
        {KEYS.map((k) => {
          const on = p.consent[k];
          const requested = p.requested.includes(k);
          const [label, desc] = ms.drp.consent.items[k];
          return (
            <li key={k} className="flex items-center gap-3 rounded-xl bg-paper px-4 py-3.5 shadow-[0_2px_10px_rgba(23,56,47,0.06)]">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{label}</p>
                <p className="text-xs text-muted">{desc}</p>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold",
                  on ? "bg-forest text-white" : "bg-sage-100 text-forest",
                )}
              >
                {on ? ms.drp.consent.on : ms.drp.consent.off}
              </span>
              {!on && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={requested}
                  onClick={() => requestAccess(p.id, k)}
                  aria-label={`${ms.drp.consent.request}: ${label}`}
                >
                  {requested ? ms.drp.consent.requested : ms.drp.consent.request}
                </Button>
              )}
            </li>
          );
        })}
        <li className="flex items-center gap-3 rounded-xl bg-paper px-4 py-3.5 opacity-90 shadow-[0_2px_10px_rgba(23,56,47,0.06)]">
          <Lock className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">{ms.drp.consent.fullChat}</p>
            <p className="text-xs text-muted">{ms.drp.consent.fullChatNote}</p>
          </div>
          <span className="shrink-0 rounded-full bg-sage-100 px-2.5 py-1 text-[10px] font-bold text-forest">{ms.drp.consent.off}</span>
        </li>
      </ul>

      <p className="flex gap-2 rounded-xl bg-meter-yellow/20 p-3.5 text-xs text-[#6b4a0d]">
        <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        {ms.drp.consent.footer}
      </p>
    </main>
  );
}
