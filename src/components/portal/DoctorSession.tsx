"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera, ChevronDown, ChevronLeft, Mic, MicOff, PhoneOff, Plus, RefreshCw, Sparkles, User, Video, VideoOff, Volume2, VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { PatientAvatar } from "@/components/portal/PatientAvatar";
import { addQuickNote, beginSession, completeSession, toggleAgenda, type Patient, type PortalSession } from "@/lib/portal";
import { useNow } from "@/lib/useNow";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const mmss = (t: number) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;

/** Agenda = topik yang diluluskan pesakit (hanya jika pesakit berkongsi ringkasan). */
export function agendaFor(patient: Patient): string[] {
  if (!patient.consent.chatSummary) return [];
  return [...patient.themes.slice(0, 1), ...ms.drp.summary.prompts.slice(1)];
}

function Waveform() {
  return (
    <div aria-hidden="true" className="flex h-10 items-center justify-center gap-1 rounded-lg bg-sage-100 px-3">
      {Array.from({ length: 28 }, (_, i) => (
        <span
          key={i}
          className="h-full w-[3px] origin-center rounded-full bg-forest motion-reduce:scale-y-[0.6] motion-reduce:animate-none"
          style={{ animation: `wave 1.1s ease-in-out ${(i % 7) * 0.12}s infinite` }}
        />
      ))}
    </div>
  );
}

function Ctl({
  label, text, on = true, onClick, danger, children,
}: {
  label: string; text: string; on?: boolean; onClick: () => void; danger?: boolean; children: React.ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} aria-label={label} aria-pressed={danger ? undefined : on} className="flex flex-col items-center gap-1">
      <span
        className={cn(
          "grid size-12 place-items-center rounded-full",
          danger ? "bg-[#a8452f] text-white" : on ? "bg-sage-100 text-forest" : "bg-forest text-white",
        )}
      >
        {children}
      </span>
      <span className="text-[10px] font-semibold text-forest">{text}</span>
    </button>
  );
}

