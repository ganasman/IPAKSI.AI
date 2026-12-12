import { levelFromScore } from "@/lib/mock/feeling";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const tone = {
  calm: "bg-meter-green/20 text-forest",
  elevated: "bg-meter-yellow/30 text-forest",
  high: "bg-danger/15 text-danger",
} as const;

/** Tahap perasaan daripada skor AI (dengan teks, bukan warna sahaja). */
export function LevelBadge({ score }: { score: number }) {
  const level = levelFromScore(score);
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-bold", tone[level])}>
      {ms.portal.patients.level[level]} · {score}
    </span>
  );
}
