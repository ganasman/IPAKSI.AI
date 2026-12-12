"use client";

import { useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ChipRadio } from "@/components/ui/ChipRadio";
import { formatDateShort, formatTime } from "@/lib/date";
import { acceptRequest, declineRequest, type Patient, type PortalSession } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";

/** Permintaan tempahan menunggu: terima atau tolak (dengan sebab). */
export function RequestRow({ session, patient }: { session: PortalSession; patient: Patient }) {
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState<string>(ms.portal.sessions.reasons[0]);
  const start = new Date(session.start);

  return (
    <li className="rounded-2xl bg-paper p-3.5 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
      <Link href={`/doctor/patients/${patient.id}`} className="flex items-center gap-3">
        <Avatar name={patient.name} size={40} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">{patient.name}</span>
          <span className="block text-[11px] text-muted">
            {formatDateShort(start)} · {formatTime(start)} · {ms.sessions.kind[session.kind]}
          </span>
        </span>
      </Link>
      <div className="mt-3 flex gap-2">
        <Button size="sm" className="flex-1" onClick={() => acceptRequest(session.id)}>
          {ms.portal.sessions.accept}
        </Button>
        <Button size="sm" variant="outline" className="flex-1" onClick={() => setDeclining(true)}>
          {ms.portal.sessions.decline}
        </Button>
      </div>

      {declining && (
        <Dialog
          title={ms.portal.sessions.declineTitle}
          onClose={() => setDeclining(false)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setDeclining(false)}>
                {ms.portal.sessions.cancel}
              </Button>
              <Button
                size="sm"
                className="bg-danger hover:bg-danger/90"
                onClick={() => {
                  declineRequest(session.id, reason);
                  setDeclining(false);
                }}
              >
                {ms.portal.sessions.declineConfirm}
              </Button>
            </>
          }
        >
          <p>{ms.portal.sessions.declineBody}</p>
          <fieldset className="mt-3">
            <legend className="sr-only">{ms.portal.sessions.reasonLabel}</legend>
            <div className="space-y-2">
              {ms.portal.sessions.reasons.map((r) => (
                <ChipRadio
                  key={r}
                  name={`reason-${session.id}`}
                  value={r}
                  checked={reason === r}
                  onChange={setReason}
                  className="w-full justify-start rounded-xl px-4 py-2.5 text-left text-sm font-semibold"
                >
                  {r}
                </ChipRadio>
              ))}
            </div>
          </fieldset>
        </Dialog>
      )}
    </li>
  );
}