/** Sesi berjalan (suara/video). Audio dan video sebenar disambungkan pada tahap BE. */
export function DoctorSession({ session, patient }: { session: PortalSession; patient: Patient }) {
  const router = useRouter();
  const now = useNow(1000);
  const [video, setVideo] = useState(session.kind === "video");
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [camera, setCamera] = useState(true);
  const [front, setFront] = useState(true);
  const [agendaIdx, setAgendaIdx] = useState(0);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [noteTime, setNoteTime] = useState<string | null>(null);

  useEffect(() => {
    beginSession(session.id);
  }, [session.id]);

  const first = patient.name.split(" ")[0];
  const elapsed = session.startedAt ? Math.max(0, Math.floor((now.getTime() - session.startedAt) / 1000)) : 0;
  const rec = !!patient.recordingConsent;
  const agenda = agendaFor(patient);
  const done = session.agendaDone ?? [];
  const notes = session.quickNotes ?? [];

  function endSession() {
    completeSession(session.id);
    router.replace(`/doctor/session/${session.id}/review`);
  }
  function addNote() {
    addQuickNote(session.id, elapsed);
    setNoteTime(mmss(elapsed));
  }

  const endDialog = confirmEnd && (
    <Dialog
      title={ms.dre.live.endTitle}
      onClose={() => setConfirmEnd(false)}
      actions={
        <>
          <Button variant="outline" size="sm" onClick={() => setConfirmEnd(false)}>
            {ms.dre.live.keepGoing}
          </Button>
          <Button size="sm" className="bg-[#a8452f] hover:bg-[#8f3a27]" onClick={endSession}>
            {ms.dre.live.endConfirm}
          </Button>
        </>
      }
    >
      {ms.dre.live.endBody}
    </Dialog>
  );

  const noteDialog = noteTime && (
    <Dialog
      title={ms.dre.live.noteAddedTitle}
      onClose={() => setNoteTime(null)}
      actions={
        <Button size="sm" onClick={() => setNoteTime(null)}>
          {ms.dre.live.continueSession}
        </Button>
      }
    >
      {ms.dre.live.noteAddedBody(noteTime)}
    </Dialog>
  );

  if (video) {
    return (
      <main className="relative flex min-h-dvh flex-1 flex-col bg-gradient-to-b from-sage-50 to-sage-100 px-5 pb-6 pt-5">
        <header className="flex items-start justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label={ms.dre.live.minimise}
            className="grid size-9 place-items-center rounded-full bg-white text-forest"
          >
            <ChevronDown className="size-5" />
          </button>
          <div className="text-center">
            <h1 className="font-heading text-base font-bold text-forest">{patient.name}</h1>
            <p className="text-xs text-muted" role="timer" aria-label={ms.dre.live.timer}>
              {mmss(elapsed)} · {ms.dre.live.videoSession}
            </p>
          </div>
          {rec ? (
            <span className="rounded-full bg-danger/15 px-2.5 py-1 text-[10px] font-bold text-[#8f2f22]">● {ms.dre.live.rec}</span>
          ) : (
            <span className="w-12" />
          )}
        </header>

        <div className="absolute right-5 top-20 grid h-32 w-24 place-items-center rounded-2xl border-2 border-white bg-forest text-white">
          <div className="text-center">
            {camera ? <User className="mx-auto size-8" aria-hidden="true" /> : <VideoOff className="mx-auto size-8" aria-hidden="true" />}
            <p className="mt-1 text-[10px] font-semibold">{ms.dre.live.you}</p>
          </div>
        </div>

        <div className="grid flex-1 place-items-center">
          <div className="text-center text-muted">
            <User className="mx-auto size-28 stroke-[1]" aria-hidden="true" />
            <p className="mt-2 text-xs">{ms.dre.live.patientVideo(first)}</p>
          </div>
        </div>

        {agenda.length > 0 && (
          <button
            type="button"
            onClick={() => setAgendaIdx((agendaIdx + 1) % agenda.length)}
            className="mx-auto mb-3 flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-forest shadow-sm"
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            {ms.dre.live.agendaPill(agendaIdx + 1, agenda.length, agenda[agendaIdx])}
          </button>
        )}

        <div className="mx-auto flex items-center gap-3 rounded-3xl bg-white px-4 py-3 shadow-md">
          <Ctl label={muted ? ms.dre.live.unmute : ms.dre.live.mute} text={ms.dre.live.mute} on={!muted} onClick={() => setMuted(!muted)}>
            {muted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
          </Ctl>
          <Ctl label={ms.dre.live.speaker} text={ms.dre.live.speaker.split(" ")[0]} on={speaker} onClick={() => setSpeaker(!speaker)}>
            {speaker ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
          </Ctl>
          <Ctl label={ms.dre.live.camera} text={ms.dre.live.camera} on={camera} onClick={() => setCamera(!camera)}>
            {camera ? <Camera className="size-5" /> : <VideoOff className="size-5" />}
          </Ctl>
          <Ctl label={`${ms.dre.live.flip} ${front ? "↺" : "↻"}`} text={ms.dre.live.flip} onClick={() => setFront(!front)}>
            <RefreshCw className="size-5" />
          </Ctl>
          <Ctl label={ms.dre.live.end} text={ms.dre.live.end} danger onClick={() => setConfirmEnd(true)}>
            <PhoneOff className="size-5" />
          </Ctl>
        </div>
        {endDialog}
        {noteDialog}
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pb-8 pt-5">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label={ms.dre.live.minimise}
          className="grid size-9 place-items-center rounded-full border border-forest/60 text-forest"
        >
          <ChevronLeft className="size-4" />
        </button>
        <p className="text-xs text-muted">{rec ? ms.dre.live.recConsented : ms.dre.live.noRec}</p>
      </header>

      <section className="flex flex-col items-center text-center">
        <PatientAvatar name={patient.name} size={72} tone="calm" />
        <h1 className="mt-3 font-heading text-[26px] font-extrabold text-forest">{patient.name}</h1>
        <p className="text-xs text-muted">{ms.dre.live.voiceSession(patient.sessionsCount + 1)}</p>
        <p className="mt-1 font-heading text-[40px] font-extrabold leading-none text-forest" role="timer" aria-label={ms.dre.live.timer}>
          {mmss(elapsed)}
        </p>
      </section>

      <section className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-sm font-bold">
            <Mic className="size-4" aria-hidden="true" />
            {ms.dre.live.voiceCall}
          </p>
          <span className="rounded-full bg-danger/15 px-2.5 py-0.5 text-[10px] font-bold text-[#8f2f22]">● {ms.dre.live.live}</span>
        </div>
        <p className="mt-1 text-[11px] text-muted">{ms.dre.live.connected(patient.name.split(" ")[0])}</p>
        <div className="mt-3">
          <Waveform />
        </div>
        <div className="mt-3 flex justify-center gap-6">
          <Ctl label={muted ? ms.dre.live.unmute : ms.dre.live.mute} text={ms.dre.live.mute} on={!muted} onClick={() => setMuted(!muted)}>
            {muted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
          </Ctl>
          <Ctl label={ms.dre.live.speaker} text={ms.dre.live.speaker.split(" ")[0]} on={speaker} onClick={() => setSpeaker(!speaker)}>
            {speaker ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
          </Ctl>
          <Ctl label={ms.dre.live.video} text={ms.dre.live.video} onClick={() => setVideo(true)}>
            <Video className="size-5" />
          </Ctl>
        </div>
      </section>

      <section className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
        <h2 className="flex items-center gap-1.5 text-sm font-bold">
          <Sparkles className="size-4" aria-hidden="true" />
          {ms.dre.live.agendaTitle}
        </h2>
        <p className="text-[11px] text-muted">{ms.dre.live.agendaSub}</p>
        {agenda.length === 0 ? (
          <p className="mt-2 text-xs text-muted">{ms.dre.live.agendaNone}</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {agenda.map((a, i) => (
              <li key={a}>
                <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                  <input type="checkbox" checked={done.includes(i)} onChange={() => toggleAgenda(session.id, i)} className="size-4 accent-[#1a3f3a]" />
                  <span className={cn(done.includes(i) && "text-muted line-through")}>{a}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Button size="lg" className="w-full rounded-xl" onClick={() => setConfirmEnd(true)}>
        {ms.dre.live.endRecap} →
      </Button>

      <section className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
        <h2 className="text-sm font-bold">{ms.dre.live.quickNotes}</h2>
        <p className="text-[11px] text-muted">{ms.dre.live.quickHint}</p>
        {notes.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {notes.map((n, i) => (
              <li key={i} className="rounded-full bg-sage-100 px-2.5 py-0.5 text-[11px] font-semibold text-forest">
                {mmss(n)}
              </li>
            ))}
          </ul>
        )}
        <Button variant="outline" size="sm" className="mt-3" onClick={addNote}>
          <Plus className="size-4" aria-hidden="true" />
          {ms.dre.live.addNote}
        </Button>
      </section>

      {endDialog}
      {noteDialog}
    </main>
  );
}
