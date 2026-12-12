"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { saveDoctorProfile, useDoctorProfile } from "@/lib/doctor-profile";
import { useDoctorName } from "@/lib/portal";
import { authStore } from "@/lib/session";
import { ms } from "@/lib/i18n/ms";

export default function EditProfilePage() {
  const router = useRouter();
  const auth = authStore.useValue();
  const currentName = useDoctorName();
  const profile = useDoctorProfile();

  const [name, setName] = useState(currentName);
  const [title, setTitle] = useState(profile.title);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [clinic, setClinic] = useState(profile.clinic);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function save() {
    setSaved(false);
    if (!name.trim()) return setError(ms.dr.edit.nameRequired);
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) return setError(ms.dr.edit.emailInvalid);
    setError(null);
    if (auth) authStore.set({ ...auth, name: name.trim() });
    saveDoctorProfile({ title: title.trim() || ms.dr.profile.defaultTitle, email: email.trim(), phone: phone.trim(), clinic: clinic.trim() });
    setSaved(true);
  }

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/doctor/profile" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.dr.edit.title}</h1>
        <p className="mt-1 text-sm text-muted">{ms.dr.edit.subtitle}</p>
      </header>

      <div className="space-y-4">
        <TextField label={ms.dr.edit.displayName} value={name} onChange={setName} autoComplete="name" maxLength={40} />
        <TextField label={ms.dr.edit.proTitle} value={title} onChange={setTitle} maxLength={60} />
        <TextField
          label={ms.dr.edit.email}
          type="email"
          placeholder={ms.dr.edit.addEmail}
          value={email}
          onChange={setEmail}
          autoComplete="email"
        />
        <TextField
          label={ms.dr.edit.phone}
          type="tel"
          placeholder={ms.dr.edit.addPhone}
          value={phone}
          onChange={setPhone}
          autoComplete="tel"
        />
        <TextField label={ms.dr.edit.clinic} placeholder={ms.dr.edit.addClinic} value={clinic} onChange={setClinic} maxLength={80} />
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm font-medium text-brand">
          {ms.dr.edit.saved}
        </p>
      )}

      <div className="space-y-3">
        <Button size="lg" className="w-full" onClick={save}>
          {ms.dr.edit.save}
        </Button>
        <Button variant="outline" size="lg" className="w-full" onClick={() => router.push("/doctor/profile")}>
          {ms.dr.edit.cancel}
        </Button>
      </div>
    </main>
  );
}
