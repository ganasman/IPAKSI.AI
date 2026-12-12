"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CheckCheck, ChevronLeft, LifeBuoy, Paperclip, SendHorizontal } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { ButtonLink } from "@/components/ui/Button";
import { Rating } from "@/components/ui/Rating";
import { doctorReplies, sendToDoctor, useDoctorChat } from "@/lib/doctorChat";
import { formatTime, monthShort } from "@/lib/date";
import { getDoctor } from "@/lib/mock/doctors";
import { detectDanger } from "@/lib/mock/safety";
import { isActive, useSessions } from "@/lib/mock/sessions";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

export default function DoctorChatPage() {
  const { doctorId } = useParams<{ doctorId: string }>();
  const router = useRouter();
  const doctor = getDoctor(doctorId);
  const messages = useDoctorChat(doctorId);
  const sessions = useSessions();
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [danger, setDanger] = useState(false);
  const replyIndex = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);
  const count = messages?.length ?? 0;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView({ block: "end", behavior: reduce ? "auto" : "smooth" });
  }, [count, typing]);

  if (!doctor) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-sm text-muted">{ms.doctorChat.notFound}</p>
        <ButtonLink href="/sessions" variant="outline">
          {ms.detail.backToSessions}
        </ButtonLink>
      </main>
    );
  }
  if (!messages || !sessions) return null;

  const upcoming = sessions.find((s) => s.doctor.id === doctor.id && isActive(s) && s.end > new Date());
  const online = doctor.id === "faiz";

  function send(text: string) {
    const value = text.trim();
    if (!value || typing || !doctor) return;
    setDraft("");
    sendToDoctor(doctor.id, value);
    if (detectDanger(value)) setDanger(true);
    setTyping(true);
    const idx = replyIndex.current++;
    setTimeout(() => {
      doctorReplies(doctor.id, idx);
      setTyping(false);
    }, 1600);
  }

  function onChip(chip: string) {
    // "Jadualkan pertemuan baharu" terus ke tempahan
    if (chip === ms.doctorChat.chips[1]) {
      router.push(`/sessions/book/${doctor!.id}`);
      return;
    }
    send(chip);
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-paper px-3 py-3">
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? router.back() : router.push("/sessions"))}
          aria-label={ms.doctorChat.back}
          className="grid size-9 place-items-center rounded-full text-forest"
        >
          <ChevronLeft className="size-5" />
        </button>
        <Avatar name={doctor.name} size={40} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 font-heading text-base font-bold">
            {doctor.name}
            <span
              className={cn("size-2 rounded-full", online ? "bg-meter-green" : "bg-line")}
              role="img"
              aria-label={online ? ms.doctorChat.online : ms.doctorChat.offline}
            />
          </p>
          <p className="text-xs text-muted">{doctor.title}</p>
        </div>
        <Rating value={doctor.rating} />
      </header>

      <main className="flex flex-1 flex-col gap-3 px-4 pb-4 pt-3">
        {upcoming && (
          <Link
            href={`/sessions/${upcoming.id}`}
            className="flex items-center justify-between rounded-xl bg-sage-100 px-3.5 py-3"
          >
            <span>
              <span className="block text-sm font-bold text-forest">{ms.doctorChat.upcoming}</span>
              <span className="block text-[11px] text-forest/70">
                {formatTime(upcoming.start)} · {ms.sessions.kind[upcoming.kind]} · {upcoming.durationMin} min
              </span>
            </span>
            <span className="rounded-md bg-paper px-2.5 py-1.5 text-center leading-none">
              <span className="block text-[8px] font-semibold uppercase text-muted">{monthShort(upcoming.start)}</span>
              <span className="block font-heading text-base font-bold">{upcoming.start.getDate()}</span>
            </span>
          </Link>
        )}

        <p className="mx-auto rounded-full bg-sage-50 px-3 py-0.5 text-[10px] text-muted">{ms.doctorChat.today}</p>

        <ul className="flex flex-col gap-2.5" aria-live="polite">
          {messages.map((m) => {
            const mine = m.from === "me";
            return (
              <li key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <p
                  className={cn(
                    "max-w-[78%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm",
                    mine ? "rounded-br-md bg-sage-200/70" : "rounded-bl-md border border-line bg-white",
                  )}
                >
                  <span className="sr-only">{mine ? "Anda: " : `${doctor.name}: `}</span>
                  {m.text}
                  <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-muted">
                    {formatTime(new Date(m.at))}
                    {mine && (
                      <CheckCheck
                        className={cn("size-3.5", m.read ? "text-brand" : "text-muted")}
                        aria-label={m.read ? ms.doctorChat.read : ms.doctorChat.sent}
                      />
                    )}
                  </span>
                </p>
              </li>
            );
          })}
          {typing && (
            <li className="flex" role="status" aria-label={ms.doctorChat.typing(doctor.name)}>
              <span className="flex gap-1.5 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3.5">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="size-2 animate-bounce rounded-full bg-sage-300"
                    style={{ animationDelay: `${i * 140}ms` }}
                  />
                ))}
              </span>
            </li>
          )}
        </ul>

        {danger && (
          <div role="alert" className="flex items-start gap-3 rounded-xl bg-danger/10 p-3.5 text-[13px]">
            <LifeBuoy className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
            <div>
              <p className="text-forest">{ms.doctorChat.dangerBanner}</p>
              <Link href="/emergency" className="mt-1.5 inline-block font-bold text-danger underline">
                {ms.doctorChat.dangerCta}
              </Link>
            </div>
          </div>
        )}
        <div ref={endRef} className="scroll-mb-56" />
      </main>

      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 bg-cream px-4 pb-1 pt-2">
        <p className="text-[11px] text-muted">{ms.doctorChat.trySaying}</p>
        <ul className="mt-1.5 flex gap-2 overflow-x-auto pb-2">
          {ms.doctorChat.chips.map((chip) => (
            <li key={chip} className="shrink-0">
              <button
                type="button"
                onClick={() => onChip(chip)}
                className="rounded-full bg-sage-300 px-3.5 py-2 text-xs font-semibold text-white"
              >
                {chip}
              </button>
            </li>
          ))}
        </ul>
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            send(draft);
          }}
          className="flex items-center gap-2"
        >
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-white text-muted">
            <Paperclip className="size-4" />
          </span>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={ms.doctorChat.placeholder}
            aria-label={ms.doctorChat.placeholder}
            className="h-10 min-w-0 flex-1 rounded-full border border-line bg-white px-4 text-sm"
          />
          <button
            type="submit"
            disabled={!draft.trim() || typing}
            aria-label={ms.doctorChat.send}
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-full text-white",
              draft.trim() && !typing ? "bg-forest" : "bg-sage-400/70",
            )}
          >
            <SendHorizontal className="size-4" />
          </button>
        </form>
        <p className="mt-1.5 text-center text-[10px] text-muted">{ms.doctorChat.disclaimer}</p>
      </div>
    </div>
  );
}
