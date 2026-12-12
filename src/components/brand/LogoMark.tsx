import { cn } from "@/lib/cn";
import { Sparkle } from "./Sparkle";

export function LogoMark({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "grid size-[72px] place-items-center rounded-[22px] bg-forest text-white",
        className,
      )}
    >
      <Sparkle className="size-9" />
    </div>
  );
}
