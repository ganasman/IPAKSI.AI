import { FeelingMeter } from "@/components/home/FeelingMeter";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ms } from "@/lib/i18n/ms";
import type { ChatMessage } from "@/lib/chat";

/** Meter perasaan dalam chat + soalan "Mahu berjumpa ahli terapi?" (flow B). */
export function MeterMessage({
  message,
  onDismiss,
}: {
  message: Extract<ChatMessage, { kind: "meter" }>;
  onDismiss: () => void;
}) {
  return (
    <div className="ml-10 space-y-3 rounded-3xl border border-line bg-sage-50 p-3">
      <FeelingMeter score={message.score} note={message.note} />
      {message.prompt === "open" ? (
        <div>
          <p className="text-sm font-bold text-forest">{ms.chat.seeTherapist}</p>
          <div className="mt-2 flex gap-2">
            <ButtonLink href="/sessions" size="sm" className="flex-1">
              {ms.chat.seeTherapistYes}
            </ButtonLink>
            <Button variant="outline" size="sm" className="flex-1" onClick={onDismiss}>
              {ms.chat.seeTherapistNo}
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-xs text-muted">{ms.chat.declinedNote}</p>
      )}
    </div>
  );
}
