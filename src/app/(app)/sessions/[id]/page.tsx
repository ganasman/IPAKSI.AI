"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CalendarClock, CircleAlert, Clock, Info, MessageSquareText, Video, X } from "lucide-react";
import { Arcs } from "@/components/brand/Arcs";
import { SessionFocusCard } from "@/components/sessions/SessionFocusCard";
import { ProfileMenu } from "@/components/layout/ProfileMenu";
import { Avatar } from "@/components/ui/Avatar";
import { BackButton } from "@/components/ui/BackButton";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Rating } from "@/components/ui/Rating";
import { formatDateLong, formatDateShort, formatDistance, formatTime } from "@/lib/date";
import { cancelSession, startSessionSoon, useSessions } from "@/lib/mock/sessions";
import { useNow } from "@/lib/useNow";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const JOIN_EARLY_MS = 10 * 60_000;

export default function SessionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const sessions = useSessions();
  const now = useNow(15_000);
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (!sessions) return null;
  const session = sessions.find((s) => s.id === id);
  if (!session) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-sm text-muted">{ms.detail.notFound}</p>
        <ButtonLink href="/sessions" variant="outline">
          {ms.detail.backToSessions}
        </ButtonLink>
      </main>
    );
  }

  const { doctor, status, kind, start, end } = session;
  const untilStart = start.getTime() - now.getTime();
  const live = now >= start && now <= end;
  const canJoin =
    status === "confirmed" && kind !== "inPerson" && untilStart <= JOIN_EARLY_MS && now <= end;
  const upcoming = status === "confirmed" || status === "pending";

  const banner = (() => {
    switch (status) {
      case "pending":
        return { tone: "wait", title: ms.detail.pendingTitle, body: ms.detail.pendingBody };
      case "declined":
        return { tone: "bad", title: ms.detail.declinedTitle, body: ms.detail.declinedBody };
      case "cancelled":
        return { tone: "bad", title: ms.detail.cancelledTitle, body: ms.detail.cancelledBody };
      case "confirmed": {
        const title = live
          ? ms.detail.inProgress
          : canJoin
            ? ms.detail.startsNow
            : ms.detail.startsIn(formatDistance(untilStart));
        return { tone: "info", title, body: kind === "inPerson" ? ms.detail.inPersonBody : ms.detail.reminder };
      }
      default:
        return null;
    }
  })();

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header className="flex items-start justify-between">
        <div>
          <BackButton fallbackHref="/sessions" />
          <h1 className="mt-3 text-[28px] font-extrabold text-forest">
            {upcoming ? ms.detail.title : ms.detail.pastTitle}
          </h1>
          <p className="text-xs font-semibold uppercase text-muted">
            {formatDateLong(start)} - {formatTime(start)}
          </p>
        </div>
        <ProfileMenu />
      </header>

      <section className="relative overflow-hidden rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
        <Arcs className="absolute -right-2 -top-2 size-28 text-sage-200/70" />
        <div className="relative flex items-center gap-3">
          <Avatar name={doctor.name} size={48} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-heading text-lg font-bold">
              {doctor.name}
              <Rating value={doctor.rating} />
            </p>
            <p className="text-xs text-muted">{doctor.title}</p>
          </div>
          <Link
            href={`/chat/${doctor.id}`}
            aria-label={ms.sessions.messageDoctor(doctor.name)}
            className="grid size-9 place-items-center rounded-lg bg-sage-200/70 text-forest"
          >
            <MessageSquareText className="size-4" />
          </Link>
        </div>
        <ul className="relative mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-forest">
          <li className="rounded-full bg-sage-100 px-3 py-1">{ms.sessions.kind[kind]}</li>
          <li className="rounded-full bg-sage-100 px-3 py-1">{ms.detail.mins(session.durationMin)}</li>
          <li className="rounded-full bg-sage-100 px-3 py-1">{formatDateShort(start)}</li>
          {status !== "confirmed" && (
            <li className="rounded-full bg-meter-yellow/30 px-3 py-1">{ms.sessions.status[status]}</li>
          )}
        </ul>

        {upcoming && (
          <div className="relative mt-3 flex gap-2">
            <Link
              href={`/sessions/${session.id}/reschedule`}
              className="flex w-16 flex-col items-center gap-0.5 rounded-lg border border-line bg-white py-2 text-[10px] font-medium"
            >
              <CalendarClock className="size-5" aria-hidden="true" />
              {ms.detail.reschedule}
            </Link>
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              className="flex w-16 flex-col items-center gap-0.5 rounded-lg border border-line bg-white py-2 text-[10px] font-medium"
            >
              <X className="size-5" aria-hidden="true" />
              {ms.detail.cancel}
            </button>
            {kind !== "inPerson" &&
              (canJoin ? (
                <ButtonLink href={`/sessions/${session.id}/share`} size="lg" className="flex-1 rounded-xl">
                  <Video className="size-4" aria-hidden="true" />
                  {ms.detail.join}
                </ButtonLink>
              ) : (
                <Button size="lg" disabled className="flex-1 rounded-xl bg-line text-muted disabled:opacity-100">
                  <Video className="size-4" aria-hidden="true" />
                  {status === "pending" ? ms.detail.joinWaiting : ms.detail.join}
                </Button>
              ))}
          </div>
        )}
        {status === "declined" && (
          <ButtonLink href={`/sessions/book/${doctor.id}`} size="lg" className="relative mt-3 w-full rounded-xl">
            {ms.detail.request}
          </ButtonLink>
        )}
        {status === "completed" && (
          <ButtonLink href={`/sessions/${session.id}/recap`} size="lg" className="relative mt-3 w-full rounded-xl">
            {ms.detail.viewRecap}
          </ButtonLink>
        )}
      </section>

      {banner && (
        <div
          role="status"
          className={cn(
            "flex gap-3 rounded-xl p-3.5 text-[13px]",
            banner.tone === "bad" ? "bg-danger/10" : banner.tone === "wait" ? "bg-meter-yellow/20" : "bg-sage-100",
          )}
        >
          {banner.tone === "bad" ? (
            <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
          ) : banner.tone === "wait" ? (
            <Clock className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
          ) : (
            <Info className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
          )}
          <div>
            <p className="font-bold text-forest">{banner.title}</p>
            <p className="mt-0.5 text-forest/80">{banner.body}</p>
          </div>
        </div>
      )}

      {upcoming && <SessionFocusCard />}

      {process.env.NODE_ENV !== "production" && status === "confirmed" && !canJoin && (
        <Button variant="outline" size="sm" className="self-center" onClick={() => startSessionSoon(session.id)}>
          {ms.detail.demoStart}
        </Button>
      )}

      {confirmCancel && (
        <Dialog
          title={ms.detail.cancelTitle}
          onClose={() => setConfirmCancel(false)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setConfirmCancel(false)}>
                {ms.detail.cancelKeep}
              </Button>
              <Button
                size="sm"
                className="bg-danger hover:bg-danger/90"
                onClick={() => {
                  cancelSession(session.id);
                  setConfirmCancel(false);
                  router.replace("/sessions");
                }}
              >
                {ms.detail.cancelConfirm}
              </Button>
            </>
          }
        >
          {ms.detail.cancelBody}
        </Dialog>
      )}
    </main>
  );
}
