"use client";

import { Delete } from "lucide-react";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

export function PinDots({ length, shake }: { length: number; shake?: boolean }) {
  return (
    <div
      role="img"
      aria-label={ms.dr.auth.digitsEntered(length)}
      className={cn("flex justify-center gap-3", shake && "animate-[shake_0.3s_ease-in-out]")}
    >
      {Array.from({ length: 6 }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={cn("size-4 rounded-full border-2 border-forest", i < length && "bg-forest")}
        />
      ))}
    </div>
  );
}

/** Papan nombor 0-9. Papan kekunci fizikal dikendalikan oleh halaman. */
export function PinPad({
  onDigit,
  onDelete,
  disabled,
}: {
  onDigit: (d: string) => void;
  onDelete: () => void;
  disabled?: boolean;
}) {
  const key = "grid h-14 place-items-center rounded-xl bg-white text-xl font-semibold text-forest shadow-sm active:bg-sage-50 disabled:opacity-50";
  return (
    <div role="group" aria-label={ms.dr.auth.keypad} className="grid grid-cols-3 gap-3">
      {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
        <button key={d} type="button" disabled={disabled} onClick={() => onDigit(d)} className={key}>
          {d}
        </button>
      ))}
      <span />
      <button type="button" disabled={disabled} onClick={() => onDigit("0")} className={key}>
        0
      </button>
      <button type="button" disabled={disabled} onClick={onDelete} aria-label={ms.dr.auth.deleteDigit} className={key}>
        <Delete className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
