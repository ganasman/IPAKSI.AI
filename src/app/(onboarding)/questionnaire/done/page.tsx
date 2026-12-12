"use client";

import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { ms } from "@/lib/i18n/ms";

export default function QuestionnaireDonePage() {
  const router = useRouter();
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center px-8 text-center">
      <div className="grid size-56 place-items-center rounded-full bg-sage-50">
        <div className="grid size-44 place-items-center rounded-full bg-sage-100">
          <div
            className="grid size-32 place-items-center rounded-full bg-gradient-to-br from-sage-300 to-sage-400 text-white"
            style={{ animation: "pop-in 0.45s ease-out both" }}
          >
            <Check className="size-14" strokeWidth={1.5} />
          </div>
        </div>
      </div>
      <h1 className="mt-8 text-[28px] font-bold tracking-tight text-forest">{ms.survey.thanksTitle}</h1>
      <p className="mt-3 max-w-[18rem] text-[13px] leading-relaxed text-muted">{ms.survey.thanksBody}</p>
      <button
        type="button"
        onClick={() => router.replace("/today")}
        className="absolute bottom-10 rounded-full px-4 py-2 text-xs font-semibold text-muted underline"
      >
        {ms.survey.continue}
      </button>
    </main>
  );
}
