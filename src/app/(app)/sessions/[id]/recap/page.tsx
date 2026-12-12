"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Check, FileText, MessageSquareText, Target } from "lucide-react";
import Link from "next/link";
import { ProfileMenu } from "@/components/layout/ProfileMenu";
import { StarRating } from "@/components/recap/StarRating";
import { Avatar } from "@/components/ui/Avatar";
import { BackButton } from "@/components/ui/BackButton";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Rating } from "@/components/ui/Rating";
import { Switch } from "@/components/ui/Switch";
import { formatDateLong, formatTime } from "@/lib/date";
import { submitReview, toggleGoal, useRecap } from "@/lib/recap";
import { useSessions } from "@/lib/mock/sessions";
import { useSentNotes } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

export default function RecapPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const sessions = useSessions();
  const recap = useRecap(id);
  const sent = useSentNotes(id);
  const [rating, setRating] = useState(0);
  const [positives, setPositives] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [reporting, setReporting] = useState(false);
  const [report, setReport] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  if (!sessions || !recap) return null;
  const session = sessions.find((s) => s.id === id);

  if (!session || session.status !== "completed") {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-sm text-muted">{ms.recap.notAvailable}</p>
        <ButtonLink href="/sessions" variant="outline">
          {ms.detail.backToSessions}
        </ButtonLink>
      </main>
    );
  }

  const { doctor } = session;
  const summaryText = sent?.summary || ms.recap.summary(doctor.name);
  const topics = sent && sent.topics.length ? sent.topics : [...ms.recap.topics];
  const goals = sent && sent.goals.length ? sent.goals : [...ms.recap.goals];
  const reviewed = recap.review;

  function sendReport() {
    setReporting(false);
    setReport("");
    setToast(ms.recap.reportSent);
    setTimeout(() => setToast(null), 2800);
  }

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header className="flex items-start justify-between">
        <div>
          <BackButton fallbackHref="/sessions" />
          <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.recap.title}</h1>
          <p className="text-xs font-semibold uppercase text-muted">
            {formatDateLong(session.start)} - {formatTime(session.start)}
          </p>
        </div>
        <ProfileMenu />
      </header>

      <div className="flex items-center gap-3 rounded-2xl bg-paper p-3 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
        <Avatar name={doctor.name} size={44} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 font-heading text-base font-bold">
            {doctor.name}
            <Rating value={doctor.rating} />
          </p>
          <p className="text-xs text-muted">
            {doctor.title} · {ms.sessions.kind[session.kind]} · {session.durationMin} MIN
          </p>
        </div>
        <Link
          href={`/chat/${doctor.id}`}
          aria-label={ms.sessions.messageDoctor(doctor.name)}
          className="grid size-9 place-items-center rounded-lg bg-sage-200/70 text-forest"
        >
          <MessageSquareText className="size-4" />
        </Link>
      </div>

      <section className="rounded-2xl bg-gradient-to-br from-sage-100 to-sage-200/70 p-4">
        <h2 className="flex items-center gap-2 text-base font-bold text-forest">
          <FileText className="size-5" aria-hidden="true" />
          {ms.recap.summaryTitle}
        </h2>
        <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-forest/90">{summaryText}</p>
        <h3 className="mt-4 text-xs font-bold text-forest">{ms.recap.topicsTitle}</h3>
        <ul className="mt-2 flex flex-wrap gap-2">
          {topics.map((t) => (
            <li key={t} className="rounded-full bg-paper px-3 py-1.5 text-[11px] font-semibold text-forest">
              {t}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
        <h2 className="flex items-center gap-2 text-base font-bold text-forest">
          <Target className="size-5 text-brand" aria-hidden="true" />
          {ms.recap.goalsTitle}
        </h2>
        <ul className="mt-3 space-y-2.5">
          {goals.map((goal, i) => (
            <li key={goal}>
              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={recap.goals[i] ?? false}
                  onChange={() => toggleGoal(id, i)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 grid size-5 shrink-0 place-items-center rounded border-2 border-forest peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
                    recap.goals[i] ? "bg-forest text-white" : "bg-white",
                  )}
                >
                  {recap.goals[i] && <Check className="size-3.5" strokeWidth={3} />}
                </span>
                <span className={cn(recap.goals[i] && "text-muted line-through")}>{goal}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="rate-title" className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
        {reviewed ? (
          <div className="py-4 text-center">
            <h2 className="font-heading text-lg font-bold text-forest">{ms.recap.thanks}</h2>
            <p className="mt-1 text-sm text-muted">{ms.recap.thanksBody}</p>
            <ButtonLink href="/sessions" variant="outline" className="mt-4">
              {ms.detail.backToSessions}
            </ButtonLink>
          </div>
        ) : (
          <>
            <h2 id="rate-title" className="font-heading text-lg font-bold text-forest">
              {ms.recap.rateTitle(doctor.name)}
            </h2>
            <p className="mt-3 text-center text-sm font-semibold">{ms.recap.howWas}</p>
            <div className="mt-2">
              <StarRating value={rating} onChange={setRating} />
            </div>

            <fieldset className="mt-4">
              <legend className="text-sm font-semibold">{ms.recap.standout}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {ms.recap.positives.map((p) => {
                  const on = positives.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setPositives(on ? positives.filter((x) => x !== p) : [...positives, p])}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs font-semibold",
                        on ? "border-forest bg-forest text-white" : "border-forest/60 bg-paper text-forest",
                      )}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <label htmlFor="comment" className="mt-4 block text-sm font-semibold">
              {ms.recap.anything}
            </label>
            <textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={ms.recap.placeholder}
              rows={4}
              maxLength={600}
              className="mt-2 w-full resize-none rounded-xl border border-line bg-sage-50/60 p-3 text-sm"
            />

            <div className="mt-3">
              <Switch label={ms.recap.anonymous} checked={anonymous} onChange={setAnonymous} />
            </div>

            <Button
              size="lg"
              className="mt-4 w-full rounded-xl"
              disabled={rating === 0}
              onClick={() => submitReview(id, { rating, positives, comment: comment.trim(), anonymous })}
            >
              {ms.recap.submit}
            </Button>
            <div className="mt-3 flex justify-between text-[11px] text-muted">
              <button type="button" onClick={() => router.replace("/sessions")} className="underline">
                {ms.recap.later}
              </button>
              <button type="button" onClick={() => setReporting(true)} className="underline">
                {ms.recap.report}
              </button>
            </div>
          </>
        )}
      </section>

      {reporting && (
        <Dialog
          title={ms.recap.reportTitle}
          onClose={() => setReporting(false)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setReporting(false)}>
                {ms.recap.cancel}
              </Button>
              <Button size="sm" disabled={!report.trim()} onClick={sendReport}>
                {ms.recap.reportSend}
              </Button>
            </>
          }
        >
          <p>{ms.recap.reportBody}</p>
          <textarea
            value={report}
            onChange={(e) => setReport(e.target.value)}
            placeholder={ms.recap.reportPlaceholder}
            aria-label={ms.recap.reportTitle}
            rows={4}
            className="mt-3 w-full resize-none rounded-xl border border-line bg-white p-3 text-sm text-ink"
          />
        </Dialog>
      )}

      {toast && (
        <div role="status" className="fixed bottom-28 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </main>
  );
}
