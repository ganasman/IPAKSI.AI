import { prayerTimesFor, nextPrayer } from "@/lib/mock/prayer";
import { formatDistance, formatTime } from "@/lib/date";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

export function PrayerCard({ now }: { now: Date }) {
  const next = nextPrayer(now);
  const times = prayerTimesFor(now);
  return (
    <section aria-labelledby="prayer-title" className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
      <div className="flex items-baseline justify-between">
        <h2 id="prayer-title" className="font-heading text-sm font-bold">
          {ms.prayer.title}
        </h2>
        <p className="text-[11px] font-semibold text-brand">
          {ms.prayer.next}: {ms.prayer.names[next.id]} {ms.prayer.inTime(formatDistance(next.at.getTime() - now.getTime()))}
        </p>
      </div>
      <ul className="mt-3 grid grid-cols-6 gap-1 text-center">
        {times.map((p) => (
          <li
            key={p.id}
            className={cn("rounded-lg py-2", p.id === next.id ? "bg-forest text-white" : "bg-sage-50 text-forest")}
          >
            <p className="text-[9px] font-semibold">{ms.prayer.names[p.id]}</p>
            <p className="mt-0.5 text-[10px] font-bold">{formatTime(p.at).replace(" PG", "").replace(" PTG", "")}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[10px] text-muted">{ms.prayer.sample}</p>
    </section>
  );
}
