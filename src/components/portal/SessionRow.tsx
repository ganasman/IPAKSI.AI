import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { formatDateShort, formatTime } from "@/lib/date";
import type { Patient, PortalSession } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";

export function SessionRow({ session, patient }: { session: PortalSession; patient: Patient }) {
  const start = new Date(session.start);
  const done = session.status === "completed" || session.status === "confirmed";
  const notesLabel = session.notes?.sent ? ms.portal.sessions.notesSent : session.notes ? ms.portal.sessions.notesDraft : null;
  return (
    <li>
      <Link
        href={`/doctor/sessions/${session.id}`}
        className="flex items-center gap-3 rounded-2xl bg-paper p-3.5 shadow-[0_4px_16px_rgba(23,56,47,0.08)]"
      >
        <Avatar name={patient.name} size={40} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">{patient.name}</span>
          <span className="block text-[11px] text-muted">
            {formatDateShort(start)} · {formatTime(start)} · {ms.sessions.kind[session.kind]}
          </span>
          {done && notesLabel && <span className="mt-0.5 inline-block text-[10px] font-semibold text-brand">{notesLabel}</span>}
        </span>
        <ChevronRight className="size-5 shrink-0 text-forest" aria-hidden="true" />
      </Link>
    </li>
  );
}
