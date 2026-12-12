"use client";

import { useState } from "react";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Switch } from "@/components/ui/Switch";
import { wipeAllData } from "@/lib/data";
import { updateSettings, useSettings } from "@/lib/settings";
import { ms } from "@/lib/i18n/ms";

export default function SettingsPage() {
  const settings = useSettings();
  const [confirm, setConfirm] = useState(false);

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/profile" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.settings.title}</h1>
      </header>

      <div className="space-y-3">
        <Switch
          label={ms.settings.sessionReminders}
          description={ms.settings.sessionRemindersDesc}
          checked={settings.sessionReminders}
          onChange={(v) => updateSettings({ sessionReminders: v })}
        />
        <Switch
          label={ms.settings.checkInReminders}
          description={ms.settings.checkInRemindersDesc}
          checked={settings.checkInReminders}
          onChange={(v) => updateSettings({ checkInReminders: v })}
        />
        <Switch
          label={ms.settings.prayerTimes}
          description={ms.settings.prayerTimesDesc}
          checked={settings.showPrayerTimes}
          onChange={(v) => updateSettings({ showPrayerTimes: v })}
        />
      </div>

      <dl className="space-y-2 rounded-xl bg-paper p-4 text-sm shadow-[0_2px_10px_rgba(23,56,47,0.06)]">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{ms.settings.language}</dt>
          <dd className="text-right font-semibold">{ms.settings.languageValue}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{ms.settings.timezone}</dt>
          <dd className="text-right font-semibold">{ms.settings.timezoneValue}</dd>
        </div>
      </dl>

      <section aria-labelledby="demo-title" className="rounded-xl border border-danger/30 p-4">
        <h2 id="demo-title" className="text-sm font-bold text-forest">
          {ms.settings.dangerZone}
        </h2>
        <p className="mt-1 text-xs text-muted">{ms.settings.resetDesc}</p>
        <Button variant="outline" size="sm" className="mt-3 border-danger/60 text-danger" onClick={() => setConfirm(true)}>
          {ms.settings.reset}
        </Button>
      </section>

      {confirm && (
        <Dialog
          title={ms.settings.resetTitle}
          onClose={() => setConfirm(false)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setConfirm(false)}>
                {ms.settings.cancel}
              </Button>
              <Button size="sm" className="bg-danger hover:bg-danger/90" onClick={wipeAllData}>
                {ms.settings.resetConfirm}
              </Button>
            </>
          }
        >
          {ms.settings.resetBody}
        </Dialog>
      )}
    </main>
  );
}
