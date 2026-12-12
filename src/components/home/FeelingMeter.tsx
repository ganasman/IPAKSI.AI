import { ms } from "@/lib/i18n/ms";
import { levelFromScore, type FeelingLevel } from "@/lib/mock/feeling";
import { cn } from "@/lib/cn";

const levelLabel: Record<FeelingLevel, string> = {
  calm: ms.feeling.levelBalanced,
  elevated: ms.feeling.levelElevated,
  high: ms.feeling.levelHigh,
};

/**
 * Meter perasaan (hijau -> kuning -> merah) berdasarkan skor AI 0-100.
 * Tahap juga dinyatakan dalam teks, bukan warna sahaja.
 */
export function FeelingMeter({
  score,
  note,
  className,
}: {
  score: number;
  note: string;
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(score)));
  const level = levelFromScore(clamped);

  return (
    <div className={cn("rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]", className)}>
      <div className="flex items-center gap-4">
        <p className="font-heading text-[32px] font-extrabold leading-none text-brand">
          {clamped}
          <span className="text-base font-semibold text-ink">/100</span>
        </p>
        <div>
          <p className="font-heading text-sm font-bold">{levelLabel[level]}</p>
          <p className="text-[11px] leading-snug text-muted">{note}</p>
        </div>
      </div>

      <div
        role="meter"
        aria-label={ms.feeling.ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        aria-valuetext={`${clamped} daripada 100, ${levelLabel[level]}`}
        className="relative mt-5 h-2 rounded-full bg-gradient-to-r from-meter-green via-meter-yellow to-meter-red"
      >
        <span
          className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-white"
          style={{ left: `${clamped}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between text-[11px] font-semibold">
        <span>{ms.feeling.calm}</span>
        <span>{ms.feeling.elevated}</span>
        <span>{ms.feeling.high}</span>
      </div>
    </div>
  );
}
