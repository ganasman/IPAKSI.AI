import { LineChart, type ChartPoint } from "@/components/charts/LineChart";
import { addDays, startOfDay, toISODate } from "@/lib/date";
import type { CheckIn } from "@/lib/checkins";
import { ms } from "@/lib/i18n/ms";

/** Bina titik carta mood untuk N hari terakhir (berakhir hari ini). */
export function moodPoints(list: CheckIn[], days: number, today: Date): ChartPoint[] {
  const base = startOfDay(today);
  return Array.from({ length: days }, (_, i) => {
    const d = addDays(base, -(days - 1 - i));
    const entry = list.find((c) => c.date === toISODate(d));
    const label = String(d.getDate());
    return {
      label,
      value: entry ? entry.mood : null,
      description: entry
        ? ms.profile.moodOnDay(label, ms.checkin.moodLabels[entry.mood - 1])
        : ms.profile.moodOnDay(label, "-"),
    };
  });
}

export function MoodChart({ points, labelEvery }: { points: ChartPoint[]; labelEvery?: number }) {
  const count = points.filter((p) => p.value !== null).length;
  if (count === 0) {
    return <p className="py-8 text-center text-sm text-muted">{ms.profile.chartEmpty}</p>;
  }
  return (
    <LineChart
      points={points}
      min={1}
      max={5}
      axis={[
        { value: 5, label: ms.profile.moodAxis.good },
        { value: 3, label: ms.profile.moodAxis.okay },
        { value: 1, label: ms.profile.moodAxis.sad },
      ]}
      ariaLabel={ms.profile.chartLabel(count)}
      labelEvery={labelEvery}
    />
  );
}
