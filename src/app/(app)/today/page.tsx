"use client";

import { useState } from "react";
import Link from "next/link";
import { CalmTiles } from "@/components/home/CalmTiles";
import { PrayerCard } from "@/components/home/PrayerCard";
import { DzikirCard } from "@/components/home/DzikirCard";
import { FeelingMeter } from "@/components/home/FeelingMeter";
import { HeroCard } from "@/components/home/HeroCard";
import { SessionCard } from "@/components/home/SessionCard";
import { ProfileMenu } from "@/components/layout/ProfileMenu";
import { authStore, feelingStore } from "@/lib/session";
import { useCheckIns } from "@/lib/checkins";
import { useSettings } from "@/lib/settings";
import { toISODate } from "@/lib/date";
import { currentFeeling } from "@/lib/mock/feeling";
import { nextSession, useSessions } from "@/lib/mock/sessions";
import { ms } from "@/lib/i18n/ms";

export default function TodayPage() {
  const auth = authStore.useValue();
  const stored = feelingStore.useValue();
  const feeling = stored ?? currentFeeling;
  const [now] = useState(() => new Date());
  const settings = useSettings();
  const checkIns = useCheckIns();
  const sessions = useSessions();
  const session = nextSession(sessions, now);

  return (
    <main className="flex flex-col gap-6 px-5 pb-6 pt-8">
      <header className="flex items-start justify-between">
        <h1 className="text-xl font-medium leading-tight text-forest">
          {ms.today.greeting}
          <span className="block font-extrabold uppercase">{auth?.name ?? ""}?</span>
        </h1>
        <ProfileMenu />
      </header>

      <HeroCard />

      <section aria-labelledby="feeling-title">
        <p className="text-[11px] font-semibold text-muted">{ms.today.checkIn}</p>
        <div className="mt-0.5 flex items-baseline justify-between">
          <h2 id="feeling-title" className="text-lg font-bold">
            {ms.today.feelingTitle}
          </h2>
          <Link href="/profile/insights" className="text-xs font-bold text-brand">
            {ms.today.viewInsights}
          </Link>
        </div>
        <FeelingMeter score={feeling.score} note={feeling.note} className="mt-3" />
      </section>

      {settings.checkInReminders && checkIns && !checkIns.some((c) => c.date === toISODate(now)) && (
        <Link
          href="/check-in"
          className="flex items-center justify-between gap-3 rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]"
        >
          <span>
            <span className="block text-sm font-bold text-forest">{ms.checkin.promptTitle}</span>
            <span className="block text-xs text-muted">{ms.checkin.promptBody}</span>
          </span>
          <span className="shrink-0 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white">
            {ms.checkin.promptCta}
          </span>
        </Link>
      )}

      {settings.showPrayerTimes && <PrayerCard now={now} />}

      <DzikirCard today={now} />

      <CalmTiles />

      <section aria-labelledby="up-next-title">
        <p className="text-[11px] font-semibold text-muted">{ms.today.upNext}</p>
        <h2 id="up-next-title" className="mt-0.5 text-lg font-bold">
          {ms.today.scheduledSession}
        </h2>
        <div className="mt-3">
          {session ? (
            <SessionCard session={session} />
          ) : (
            <div className="grid h-28 place-items-center rounded-2xl bg-paper text-base font-bold shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
              {ms.today.noSession}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
