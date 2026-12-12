"use client";

import { BackButton } from "@/components/ui/BackButton";
import { QuickSignInList } from "@/components/portal/QuickSignInList";
import { ms } from "@/lib/i18n/ms";

export default function DoctorSecurityPage() {
  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/doctor/profile" />
        <h1 className="mt-3 text-[28px] font-extrabold leading-tight text-forest">{ms.dr.security.title}</h1>
        <p className="mt-1 text-sm text-muted">{ms.dr.auth.setupNote}</p>
      </header>
      <QuickSignInList />
    </main>
  );
}
