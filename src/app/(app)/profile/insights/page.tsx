"use client";

import { useState } from "react";
import { MoodChart, moodPoints } from "@/components/profile/MoodChartCard";
import { LineChart } from "@/components/charts/LineChart";
import { BackButton } from "@/components/ui/BackButton";
import { ChipRadio } from "@/components/ui/ChipRadio";
import { average, checkInsInRange, commonSleep, topPatterns, useCheckIns } from "@/lib/checkins";
import { addDays, formatDateShort, parseISODate, startOfDay } from "@/lib/date";
import { ms } from "@/lib/i18n/ms";

/** Skor meter perasaan IPAKSI.AI (mock) untuk 7 hari terakhir. */
const FEELING_SERIES = [52, 47, 49, 41, 38, 36, 34];

export default function InsightsPage() {
  const list = useCheckIns();
  const [now] = useState(() => new Date());
  const [range, setRange] = useState<7 | 30>(7);
  if (!list) return null;

  const inRange = checkInsInRange(list, range, now);
  const moodAvg = average(inRange.map((c) => c.mood));
  const stressAvg = average(inRange.map((c) => c.stress));
  const sleepCommon = commonSleep(inRange);
  const patterns = topPatterns(inRange, 4);
  const maxCount = patterns[0]?.count ?? 1;
  const feelingPoints = FEELING_SERIES.map((value, i) => {
    const d = addDays(startOfDay(now), -(FEELING_SERIES.length - 1 - i));
    return { label: String(d.getDate()), value, description: `${d.getDate()}: ${value}/100` };
  });
  const history = [...list].sort((a, b) => b.date.localeCompare(a.date));

  const stats = [
    { label: ms.insights.moodAvg, value: moodAvg === null ? ms.insights.noData : `${moodAvg.toFixed(1)}/5` },
    { label: ms.insights.stressAvg, value: stressAvg === null ? ms.insights.noData : `${stressAvg.toFixed(1)}/5` },
    { label: ms.insights.sleepUsual, value: sleepCommon ? ms.checkin.sleep[sleepCommon] : ms.insights.noData },
  ];

  return (
    <main className="flex flex-col gap-6 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/profile" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.insights.title}</h1>
      </header>

      <fieldset>
        <legend className="sr-only">{ms.insights.rangeLabel}</legend>
        <div className="flex gap-2">
          {([7, 30] as const).map((r) => (
            <ChipRadio
              key={r}
              name="range"
              value={String(r)}
              checked={range === r}
              onChange={() => setRange(r)}
              className="h-9 px-5 text-xs font-semibold"
            >
              {r === 7 ? ms.insights.range7 : ms.insights.range30}
            </ChipRadio>
          ))}
        </div>
      </fieldset>

      <section aria-labelledby="mood-title">
        <h2 id="mood-title" className="font-heading text-lg font-bold">
          {ms.insights.moodTitle}
        </h2>
        <div className="mt-3 rounded-2xl bg-white p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
          <MoodChart points={moodPoints(list, range, now)} labelEvery={range === 30 ? 5 : 1} />
        </div>
      </section>

      <dl className="grid grid-cols-3 gap-2.5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-paper p-3 text-center shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
            <dd className="font-heading text-base font-extrabold leading-tight text-brand">{s.value}</dd>
            <dt className="mt-1 text-[10px] text-muted">{s.label}</dt>
          </div>
        ))}
      </dl>

      <section aria-labelledby="pattern-title">
        <h2 id="pattern-title" className="font-heading text-lg font-bold">
          {ms.insights.patterns}
        </h2>
        {patterns.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{ms.profile.noPatterns}</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {patterns.map(({ tag, count }) => (
              <li key={tag}>
                <div className="flex justify-between text-sm font-semibold">
                  <span>{ms.checkin.tags[tag]}</span>
                  <span className="text-xs text-muted">{ms.profile.mentioned(count)}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-sage-100">
                  <div className="h-full rounded-full bg-sage-400" style={{ width: `${(count / maxCount) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="feel-title">
        <h2 id="feel-title" className="font-heading text-lg font-bold">
          {ms.insights.feelingTrend}
        </h2>
        <p className="text-[11px] text-muted">{ms.insights.feelingTrendNote}</p>
        <div className="mt-3 rounded-2xl bg-white p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
          <LineChart
            points={feelingPoints}
            min={0}
            max={100}
            axis={[
              { value: 100, label: ms.feeling.high },
              { value: 50, label: ms.feeling.elevated },
              { value: 0, label: ms.feeling.calm },
            ]}
            ariaLabel={ms.insights.feelingTrend}
          />
        </div>
      </section>

      <section id="sejarah" aria-labelledby="hist-title" className="scroll-mt-4">
        <h2 id="hist-title" className="font-heading text-lg font-bold">
          {ms.insights.historyTitle}
        </h2>
        <ul className="mt-3 space-y-2">
          {history.map((c) => (
            <li key={c.date} className="flex items-center gap-3 rounded-xl bg-paper px-3.5 py-3 shadow-[0_2px_10px_rgba(23,56,47,0.06)]">
              <span aria-hidden="true" className="text-2xl">
                {["😞", "😕", "😐", "🙂", "😄"][c.mood - 1]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{ms.checkin.moodLabels[c.mood - 1]}</span>
                <span className="block text-[11px] text-muted">
                  {formatDateShort(parseISODate(c.date) ?? now)} · {ms.insights.stressOf(c.stress)} · {ms.checkin.sleep[c.sleep]}
                </span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-center text-[11px] text-muted">{ms.insights.disclaimer}</p>
      </section>
    </main>
  );
}
