"use client";

import { useRouter } from "next/navigation";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { updateDoctorPrefs, useDoctorPrefs } from "@/lib/doctor-profile";
import { ms } from "@/lib/i18n/ms";

export default function DoctorPrefsPage() {
  const router = useRouter();
  const prefs = useDoctorPrefs();
  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/doctor/profile" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.dr.prefs.title}</h1>
        <p className="mt-1 text-sm text-muted">{ms.dr.prefs.subtitle}</p>
      </header>

      <div className="space-y-3">
        <Switch
          label={ms.dr.prefs.sessionReminders}
          description={ms.dr.prefs.sessionRemindersDesc}
          checked={prefs.sessionReminders}
          onChange={(v) => updateDoctorPrefs({ sessionReminders: v })}
        />
        <Switch
          label={ms.dr.prefs.aiAlerts}
          description={ms.dr.prefs.aiAlertsDesc}
          checked={prefs.aiAlerts}
          onChange={(v) => updateDoctorPrefs({ aiAlerts: v })}
        />
        <Switch
          label={ms.dr.prefs.islamic}
          description={ms.dr.prefs.islamicDesc}
          checked={prefs.islamic}
          onChange={(v) => updateDoctorPrefs({ islamic: v })}
        />
      </div>

      <div className="rounded-xl bg-sage-100 p-3.5 text-[13px]">
        <p className="font-bold text-forest">{ms.dr.prefs.patientFirstTitle}</p>
        <p className="mt-0.5 text-forest/80">{ms.dr.prefs.patientFirstBody}</p>
      </div>

      <Button size="lg" className="w-full" onClick={() => router.push("/doctor/profile")}>
        {ms.dr.prefs.done}
      </Button>
    </main>
  );
}
