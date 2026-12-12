"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { ms } from "@/lib/i18n/ms";

export function BackButton({ fallbackHref = "/" }: { fallbackHref?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallbackHref))}
      aria-label={ms.common.back}
      className="grid size-9 place-items-center rounded-full border border-forest/60 text-forest"
    >
      <ChevronLeft className="size-4" />
    </button>
  );
}
