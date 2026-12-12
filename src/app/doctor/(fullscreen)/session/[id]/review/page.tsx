"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, Mic, Sparkles } from "lucide-react";
import { PatientAvatar } from "@/components/portal/PatientAvatar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { formatDateShort, formatTime } from "@/lib/date";
import { getPatient, saveDraft, usePortal, type Highlight, type Patient, type PortalSession, type SessionNotes } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const mmss = (t: number) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
const lines = (t: string) => t.split("\n").map((x) => x.trim()).filter(Boolean);

function makeHighlights(session: PortalSession, patient: Patient): Highlight[] {
  const dur = Math.max(session.durationMin * 60, 600);
  const theme = patient.themes[0] ?? patient.topic;
  return [
    { at: Math.round(dur * 0.25), kind: "breakthrough", text: ms.dre.review.hl.breakthrough(theme), approved: false },
    { at: Math.round(dur * 0.36), kind: "risk", text: ms.dre.review.hl.risk, approved: false },
    { at: Math.round(dur * 0.62), kind: "progress", text: ms.dre.review.hl.progress, approved: false },
  ];
}

function ReviewForm({ session, patient }: { session: PortalSession; patient: Patient }) {
  const router = useRouter();
  const rec = !!patient.recordingConsent;
  const first = patient.name.split(" ")[0];
  const [summary, setSummary] = useState(
    () => session.notes?.summary ?? (rec ? ms.dre.review.draft(patient.topic).join("\n") : ""),
  );
  const [topics, setTopics] = useState(() => (session.notes?.topics ?? [...ms.dre.review.topicsDefault]).join(", "));
  const [goals, setGoals] = useState(() => (session.notes?.goals ?? [...ms.dre.review.goalsDefault]).join("\n"));
  const [priv, setPriv] = useState(session.notes?.privateNotes ?? "");
  const [highlights, setHighlights] = useState<Highlight[]>(
    () => session.highlights ?? (rec ? makeHighlights(session, patient) : []),
  );
  const [error, setError] = useState<string | null>(null);
  const [recap, setRecap] = useState(false);
  const [saved, setSaved] = useState(false);

  const build = (sent: boolean): SessionNotes => ({
    summary: lines(summary).join("\n"),
    topics: topics.split(",").map((t) => t.trim()).filter(Boolean),
    goals: lines(goals),
    privateNotes: priv.trim(),
    sent,
  });

  function saveLater() {
    saveDraft(session.id, build(false), highlights);
    setSaved(true);
  }
  function finish() {
    if (!lines(summary).length) return setError(ms.dre.review.summaryRequired);
    setError(null);
    saveDraft(session.id, build(true), highlights);
    setRecap(true);
  }

  const start = new Date(session.start);
  const quick = session.quickNotes ?? [];

  return (
    <main className="flex flex-col gap-4 px-5 pb-8 pt-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label={ms.dre.messages.back}
          className="grid size-9 place-items-center rounded-full border border-forest/60 text-forest"
        >
          <ChevronLeft className="size-4" />
        </button>
        {session.draftSavedAt && (
          <p role="status" className="text-xs text-muted">
            {ms.dre.review.draftSaved(formatTime(new Date(session.draftSavedAt)))}
          </p>
        )}
      </div>

      <header>
        <h1 className="text-[28px] font-extrabold text-forest">{ms.dre.review.title}</h1>
        <p className="mt-1 flex items-center gap-2 text-xs text-muted">
          <PatientAvatar name={patient.name} size={22} />
          {ms.dre.review.meta(patient.name, formatDateShort(start), ms.sessions.kindShort[session.kind], session.durationMin)}
        </p>
      </header>

      <div className="flex gap-3 rounded-xl bg-sage-100 p-3.5 text-[13px]">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
        <div>
          <p className="font-bold text-forest">{rec ? ms.dre.review.aiDraftTitle : ms.dre.review.noTranscript}</p>
          {rec && <p className="text-forest/80">{ms.dre.review.aiDraftBody}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="summary" className="font-heading text-base font-bold">
          {ms.dre.review.summaryFor(first)}
        </label>
        <p className="text-[11px] text-muted">{ms.dre.review.summaryHint}</p>
        <textarea
          id="summary"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          rows={5}
          maxLength={1500}
          className="mt-1.5 w-full resize-none rounded-xl border border-line bg-white p-3 text-sm"
        />
      </div>

      <div className="grid gap-4">
        <div>
          <label htmlFor="topics" className="text-sm font-bold">{ms.dre.review.topics}</label>
          <input
            id="topics"
            value={topics}
            onChange={(e) => setTopics(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="goals" className="text-sm font-bold">{ms.dre.review.goals}</label>
          <textarea
            id="goals"
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            rows={3}
            className="mt-1.5 w-full resize-none rounded-xl border border-line bg-white p-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="priv" className="text-sm font-bold">{ms.dre.review.privateNotes}</label>
          <textarea
            id="priv"
            value={priv}
            onChange={(e) => setPriv(e.target.value)}
            rows={3}
            className="mt-1.5 w-full resize-none rounded-xl border border-dashed border-forest/40 bg-sage-50 p-3 text-sm"
          />
        </div>
      </div>

      {highlights.length > 0 && (
        <section aria-labelledby="hl-title" className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
          <div className="flex items-center justify-between">
            <h2 id="hl-title" className="flex items-center gap-1.5 text-sm font-bold">
              <Mic className="size-4" aria-hidden="true" />
              {ms.dre.review.highlights}
            </h2>
            <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[9px] font-bold text-forest">{ms.dre.review.aiBadge}</span>
          </div>
          <p className="mt-1 text-[11px] text-muted">{ms.dre.review.highlightsNote(session.durationMin, first)}</p>
          <ul className="mt-3 space-y-3">
            {highlights.map((h, i) => (
              <li key={i} className={cn("rounded-xl p-3", h.kind === "risk" ? "bg-danger/10" : "bg-sage-50")}>
                <p className="text-xs font-bold text-forest">
                  <span className="mr-2 font-mono text-[11px] text-muted">{mmss(h.at)}</span>
                  {ms.dre.review.kinds[h.kind]}
                </p>
                <p className="mt-1 text-sm">{h.text}</p>
                <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs font-semibold text-forest">
                  <input
                    type="checkbox"
                    checked={h.approved}
                    onChange={() => setHighlights(highlights.map((x, j) => (j === i ? { ...x, approved: !x.approved } : x)))}
                    className="size-4 accent-[#1a3f3a]"
                  />
                  {ms.dre.review.include}
                </label>
              </li>
            ))}
          </ul>
        </section>
      )}

      {quick.length > 0 && (
        <section>
          <h2 className="text-sm font-bold">{ms.dre.review.quickNotes}</h2>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {quick.map((n, i) => (
              <li key={i} className="rounded-full bg-sage-100 px-2.5 py-0.5 text-[11px] font-semibold text-forest">
                {mmss(n)}
              </li>
            ))}
          </ul>
        </section>
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <div className="space-y-3">
        <Button size="lg" className="w-full rounded-xl" onClick={finish}>
          {ms.dre.review.finish} →
        </Button>
        <Button variant="outline" size="lg" className="w-full rounded-xl" onClick={saveLater}>
          {ms.dre.review.saveLater}
        </Button>
        {saved && (
          <p role="status" className="text-center text-xs text-brand">
            {ms.dre.review.saved}
          </p>
        )}
      </div>

      {recap && (
        <Dialog
          title={ms.dre.review.recapTitle}
          onClose={() => setRecap(false)}
          actions={
            <>
              <ButtonLink href="/doctor" size="sm">
                {ms.dre.review.backToday}
              </ButtonLink>
              <Button variant="outline" size="sm" onClick={() => setRecap(false)}>
                {ms.dre.review.close}
              </Button>
            </>
          }
        >
          {ms.dre.review.recapBody}
        </Dialog>
      )}
    </main>
  );
}

export default function SessionReviewPage() {
  const { id } = useParams<{ id: string }>();
  const portal = usePortal();
  if (!portal) return null;
  const session = portal.sessions.find((s) => s.id === id);
  const patient = session ? getPatient(portal, session.patientId) : undefined;
  if (!session || !patient) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-sm text-muted">{ms.dre.live.notFound}</p>
        <ButtonLink href="/doctor" variant="outline">
          {ms.dre.review.backToday}
        </ButtonLink>
      </main>
    );
  }
  return <ReviewForm key={session.id} session={session} patient={patient} />;
}
