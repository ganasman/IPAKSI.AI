import { cn } from "@/lib/cn";

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-paper px-4 py-3.5 shadow-[0_2px_10px_rgba(23,56,47,0.06)]">
      <div className="min-w-0">
        <p id={`sw-${label}`} className="text-sm font-bold text-forest">
          {label}
        </p>
        {description && <p className="text-xs text-muted">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`sw-${label}`}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-8 w-14 shrink-0 rounded-full transition-colors",
          checked ? "bg-forest" : "bg-line",
        )}
      >
        <span
          className={cn(
            "absolute top-1 size-6 rounded-full bg-white shadow transition-all",
            checked ? "left-7" : "left-1",
          )}
        />
      </button>
    </div>
  );
}
