import Link from "next/link";
import { MessageSquareText } from "lucide-react";
import { Arcs } from "@/components/brand/Arcs";
import { ButtonLink } from "@/components/ui/Button";
import { formatTime, monthShort } from "@/lib/date";
import { ms } from "@/lib/i18n/ms";
import type { Session } from "@/lib/mock/sessions";

export function SessionCard({ session }: { session: Session }) {
  const { doctor, start, durationMin, kind } = session;
  return (
    <article className="relative flex gap-4 overflow-hidden rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
      <Arcs className="absolute -right-2 -top-2 size-28 text-sage-200/70" />
      <div className="flex w-12 shrink-0 flex-col items-center text-center">
        <div className="w-full rounded-md bg-sage-100 py-1.5 leading-none">
          <p className="text-[9px] font-semibold uppercase text-muted">{monthShort(start)}</p>
          <p className="mt-0.5 font-heading text-lg font-bold">{start.getDate()}</p>
        </div>
        <span className="my-1.5 h-4 w-px bg-ink/40" />
        <p className="text-[11px] font-semibold leading-tight">{formatTime(start)}</p>
      </div>

      <div className="relative min-w-0 flex-1">
        <p className="text-[10px] font-medium text-muted">
          {ms.today.sessionKind[kind]} · {durationMin} min
          {session.status === "pending" && (
            <span className="ml-1.5 rounded-full bg-meter-yellow/30 px-1.5 py-0.5 text-forest">
              {ms.sessions.status.pending}
            </span>
          )}
        </p>
        <h3 className="mt-0.5 font-heading text-lg font-bold leading-tight">
          {ms.today.sessionWith(doctor.name)}
        </h3>
        <p className="text-xs text-muted">{doctor.title}</p>
        <div className="mt-3 flex items-center gap-2">
          <ButtonLink href={`/sessions/${session.id}`} size="sm">
            {ms.today.viewSession}
          </ButtonLink>
          <Link
            href={`/chat/${doctor.id}`}
            aria-label={ms.today.messageDoctor(doctor.name)}
            className="grid size-9 place-items-center rounded-lg bg-sage-200/70 text-forest"
          >
            <MessageSquareText className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
