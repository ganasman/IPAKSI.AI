"use client";

import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { BackButton } from "@/components/ui/BackButton";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { ms } from "@/lib/i18n/ms";

export default function DoctorForgotPage() {
  const [value, setValue] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim()) return setError(ms.dr.auth.forgotRequired);
    setError(null);
    setSent(true);
  }

  if (sent) {
    return (
      <main className="flex flex-1 flex-col px-6 pb-10 pt-12">
        <span className="grid size-14 place-items-center rounded-2xl bg-forest text-white">
          <Check className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-[28px] font-extrabold text-forest">{ms.dr.auth.sentTitle}</h1>
        <p role="status" className="mt-2 text-sm text-forest/80">
          {ms.dr.auth.sentBody}
        </p>
        <p className="mt-4 rounded-xl bg-sage-100 p-3.5 text-xs text-forest">{ms.dr.auth.forgotDemo}</p>
        <ButtonLink href="/login/doctor" size="lg" className="mt-6 w-full">
          {ms.dr.auth.backToSignIn}
        </ButtonLink>
        <Button
          variant="outline"
          size="lg"
          className="mt-3 w-full"
          onClick={() => {
            setSent(false);
            setValue("");
          }}
        >
          {ms.dr.auth.tryAnother}
        </Button>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col px-6 pb-10 pt-6">
      <BackButton fallbackHref="/login/doctor" />
      <form onSubmit={onSubmit} noValidate className="mt-4 flex flex-col">
        <h1 className="text-[28px] font-extrabold text-forest">{ms.dr.auth.forgotTitle}</h1>
        <p className="mt-2 text-sm text-forest/80">{ms.dr.auth.forgotBody}</p>
        <div className="mt-5">
          <TextField
            label={ms.dr.auth.forgotLabel}
            placeholder={ms.dr.auth.forgotPlaceholder}
            value={value}
            onChange={setValue}
            autoComplete="username"
          />
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-danger">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="mt-5 w-full">
          {ms.dr.auth.forgotSubmit}
        </Button>
        <p className="mt-4 rounded-xl bg-sage-100 p-3.5 text-xs text-forest">{ms.dr.auth.forgotDemo}</p>
      </form>
    </main>
  );
}
