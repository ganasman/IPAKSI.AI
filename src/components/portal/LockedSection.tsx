"use client";

import type { ReactNode } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ms } from "@/lib/i18n/ms";

/** Bahagian data pesakit: hanya dipaparkan jika pesakit telah membenarkan. */
export function PatientSection({
  title,
  note,
  allowed,
  requested,
  onRequest,
  children,
}: {
  title: string;
  note?: string;
  allowed: boolean;
  requested: boolean;
  onRequest: () => void;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-heading text-base font-bold text-forest">{title}</h2>
        {allowed && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-bold text-forest">
            <ShieldCheck className="size-3" aria-hidden="true" />
            {ms.portal.detail.shared}
          </span>
        )}
      </div>
      {note && allowed && <p className="mt-0.5 text-[11px] text-muted">{note}</p>}
      {allowed ? (
        <div className="mt-3">{children}</div>
      ) : (
        <div className="mt-3 flex items-center gap-3 rounded-xl bg-sage-50 p-3">
          <Lock className="size-5 shrink-0 text-muted" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted">{requested ? ms.portal.detail.requested : ms.portal.detail.locked}</p>
          </div>
          {!requested && (
            <Button variant="outline" size="sm" onClick={onRequest}>
              {ms.portal.detail.requestAccess}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
