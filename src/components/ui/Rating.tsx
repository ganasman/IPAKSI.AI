import { Star } from "lucide-react";
import { ms } from "@/lib/i18n/ms";

export function Rating({ value }: { value: number }) {
  const text = value.toFixed(1);
  return (
    <span className="inline-flex items-center gap-0.5 text-[10px] text-muted" aria-label={ms.sessions.rating(text)}>
      <Star className="size-3 fill-[#f5c518] text-[#f5c518]" aria-hidden="true" />
      {text}
    </span>
  );
}
