"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, X } from "lucide-react";
import { formatDistance, formatTime } from "@/lib/date";
import { useNow } from "@/lib/useNow";
import { useSettings } from "@/lib/settings";
import { useSessions } from "@/lib/mock/sessions";
import { ms } from "@/lib/i18n/ms";

/** Peringatan dalam aplikasi: 1 jam sebelum sesi disahkan bermula. */
export function SessionReminder() {
  const settings = useSettings();
  const sessions = useSessions();
  const now = useNow();
  const [dismissed, setDismissed] = useState<string[]>([]);

  const due = sessions?.find((s) => {
    const diff = s.start.getTime() - now.getTime();
    return s.status === "confirmed" && diff > 0 && diff <= 3_600_000 && !dismissed.includes(s.id);
  });
  if (!due || !settings.sessionReminders) return null;

  return (
    <div
      role="status"
      className="fixed left-1/2 top-3 z-30 flex w-[calc(100%-1.5rem)] max-w-[406px] -translate-x-1/2 items-center gap-3 rounded-2xl bg-forest px-4 py-3 text-white shadow-xl"
    >
      <Bell className="size-4 shrink-0" aria-hidden="true" />
      <p className="flex-1 text-xs leading-snug">
        {ms.reminder.text(due.doctor.name, formatTime(due.start), formatDistance(due.start.getTime() - now.getTime()))}
      </p>
      <Link href={`/sessions/${due.id}`} className="text-xs font-bold underline">
        {ms.reminder.view}
      </Link>
      <button
        type="button"
        onClick={() => setDismissed((d) => [...d, due.id])}
        aria-label={ms.reminder.dismiss}
        className="grid size-6 place-items-center"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
