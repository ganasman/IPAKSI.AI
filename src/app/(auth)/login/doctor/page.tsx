"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import { LogoMark } from "@/components/brand/LogoMark";
import { BackButton } from "@/components/ui/BackButton";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { authStore } from "@/lib/session";
import { deviceStore, hasQuickSignIn, rememberDoctor } from "@/lib/doctor-device";
import { ms } from "@/lib/i18n/ms";

export default function DoctorLoginPage() {
  const router = useRouter();
  const device = deviceStore.useValue();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const name = username.trim();
    if (!name || !password) {
      setError(ms.login.errorEmpty);
      return;
    }
    // Mock: terima sebarang input. Pengesahan sebenar menyusul di BE.
    authStore.set({ role: "doctor", name, identifier: name });
    const dev = rememberDoctor(name);
    // Tawarkan log masuk pantas sekali sahaja pada peranti ini
    router.replace(dev.setupSeen || hasQuickSignIn(dev) ? "/doctor" : "/login/doctor/setup");
  }

  return (
    <main className="flex flex-1 flex-col px-6 pb-10 pt-6">
      <BackButton fallbackHref="/welcome" />
      <form onSubmit={onSubmit} noValidate className="mt-2 flex flex-col">
        <div className="flex flex-col items-center text-center">
          <LogoMark />
          <h1 className="mt-5 text-[28px] font-extrabold text-forest">{ms.login.doctorTitle}</h1>
          <p className="mt-2 text-sm text-forest/80">{ms.login.doctorSubtitle}</p>
        </div>

        <div className="mt-6 space-y-4">
          <TextField
            label={ms.login.username}
            placeholder={ms.login.usernamePlaceholder}
            value={username}
            onChange={setUsername}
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

        <Link href="/login/doctor/forgot" className="mt-4 self-end text-sm font-semibold text-forest underline">
          {ms.login.forgot}
        </Link>

        <Button type="submit" size="lg" className="mt-5 w-full">
          {ms.login.submit}
          <ArrowRight className="size-4" />
        </Button>

        {hasQuickSignIn(device) && device?.pin && (
          <ButtonLink href="/login/doctor/pin" variant="outline" size="lg" className="mt-3 w-full">
            <Lock className="size-4" aria-hidden="true" />
            {ms.dr.auth.quickSignIn}
          </ButtonLink>
        )}
      </form>
    </main>
  );
}
