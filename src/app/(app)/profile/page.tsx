"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Moon, ClipboardList, Settings, ShieldCheck, User, type LucideIcon } from "lucide-react";
import { MoodChart, moodPoints } from "@/components/profile/MoodChartCard";
import { ProfileMenu } from "@/components/layout/ProfileMenu";
import { ButtonLink } from "@/components/ui/Button";
import { Arcs } from "@/components/brand/Arcs";
import { checkInsInRange, topPatterns, useCheckIns, type TagId } from "@/lib/checkins";
import { toISODate } from "@/lib/date";
import { authStore } from "@/lib/session";
import { useSettings } from "@/lib/settings";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const tagIcon: Partial<Record<TagId, LucideIcon>> = { sleep: Moon, workload: ClipboardList };

export default function ProfilePage() {
  const auth = authStore.useValue();
  const settings = useSettings();
  const list = useCheckIns();
  const [now] = useState(() => new Date());
  if (!list) return null;

  const week = checkInsInRange(list, 7, now);
  const patterns = topPatterns(week);
  const doneToday = list.some((c) => c.date === toISODate(now));

  return (
    <main className="flex flex-col gap-6 px-5 pb-6 pt-8">
      <header className="flex items-start justify-between">
        <h1 className="text-xl font-medium leading-tight text-forest">
          {ms.profile.journey}
          <span className="block font-extrabold uppercase">{auth?.name ?? ""}.</span>
        </h1>
        <ProfileMenu />
      </header>

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#d9e8dc] to-[#a9cdb7] p-5">
        <Arcs className="absolute -right-3 -top-3 size-36 text-white/60" />
        <h2 className="relative max-w-[85%] text-2xl font-extrabold leading-tight text-forest">
          {ms.profile.heroTitle}
        </h2>
        <p className="relative mt-2 max-w-[80%] text-xs text-forest/70">{ms.profile.heroBody}</p>
        <ButtonLink href="/profile/insights" variant="white" size="sm" className="relative mt-4">
          {ms.profile.explore}
        </ButtonLink>
      </section>

      {settings.checkInReminders && !doneToday && (
        <Link
          href="/check-in"
          className="flex items-center justify-between rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]"
        >
          <span>
            <span className="block text-sm font-bold text-forest">{ms.checkin.promptTitle}</span>
            <span className="block text-xs text-muted">{ms.checkin.promptBody}</span>
          </span>
          <span className="rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white">
            {ms.checkin.promptCta}
          </span>
        </Link>
      )}

      <section aria-labelledby="feel-title">
        <h2 id="feel-title" className="font-heading text-lg font-bold">
          {ms.profile.feelingTitle}
        </h2>
        <p className="text-[11px] font-semibold text-muted">{ms.profile.feelingSub}</p>
        <div className="mt-3 rounded-2xl bg-white p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
          <MoodChart points={moodPoints(list, 7, now)} />
          <div className="mt-2 flex items-center justify-between text-[11px] text-muted">
            <span>{ms.profile.logged(week.length)}</span>
            <Link href="/profile/insights#sejarah" className="font-semibold text-forest">
              {ms.profile.viewHistory} ›
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="pattern-title">
        <h2 id="pattern-title" className="font-heading text-lg font-bold">
          {ms.profile.patternsTitle}
        </h2>
        {patterns.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{ms.profile.noPatterns}</p>
        ) : (
          <ul className="mt-3 grid grid-cols-2 gap-3">
            {patterns.map(({ tag, count }, i) => {
              const Icon = tagIcon[tag] ?? User;
              return (
                <li
                  key={tag}
                  className={cn(
                    "rounded-2xl p-4",
                    i === 0 ? "bg-sage-300 text-white" : "bg-paper text-forest shadow-[0_4px_16px_rgba(23,56,47,0.08)]",
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  <p className="mt-2 font-heading text-sm font-bold">{ms.checkin.tags[tag]}</p>
                  <p className={cn("text-[11px]", i === 0 ? "text-white/90" : "text-muted")}>
                    {ms.profile.mentioned(count)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ul className="space-y-2.5">
        {[
          { href: "/profile/account", label: ms.profile.personalInfo, Icon: User },
          { href: "/profile/care", label: ms.care.title, Icon: ClipboardList },
          { href: "/profile/privacy", label: ms.account.privacyLink, Icon: ShieldCheck },
          { href: "/profile/settings", label: ms.profile.settings, Icon: Settings },
        ].map(({ href, label, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex items-center justify-between rounded-xl bg-paper px-4 py-3.5 text-sm font-semibold shadow-[0_2px_10px_rgba(23,56,47,0.06)]"
            >
              <span className="flex items-center gap-3">
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </span>
              <ChevronRight className="size-5" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
