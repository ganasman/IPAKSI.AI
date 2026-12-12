"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { authStore } from "@/lib/session";
import { ms } from "@/lib/i18n/ms";

export default function AccountPage() {
  const auth = authStore.useValue();
  const [name, setName] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  if (!auth) return null;

  const value = name ?? auth.name;

  function save() {
    if (!auth) return;
    if (!value.trim()) return setMessage({ ok: false, text: ms.account.nameRequired });
    authStore.set({ ...auth, name: value.trim() });
    setName(null);
    setMessage({ ok: true, text: ms.account.saved });
  }

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/profile" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.account.title}</h1>
      </header>

      <div className="space-y-4">
        <TextField label={ms.account.name} value={value} onChange={setName} autoComplete="name" maxLength={40} />
        <div>
          <p className="mb-1.5 text-sm font-semibold">{ms.account.contact}</p>
          <p className="flex h-12 items-center rounded-xl border border-line bg-sage-50 px-4 text-sm text-muted">
            {auth.identifier}
          </p>
          <p className="mt-1.5 text-xs text-muted">{ms.account.contactNote}</p>
        </div>
      </div>

      {message && (
        <p role="status" className={message.ok ? "text-sm font-medium text-brand" : "text-sm font-medium text-danger"}>
          {message.text}
        </p>
      )}
      <Button size="lg" className="w-full rounded-xl" onClick={save}>
        {ms.account.save}
      </Button>

      <Link
        href="/profile/privacy"
        className="flex items-center justify-between rounded-xl bg-paper px-4 py-3.5 text-sm font-semibold shadow-[0_2px_10px_rgba(23,56,47,0.06)]"
      >
        <span className="flex items-center gap-3">
          <ShieldCheck className="size-5" aria-hidden="true" />
          {ms.account.privacyLink}
        </span>
        <ChevronRight className="size-5" aria-hidden="true" />
      </Link>
    </main>
  );
}
