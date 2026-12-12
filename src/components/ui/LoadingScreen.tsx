import { Sparkle } from "@/components/brand/Sparkle";
import { ms } from "@/lib/i18n/ms";

export function LoadingScreen() {
  return (
    <div role="status" className="grid flex-1 place-items-center text-brand">
      <div className="flex flex-col items-center gap-3">
        <Sparkle className="size-8 animate-pulse" />
        <span className="text-sm text-muted">{ms.common.loading}</span>
      </div>
    </div>
  );
}
