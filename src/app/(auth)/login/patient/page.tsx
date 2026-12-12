"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { LogoMark } from "@/components/brand/LogoMark";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { authStore, nameFromIdentifier, surveyStore } from "@/lib/session";
import { ms } from "@/lib/i18n/ms";

export default function PatientLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showForgot, setShowForgot] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError(ms.login.errorEmpty);
      return;
    }
    // Mock: terima sebarang input. Pengesahan sebenar menyusul di BE.
    authStore.set({
      role: "patient",
      name: nameFromIdentifier(identifier),
      identifier: identifier.trim(),
    });
    // Flow: Questionnaire done? -> tidak: isi soal selidik; ya: terus ke Hari Ini
    router.replace(surveyStore.get() ? "/today" : "/questionnaire");
  }

  return (
    <main className="flex flex-1 flex-col px-6 pb-10 pt-6">
      <BackButton fallbackHref="/welcome" />
      <form onSubmit={onSubmit} noValidate className="mt-2 flex flex-col">
        <div className="flex flex-col items-center text-center">
          <LogoMark />
          <h1 className="mt-5 text-[28px] font-extrabold text-forest">{ms.login.patientTitle}</h1>
          <p className="mt-2 text-sm text-forest/80">{ms.login.patientSubtitle}</p>
        </div>

        <div className="mt-6 space-y-4">
          <TextField
            label={ms.login.identifier}
            placeholder={ms.login.identifierPlaceholder}
            value={identifier}
            onChange={setIdentifier}
            autoComplete="username"
          />
          <TextField
            label={ms.login.password}
            type="password"
            placeholder={ms.login.passwordPlaceholder}
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-danger">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={() => setShowForgot((v) => !v)}
          aria-expanded={showForgot}
          className="mt-4 self-end text-sm font-semibold text-forest underline"
        >
          {ms.login.forgot}
        </button>
        {showForgot && <p className="mt-2 text-xs text-muted">{ms.login.forgotHelp}</p>}

        <Button type="submit" size="lg" className="mt-5 w-full">
          {ms.login.submit}
          <ArrowRight className="size-4" />
        </Button>
        <p className="mt-4 text-center text-xs text-muted">{ms.login.newHere}</p>
      </form>
    </main>
  );
}
