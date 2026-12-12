"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { LineChart } from "@/components/charts/LineChart";
import { ConsentChip, PatientNotFound } from "@/components/portal/PatientBits";
import { PatientSection } from "@/components/portal/LockedSection";
import { BackButton } from "@/components/ui/BackButton";
import { ButtonLink } from "@/components/ui/Button";
import { activeInterventions, completion, doneCount, progressState, useCare, type ProgressState } from "@/lib/care";
import { addDays, formatDateShort, formatTime, monthShort, startOfDay } from "@/lib/date";
import { getPatient, requestAccess, usePortal } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

type Tab = "overview" | "answers" | "care" | "sessions";
const TABS: Tab[] = ["overview", "answers", "care", "sessions"];
const stateTone: Record<ProgressState, { bar: string; text: string }> = {
  onTrack: { bar: "bg-forest", text: "text-brand" },
  partial: { bar: "bg-[#c9971f]", text: "text-[#8a6212]" },
  behind: { bar: "bg-[#a8452f]", text: "text-[#8f2f22]" },
};

export default function CarePlanPage() {
  const { id } = useParams<{ id: string }>();
  const portal = usePortal();
  const care = useCare();
  const [tab, setTab] = useState<Tab>("care");
  const [today] = useState(() => new Date());
  if (!portal || !care) return null;
  const p = getPatient(portal, id);
  if (!p) return <PatientNotFound />;

  const active = activeInterventions(care, p.id);
  const comp = completion(active);
  const diff = comp.pct - (care.lastWeekPct[p.id] ?? comp.pct);
  const base = startOfDay(today);
  const moodPoints = p.moods.map((value, i) => {
    const d = addDays(base, -(p.moods.length - 1 - i));
    return { label: String(d.getDate()), value, description: `${d.getDate()} ${monthShort(d)}: ${ms.checkin.moodLabels[value - 1]}` };
  });
  const sessions = portal.sessions.filter((s) => s.patientId === p.id).sort((a, b) => b.start - a.start);

  return (
    <main className="flex flex-col gap-4 px-5 pb-6 pt-6">
      <div className="flex items-center gap-2">
        <BackButton fallbackHref={`/doctor/patients/${p.id}`} />
        <ConsentChip patientId={p.id} />
      </div>
      <header>
        <h1 className="text-[28px] font-extrabold text-forest">{p.name}</h1>
        <p className="text-xs text-muted">{ms.drp.care.assigned}</p>
      </header>

      <div role="tablist" aria-label={ms.drp.care.tabsLabel} className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            id={`tab-${t}`}
            aria-selected={tab === t}
            aria-controls="tab-panel"
            onClick={() => setTab(t)}
            className={cn(
              "rounded-full border px-4 py-2 text-xs font-semibold",
              tab === t ? "border-ink bg-ink text-white" : "border-forest/60 bg-paper text-forest",
            )}
          >
            {ms.drp.care.tabs[t]}
          </button>
        ))}
      </div>

      <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="space-y-4">
        {tab === "care" && (
          <PatientSection
            title={ms.drp.care.assigned}
            allowed={p.consent.interventionProgress}
            requested={p.requested.includes("interventionProgress")}
            onRequest={() => requestAccess(p.id, "interventionProgress")}
          >
            <div className="rounded-xl bg-white p-4">
              <div className="flex items-baseline justify-between">
                <p className="text-sm font-bold">{ms.drp.care.taskCompletion}</p>
                <p className="font-heading text-lg font-extrabold text-forest">{comp.pct}%</p>
              </div>
              <div
                role="progressbar"
                aria-label={ms.drp.care.taskCompletion}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={comp.pct}
                className="mt-2 h-2 rounded-full bg-sage-100"
              >
                <div className="h-full rounded-full bg-forest" style={{ width: `${comp.pct}%` }} />
              </div>
              <p className="mt-2 text-xs text-muted">
                {ms.drp.care.tasks(comp.done, comp.total)} · {ms.drp.care.vsLast(diff)}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <h2 className="font-heading text-base font-bold">{ms.drp.care.active}</h2>
              <ButtonLink href={`/doctor/patients/${p.id}/care/new`} variant="outline" size="sm">
                {ms.drc.form.newTitle}
              </ButtonLink>
            </div>
            {active.length === 0 ? (
              <p className="mt-2 text-sm text-muted">{ms.drp.care.none}</p>
            ) : (
              <ul className="mt-2 space-y-2.5">
                {active.map((i) => {
                  const st = progressState(i);
                  const since = new Date(i.since);
                  return (
                    <li key={i.id}>
                      <Link
                        href={`/doctor/patients/${p.id}/care/${i.id}`}
                        className="block rounded-xl bg-white p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-bold">{i.title}</p>
                            <p className="text-[10px] font-bold uppercase tracking-wide text-muted">{ms.drp.care.types[i.type]}</p>
                          </div>
                          <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
                        </div>
                        <p className="mt-1 text-[11px] text-muted">
                          {ms.drp.care.freq[i.frequency]} · {ms.drp.care.since(`${since.getDate()} ${monthShort(since)}`)}
                          {i.aiCheckIn ? ` · ${ms.drp.care.aiCheckIn(i.aiCheckIn)}` : ""}
                        </p>
                        <div className="mt-2 h-1.5 rounded-full bg-sage-100">
                          <div className={cn("h-full rounded-full", stateTone[st].bar)} style={{ width: `${(doneCount(i) / 7) * 100}%` }} />
                        </div>
                        <p className={cn("mt-1 text-[11px] font-semibold", stateTone[st].text)}>
                          {ms.drp.care.daysProgress(doneCount(i), 7)} · {ms.drp.care.states[st]}
                        </p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </PatientSection>
        )}

        {tab === "overview" && (
          <PatientSection
            title={ms.drp.overview.moodTitle}
            allowed={p.consent.moodTrends}
            requested={p.requested.includes("moodTrends")}
            onRequest={() => requestAccess(p.id, "moodTrends")}
          >
            <LineChart
              points={moodPoints}
              min={1}
              max={5}
              axis={[
                { value: 5, label: ms.profile.moodAxis.good },
                { value: 3, label: ms.profile.moodAxis.okay },
                { value: 1, label: ms.profile.moodAxis.sad },
              ]}
              ariaLabel={ms.drp.overview.moodTitle}
            />
            <p className="mt-2 text-xs text-muted">
              {ms.drp.overview.meta2(p.sessionsCount, p.streak)} · {ms.drp.patients.stress} {p.stress}/10
            </p>
          </PatientSection>
        )}

        {tab === "answers" && (
          <PatientSection
            title={ms.drp.checkin.answersTitle}
            allowed={p.consent.checkIns}
            requested={p.requested.includes("checkIns")}
            onRequest={() => requestAccess(p.id, "checkIns")}
          >
            {p.checkIns.length === 0 ? (
              <p className="text-sm text-muted">{ms.drp.checkin.empty}</p>
            ) : (
              <ul className="space-y-2">
                {p.checkIns.map((c) => (
                  <li key={c.daysAgo} className="rounded-xl bg-white p-3.5">
                    <p className="text-sm font-bold">
                      {ms.checkin.moodLabels[c.mood - 1]} · {ms.insights.stressOf(c.stress)}
                    </p>
                    <p className="text-[11px] text-muted">
                      {formatDateShort(addDays(base, -c.daysAgo))} · {c.sleep}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <Link href={`/doctor/patients/${p.id}/checkin`} className="mt-3 inline-block text-xs font-bold text-brand underline">
              {ms.drp.overview.fullCheckIn}
            </Link>
          </PatientSection>
        )}

        {tab === "sessions" && (
          <section className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
            {sessions.length === 0 ? (
              <p className="text-sm text-muted">{ms.drp.care.noSessions}</p>
            ) : (
              <ul className="space-y-2">
                {sessions.map((s) => (
                  <li key={s.id} className="rounded-xl bg-white p-3.5 text-sm">
                    <p className="font-bold">
                      {formatDateShort(new Date(s.start))}, {formatTime(new Date(s.start))}
                    </p>
                    <p className="text-[11px] text-muted">
                      {ms.sessions.kind[s.kind]} · {ms.detail.mins(s.durationMin)} · {ms.portal.sessions.status[s.status]}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
