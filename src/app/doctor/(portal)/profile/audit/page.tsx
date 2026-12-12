"use client";

import { Eye, EyeOff, Send } from "lucide-react";
import { PatientAvatar } from "@/components/portal/PatientAvatar";
import { BackButton } from "@/components/ui/BackButton";
import { formatDateShort, formatTime } from "@/lib/date";
import { auditOf, getPatient, usePortal } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";

export default function ConsentAuditPage() {
  const portal = usePortal();
  if (!portal) return null;
  const events = [...auditOf(portal)].sort((a, b) => b.at - a.at);

  return (
    <main className="flex flex-col gap-4 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/doctor/profile" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.dre.audit.title}</h1>
        <p className="text-sm text-muted">{ms.dre.audit.subtitle}</p>
      </header>

      {events.length === 0 ? (
        <p className="text-sm text-muted">{ms.dre.audit.empty}</p>
      ) : (
        <ul className="space-y-2.5">
          {events.map((e) => {
            const p = getPatient(portal, e.patientId);
            if (!p) return null;
            const what = ms.drp.consent.items[e.key][0];
            const text =
              e.kind === "granted" ? ms.dre.audit.granted(what) : e.kind === "revoked" ? ms.dre.audit.revoked(what) : ms.dre.audit.requested(what);
            const Icon = e.kind === "granted" ? Eye : e.kind === "revoked" ? EyeOff : Send;
            const d = new Date(e.at);
            return (
              <li key={e.id} className="flex items-start gap-3 rounded-xl bg-paper p-3.5 shadow-[0_2px_10px_rgba(23,56,47,0.06)]">
                <PatientAvatar name={p.name} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">{p.name}</p>
                  <p className="flex items-center gap-1.5 text-xs text-forest">
                    <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                    {text}
                  </p>
                  <p className="text-[11px] text-muted">
                    {formatDateShort(d)}, {formatTime(d)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
