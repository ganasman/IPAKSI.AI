"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { SCALE_MAX, surveySections } from "@/lib/questionnaire";
import { surveyStore } from "@/lib/session";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const TOTAL = surveySections.length;
const emptyAnswers = () => surveySections.map((s) => s.questions.map(() => 0));

export default function QuestionnairePage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[][]>(emptyAnswers);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  const section = surveySections[step];
  const current = answers[step];
  const answeredCount = current.filter(Boolean).length;
  const complete = answeredCount === section.questions.length;
  const isLast = step === TOTAL - 1;

  function choose(q: number, value: number) {
    setAnswers((prev) =>
      prev.map((row, i) => (i === step ? row.map((v, j) => (j === q ? value : v)) : row)),
    );
  }

  function next() {
    if (!complete) return;
    if (!isLast) {
      setStep(step + 1);
      return;
    }
    surveyStore.set({ completedAt: new Date().toISOString(), answers });
    router.push("/questionnaire/done");
  }

  return (
    <main className="flex flex-1 flex-col px-5 pb-6 pt-8">
      <p className="text-right text-xs font-semibold text-muted">
        {ms.survey.stepOf(step + 1, TOTAL)}
      </p>
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={TOTAL}
        aria-valuenow={step + 1}
        aria-label={ms.survey.stepOf(step + 1, TOTAL)}
        className="mt-2 flex gap-1.5"
      >
        {surveySections.map((s, i) => (
          <span
            key={s.title}
            className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-forest" : "bg-line")}
          />
        ))}
      </div>

      <h1 className="mt-7 text-[26px] font-bold leading-tight tracking-tight text-forest">
        {section.title}
      </h1>
      <p className="mt-2 text-xs text-muted">{ms.survey.scaleHint}</p>

      <div className="mt-5 space-y-6">
        {section.questions.map((question, q) => (
          <fieldset key={question}>
            <legend className="text-[13px] font-semibold leading-snug text-forest">{question}</legend>
            <div className="mt-2.5 flex justify-between">
              {Array.from({ length: SCALE_MAX }, (_, i) => i + 1).map((n) => (
                <label key={n} className="relative">
                  <input
                    type="radio"
                    name={`s${step}-q${q}`}
                    value={n}
                    checked={current[q] === n}
                    onChange={() => choose(q, n)}
                    className="peer sr-only"
                  />
                  <span className="grid size-10 cursor-pointer place-items-center rounded-lg border border-line bg-paper text-sm font-semibold text-forest transition-colors peer-checked:border-forest peer-checked:bg-forest peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
                    {n}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="sticky bottom-0 -mx-5 mt-8 bg-gradient-to-t from-cream via-cream to-transparent px-5 pb-2 pt-4">
        <p className="mb-2 text-center text-xs text-muted" aria-live="polite">
          {complete ? ms.survey.answered(answeredCount, section.questions.length) : ms.survey.answerAll}
        </p>
        <div className="flex gap-3">
          {step > 0 && (
            <Button variant="outline" size="lg" onClick={() => setStep(step - 1)}>
              {ms.common.back}
            </Button>
          )}
          <Button size="lg" className="flex-1 rounded-xl" onClick={next} disabled={!complete}>
            {isLast ? ms.common.submit : ms.common.next}
          </Button>
        </div>
      </div>
    </main>
  );
}
