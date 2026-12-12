"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { SendHorizontal } from "lucide-react";
import { PatientAvatar } from "@/components/portal/PatientAvatar";
import { PatientNotFound } from "@/components/portal/PatientBits";
import { BackButton } from "@/components/ui/BackButton";
import { formatTime } from "@/lib/date";
import { getPatient, markRead, sendDoctorMessage, usePortal } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

export default function PatientMessagesPage() {
  const { id } = useParams<{ id: string }>();
  const portal = usePortal();
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const count = portal?.chats[id]?.length ?? 0;

  useEffect(() => {
    markRead(id);
  }, [id, count]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [count]);

  if (!portal) return null;
  const p = getPatient(portal, id);
  if (!p) return <PatientNotFound />;
  const chat = [...(portal.chats[id] ?? [])].sort((a, b) => a.at - b.at);
  const first = p.name.split(" ")[0];

  function send(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    sendDoctorMessage(id, text);
    setDraft("");
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-paper px-4 py-3">
        <BackButton fallbackHref={`/doctor/patients/${id}`} />
        <PatientAvatar name={p.name} size={36} />
        <h1 className="font-heading text-base font-bold">{ms.dre.messages.title(p.name)}</h1>
      </header>

      <main className="flex flex-1 flex-col gap-2.5 px-4 pb-4 pt-4">
        {chat.length === 0 && <p className="py-6 text-center text-sm text-muted">{ms.dre.messages.empty}</p>}
        <ul className="flex flex-col gap-2.5" aria-live="polite">
          {chat.map((m) => {
            const mine = m.from === "doctor";
            return (
              <li key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <p
                  className={cn(
                    "max-w-[78%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm",
                    mine ? "rounded-br-md bg-sage-200/70" : "rounded-bl-md border border-line bg-white",
                  )}
                >
                  <span className="sr-only">{mine ? `${ms.dre.messages.you}: ` : `${first}: `}</span>
                  {m.text}
                  <span className="mt-1 block text-right text-[10px] text-muted">{formatTime(new Date(m.at))}</span>
                </p>
              </li>
            );
          })}
        </ul>
        <div ref={endRef} className="scroll-mb-40" />
      </main>

      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 bg-cream px-4 pb-1 pt-2">
        <form onSubmit={send} className="flex items-center gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={ms.dre.messages.placeholder(first)}
            aria-label={ms.dre.messages.placeholder(first)}
            className="h-10 min-w-0 flex-1 rounded-full border border-line bg-white px-4 text-sm"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label={ms.dre.messages.send}
            className={cn("grid size-10 shrink-0 place-items-center rounded-full text-white", draft.trim() ? "bg-forest" : "bg-sage-400/70")}
          >
            <SendHorizontal className="size-4" />
          </button>
        </form>
        <p className="mt-1.5 text-center text-[10px] text-muted">{ms.dre.messages.note}</p>
      </div>
    </div>
  );
}
