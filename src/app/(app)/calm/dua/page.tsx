"use client";

import { useState } from "react";
import { BackButton } from "@/components/ui/BackButton";
import { ChipRadio } from "@/components/ui/ChipRadio";
import { duaByMood, type DuaMood } from "@/lib/mock/dua";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const MOODS = Object.keys(duaByMood) as DuaMood[];

export default function DuaPage() {
  const [mood, setMood] = useState<DuaMood>("anxious");
  const [counts, setCounts] = useState<Record<string, number>>({});

  function tap(key: string) {
    setCounts((c) => ({ ...c, [key]: (c[key] ?? 0) + 1 }));
    if ("vibrate" in navigator) navigator.vibrate?.(10);
  }

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/today" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.dua.title}</h1>
        <p className="mt-1 text-sm text-muted">{ms.dua.subtitle}</p>
      </header>

      <fieldset>
        <legend className="sr-only">{ms.dua.moodLabel}</legend>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <ChipRadio
              key={m}
              name="mood"
              value={m}
              checked={mood === m}
              onChange={(v) => setMood(v as DuaMood)}
              className="h-10 px-5 text-sm font-semibold"
            >
              {ms.dua.moods[m]}
            </ChipRadio>
          ))}
        </div>
      </fieldset>

      <ul className="space-y-4">
        {duaByMood[mood].map((dua, i) => {
          const key = `${mood}-${i}`;
          const count = counts[key] ?? 0;
          const done = dua.target !== undefined && count >= dua.target;
          return (
            <li key={key} className="rounded-2xl bg-sage-100/80 px-5 pb-4 pt-5 text-center">
              <p lang="ar" dir="rtl" className="font-arabic text-[28px] leading-[1.9] text-forest">
                {dua.arabic}
              </p>
              <p className="mt-1 text-xs italic text-forest/80">{dua.transliteration}</p>
              <p className="mx-auto mt-2 max-w-[90%] text-xs text-forest/80">“{dua.meaning}”</p>

              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => tap(key)}
                  aria-label={`${ms.dua.tapToCount}: ${ms.dua.count(count)}`}
                  className={cn(
                    "grid size-20 place-items-center rounded-full font-heading text-2xl font-extrabold text-white transition-transform active:scale-95",
                    done ? "bg-brand" : "bg-forest",
                  )}
                >
                  {count}
                </button>
                <div className="text-left text-[11px] text-forest/80">
                  <p>{ms.dua.tapToCount}</p>
                  {dua.target && <p className="font-semibold">/ {dua.target}</p>}
                  {count > 0 && (
                    <button
                      type="button"
                      onClick={() => setCounts((c) => ({ ...c, [key]: 0 }))}
                      className="mt-1 font-bold underline"
                    >
                      {ms.dua.reset}
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-center text-[11px] text-muted">{ms.dua.footnote}</p>
    </main>
  );
}
