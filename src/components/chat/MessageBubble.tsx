import { Sparkle } from "@/components/brand/Sparkle";
import { cn } from "@/lib/cn";
import type { ChatMessage } from "@/lib/chat";

export function MessageBubble({
  message,
  initial,
}: {
  message: Extract<ChatMessage, { kind: "text" }>;
  initial: string;
}) {
  const mine = message.role === "user";
  return (
    <div className={cn("flex items-end gap-2", mine && "flex-row-reverse")}>
      <div
        aria-hidden="true"
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold",
          mine ? "border border-line bg-white text-ink" : "bg-brand text-white",
        )}
      >
        {mine ? initial : <Sparkle className="size-3.5" />}
      </div>
      <p
        className={cn(
          "max-w-[78%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          mine ? "rounded-br-md bg-sage-100 text-forest" : "rounded-bl-md border border-line bg-white",
        )}
      >
        <span className="sr-only">{mine ? "Anda: " : "IPAKSI.AI: "}</span>
        {message.text}
      </p>
    </div>
  );
}

export function TypingBubble({ label }: { label: string }) {
  return (
    <div className="flex items-end gap-2" role="status" aria-label={label}>
      <div aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-brand text-white">
        <Sparkle className="size-3.5" />
      </div>
      <div className="flex gap-1.5 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-2 animate-bounce rounded-full bg-sage-300"
            style={{ animationDelay: `${i * 140}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
