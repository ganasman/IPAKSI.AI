"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatDateLong, isSameDay, monthLong, startOfDay } from "@/lib/date";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const WEEKDAYS = ["Ahd", "Isn", "Sel", "Rab", "Kha", "Jum", "Sab"];

export function Calendar({
  month,
  selected,
  today,
  markedDays,
  canPrev,
  canNext,
  onMonthChange,
  onSelect,
}: {
  month: Date;
  selected: Date;
  today: Date;
  /** Tarikh yang ada sesi pengguna */
  markedDays: Date[];
  canPrev: boolean;
  canNext: boolean;
  onMonthChange: (delta: -1 | 1) => void;
  onSelect: (d: Date) => void;
}) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: first.getDay() }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];

  return (
    <section
      aria-label={ms.sessions.calendarLabel}
      className="rounded-3xl bg-gradient-to-br from-sage-100 to-sage-200/80 p-4"
    >
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onMonthChange(-1)}
          disabled={!canPrev}
          aria-label={ms.sessions.prevMonth}
          className="grid size-8 place-items-center rounded-full text-forest disabled:opacity-30"
        >
          <ChevronLeft className="size-5" />
        </button>
        <h2 className="font-heading text-base font-bold text-forest" aria-live="polite">
          {monthLong(month)} {month.getFullYear()}
        </h2>
        <button
          type="button"
          onClick={() => onMonthChange(1)}
          disabled={!canNext}
          aria-label={ms.sessions.nextMonth}
          className="grid size-8 place-items-center rounded-full text-forest disabled:opacity-30"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-semibold text-forest/70">
        {WEEKDAYS.map((d) => (
          <span key={d} aria-hidden="true">
            {d}
          </span>
        ))}
      </div>

      <div className="mt-1.5 grid grid-cols-7 gap-1.5">
        {cells.map((d, i) => {
          if (!d) return <span key={`blank-${i}`} />;
          const isSelected = isSameDay(d, selected);
          const isToday = isSameDay(d, today);
          const past = startOfDay(d) < startOfDay(today);
          const marked = markedDays.some((m) => isSameDay(m, d));
          return (
            <button
              key={d.getDate()}
              type="button"
              onClick={() => onSelect(d)}
              aria-pressed={isSelected}
              aria-current={isToday ? "date" : undefined}
              aria-label={`${formatDateLong(d)}${marked ? ", ada sesi" : ""}`}
              className={cn(
                "relative grid aspect-square place-items-center rounded-lg text-sm font-bold",
                isSelected ? "bg-forest text-white" : "bg-sage-300/70 text-forest",
                past && !isSelected && "opacity-60",
              )}
            >
              {d.getDate()}
              {(marked || isToday) && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute bottom-1 size-1 rounded-full",
                    marked ? (isSelected ? "bg-white" : "bg-forest") : "bg-forest/50",
                  )}
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
