"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { ChipRadio } from "@/components/ui/ChipRadio";
import { saveCheckIn, useCheckIns, type SleepBucket, type TagId } from "@/lib/checkins";
import { toISODate } from "@/lib/date";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const FACES = ["😞", "😕", "😐", "🙂", "😄"];
const SLEEP: SleepBucket[] = ["lt5", "5-6", "7-8", "9+"];
const TAGS = Object.keys(ms.checkin.tags) as TagId[];

export default function CheckInPage() {
  const router = useRouter();
  const list = useCheckIns();
  const [todayIso] = useState(() => toISODate(new Date()));
  const existing = list?.find((c) => c.date === todayIso);

  const [mood, setMood] = useState<number | null>(null);
  const [stress, setStress] = useState<number | null>(null);
  const [sleep, setSleep] = useState<SleepBucket | null>(null);
  const [tags, setTags] = useState<TagId[] | null>(null);
  const [note, setNote] = useState<string | null>(null);

  if (!list) return null;

  // Nilai awal diambil daripada check-in hari ini jika ada (kemas kini)
  const m = mood ?? existing?.mood ?? null;
  const st = stress ?? existing?.stress ?? null;
  const sl = sleep ?? existing?.sleep ?? null;
  const tg = tags ?? existing?.tags ?? [];
  const nt = note ?? existing?.note ?? "";
  const ready = m !== null && st !== null && sl !== null;

  function submit() {
    if (m === null || st === null || sl === null) return;
    saveCheckIn({ date: todayIso, mood: m, stress: st, sleep: sl, tags: tg, note: nt.trim() || undefined });
    router.replace("/profile");
  }

  return (
    <main className="flex flex-col gap-6 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/today" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.checkin.title}</h1>
        <p className="mt-1 text-sm text-muted">{ms.checkin.subtitle}</p>
      </header>

      <fieldset>
        <legend className="text-sm font-bold text-forest">{ms.checkin.moodQ}</legend>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {FACES.map((face, i) => (
            <ChipRadio
              key={face}
              name="mood"
              value={String(i + 1)}
              checked={m === i + 1}
              onChange={(v) => setMood(Number(v))}
              className="h-14 rounded-xl text-2xl"
              checkedClassName="border-forest bg-sage-200"
            >
              <span aria-hidden="true">{face}</span>
              <span className="sr-only">{ms.checkin.moodLabels[i]}</span>
            </ChipRadio>
          ))}
        </div>
        <p className="mt-2 text-center text-xs font-semibold text-muted" aria-live="polite">
          {m ? ms.checkin.moodLabels[m - 1] : "\u00a0"}
        </p>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-bold text-forest">{ms.checkin.stressQ}</legend>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <ChipRadio
              key={n}
              name="stress"
              value={String(n)}
              checked={st === n}
              onChange={(v) => setStress(Number(v))}
              className="h-11 rounded-xl text-sm font-bold"
            >
              {n}
            </ChipRadio>
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] text-muted">
          <span>{ms.checkin.stressMin}</span>
          <span>{ms.checkin.stressMax}</span>
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-bold text-forest">{ms.checkin.sleepQ}</legend>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {SLEEP.map((s) => (
            <ChipRadio
              key={s}
              name="sleep"
              value={s}
              checked={sl === s}
              onChange={(v) => setSleep(v as SleepBucket)}
              className="h-11 rounded-xl text-sm font-semibold"
            >
              {ms.checkin.sleep[s]}
            </ChipRadio>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-bold text-forest">{ms.checkin.tagsQ}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {TAGS.map((t) => {
            const on = tg.includes(t);
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setTags(on ? tg.filter((x) => x !== t) : [...tg, t])}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-semibold",
                  on ? "border-forest bg-forest text-white" : "border-forest/60 bg-paper text-forest",
                )}
              >
                {ms.checkin.tags[t]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="note" className="text-sm font-bold text-forest">
          {ms.checkin.noteQ}
        </label>
        <textarea
          id="note"
          value={nt}
          onChange={(e) => setNote(e.target.value)}
          placeholder={ms.checkin.notePlaceholder}
          rows={3}
          maxLength={500}
          className="mt-2 w-full resize-none rounded-xl border border-line bg-white p-3 text-sm"
        />
      </div>

      <Button size="lg" className="w-full rounded-xl" disabled={!ready} onClick={submit}>
        {existing ? ms.checkin.update : ms.checkin.submit}
      </Button>
    </main>
  );
}
