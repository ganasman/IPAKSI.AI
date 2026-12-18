import { Target } from "lucide-react";
import { ms } from "@/lib/i18n/ms";

/** Cadangan fokus sesi daripada IPAKSI.AI (mock). */
export function SessionFocusCard() {
  return (
    <section aria-labelledby="focus-title">
      <h2 id="focus-title" className="font-heading text-lg font-bold">
        {ms.sessions.focusTitle}
      </h2>
      <div className="mt-2.5 rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
        <h3 className="flex items-center gap-2 text-base font-semibold text-forest">
          <Target className="size-5 text-brand" aria-hidden="true" />
          {ms.sessions.focusHeading}
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">{ms.sessions.focusBody}</p>
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {ms.sessions.focusTags.map((tag) => (
          <li key={tag} className="rounded-full bg-sage-100 px-3 py-1.5 text-[11px] font-semibold text-forest">
            {tag}
          </li>
        ))}
      </ul>
    </section>
  );
}
