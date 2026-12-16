import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Pilihan radio berbentuk chip (boleh dicapai papan kekunci). */
export function ChipRadio({
  name,
  value,
  checked,
  onChange,
  disabled,
  className,
  checkedClassName = "border-forest bg-forest text-white",
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  checkedClassName?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("relative block shrink-0", disabled && "cursor-not-allowed")}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onChange(value)}
        className="peer sr-only"
      />
      {/* Urutan penting: asas < className daripada pemanggil < gaya "terpilih" (yang terakhir menang) */}
      <span
        className={cn(
          "flex cursor-pointer items-center justify-center rounded-full border border-forest/60 bg-paper text-forest transition-colors",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
          "peer-disabled:cursor-not-allowed peer-disabled:border-transparent peer-disabled:bg-sage-50 peer-disabled:text-muted/70 peer-disabled:line-through",
          className,
          checked && checkedClassName,
        )}
      >
        {children}
      </span>
    </label>
  );
}