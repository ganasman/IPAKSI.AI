"use client";

import { Check, Lock } from "lucide-react";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { doneCount, toggleToday, useCare } from "@/lib/care";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

export default function PatientCarePlanPage() {
  const care = useCare();
  if (!care) return null;
  const mine = care.interventions.filter((i) => i.patientId === "me" && i.status === "active");

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/profile" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.care.title}</h1>
        <p className="mt-1 text-sm text-muted">{ms.care.subtitle}</p>
      </header>

      {mine.length === 0 ? (
        <p className="text-sm text-muted">{ms.care.empty}</p>
      ) : (
        <ul className="space-y-3">
          {mine.map((i) => {
            const today = i.days[6] === "done";
            return (
              <li key={i.id} className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted">{ms.drp.care.types[i.type]}</p>
                <h2 className="font-heading text-lg font-bold text-forest">{i.title}</h2>
                <p className="text-[11px] text-muted">
                  {ms.drp.care.freq[i.frequency]} · {ms.care.reminderAt(i.reminder)}
                </p>

                {i.dua ? (
                  <div className="mt-3 rounded-xl bg-sage-100 p-4 text-center">
                    <p lang="ar" dir="rtl" className="font-arabic text-[26px] leading-[1.9] text-forest">
                      {i.dua.arabic}
                    </p>
                    <p className="text-xs italic text-forest/80">{i.dua.transliteration}</p>
                    <p className="mt-1 text-xs text-forest/80">“{i.dua.meaning}”</p>
                  </div>
                ) : (
                  <p className="mt-3 whitespace-pre-line text-sm">{i.instructions}</p>
                )}

                <ul className="mt-3 grid grid-cols-7 gap-1" aria-label={ms.care.progress(doneCount(i))}>
                  {i.days.map((d, k) => (
                    <li
                      key={k}
                      className={cn(
                        "grid h-7 place-items-center rounded-md text-[10px] font-semibold",
                        d === "done" ? "bg-forest text-white" : d === "missed" ? "bg-danger/15 text-[#8f2f22]" : "bg-sage-50 text-muted",
                      )}
                    >
                      {d === "done" ? <Check className="size-3.5" aria-hidden="true" /> : k === 6 ? ms.care.today : "·"}
                      <span className="sr-only">{d}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-xs text-muted">{ms.care.progress(doneCount(i))}</p>

                <Button
                  variant={today ? "outline" : "primary"}
                  size="md"
                  className="mt-3 w-full"
                  aria-pressed={today}
                  onClick={() => toggleToday(i.id)}
                >
                  {today ? ms.care.undo : ms.care.markDone}
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      <p className="flex gap-2 rounded-xl bg-sage-100 p-3.5 text-xs text-forest">
        <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        {ms.care.privacyNote}
      </p>
    </main>
  );
}
