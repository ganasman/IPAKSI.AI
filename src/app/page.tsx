"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Arcs } from "@/components/brand/Arcs";
import { Sparkle } from "@/components/brand/Sparkle";
import { authStore } from "@/lib/session";
import { ms } from "@/lib/i18n/ms";

export default function SplashPage() {
  const router = useRouter();
  const auth = authStore.useValue();

  const target =
    auth === undefined ? null : auth === null ? "/welcome" : auth.role === "doctor" ? "/doctor" : "/today";

  useEffect(() => {
    if (!target) return;
    const t = setTimeout(() => router.replace(target), 1600);
    return () => clearTimeout(t);
  }, [target, router]);

  return (
    <main className="relative flex min-h-dvh flex-1 flex-col items-center justify-center overflow-hidden bg-brand text-white">
      <button
        type="button"
        onClick={() => target && router.replace(target)}
        aria-label={ms.splash.skip}
        className="absolute inset-0 z-10"
      />
      <Arcs className="absolute -left-16 -top-16 size-72 -scale-x-100 text-white/30" />
      <Arcs className="absolute -bottom-16 -right-16 size-80 -scale-y-100 text-white/30" />
      <h1 className="relative font-heading text-5xl font-semibold tracking-tight">
        IPAKSI.AI
        <Sparkle className="absolute -right-6 -top-1 size-5" />
      </h1>
      <p className="mt-1 font-heading text-lg font-light text-white/90">{ms.splash.tagline}</p>
    </main>
  );
}
