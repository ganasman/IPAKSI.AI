"use client";

import { Star } from "lucide-react";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

export function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <fieldset className="text-center">
      <legend className="sr-only">{ms.recap.starsLabel}</legend>
      <div className="flex justify-center gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="relative cursor-pointer">
            <input
              type="radio"
              name="rating"
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="peer sr-only"
            />
            <Star
              aria-hidden="true"
              className={cn(
                "size-10 rounded-md transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-brand",
                n <= value ? "fill-[#f5c518] text-[#f5c518]" : "text-sage-200",
              )}
            />
            <span className="sr-only">
              {n} / 5 - {ms.recap.ratingLabels[n - 1]}
            </span>
          </label>
        ))}
      </div>
      <p className="mt-1 text-xs font-semibold text-muted" aria-live="polite">
        {value ? ms.recap.ratingLabels[value - 1] : "\u00a0"}
      </p>
    </fieldset>
  );
}
