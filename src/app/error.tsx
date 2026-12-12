"use client";

import { Mascot } from "@/components/brand/Mascot";
import { Button } from "@/components/ui/Button";
import { ms } from "@/lib/i18n/ms";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
      <Mascot className="size-28" mood="calm" />
      <h1 className="mt-2 text-2xl font-extrabold text-forest">{ms.errors.errorTitle}</h1>
      <p className="text-sm text-muted">{ms.errors.errorBody}</p>
      <Button className="mt-2" onClick={reset}>
        {ms.errors.retry}
      </Button>
      <p className="mt-4 text-xs text-muted">{ms.errors.urgent}</p>
    </main>
  );
}
