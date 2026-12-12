"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, Search } from "lucide-react";
import { LevelPill, StressBar } from "@/components/portal/PatientBits";
import { PatientAvatar } from "@/components/portal/PatientAvatar";
import { ChipRadio } from "@/components/ui/ChipRadio";
import { pendingInterventions, reviewCounts, useCare } from "@/lib/care";
import { buildNotices, usePortal, type Patient } from "@/lib/portal";
import { useNow } from "@/lib/useNow";
import { ms } from "@/lib/i18n/ms";

type Filter = "all" | "review" | "high" | "inactive";
const FILTERS: Filter[] = ["all", "review", "high", "inactive"];

const sharesNothing = (p: Patient) => !Object.values(p.consent).some(Boolean);

export default function PatientsPage() {
  const portal = usePortal();
  const care = useCare();
  const now = useNow();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  if (!portal || !care) return null;

  const counts = reviewCounts(care);
  const notices = buildNotices(portal, now, counts, pendingInterventions(care).length);
  const q = query.trim().toLowerCase();

  const visible = portal.patients
    .filter((p) => !q || p.name.toLowerCase().includes(q) || p.topic.toLowerCase().includes(q))
    .filter((p) => {
      if (filter === "review") return (counts[p.id] ?? 0) > 0;
      if (filter === "high") return p.stress >= 7;
      if (filter === "inactive") return !p.active;
      return true;
    });

  return (
    <main className="flex flex-col gap-4 px-5 pb-6 pt-8">
      <header className="flex items-start justify-between">
        <h1 className="text-[28px] font-extrabold text-forest">{ms.drp.patients.title}</h1>
        <Link
          href="/doctor/notifications"
          aria-label={ms.dr.today.notifications(notices.total)}
          className="relative grid size-10 place-items-center rounded-full border border-forest/60 text-forest"
        >
          <Bell className="size-5" aria-hidden="true" />
          {notices.total > 0 && <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full bg-danger" />}
        </Link>
      </header>

      {notices.total > 0 && (
        <Link href="/doctor/notifications" className="flex items-start gap-3 rounded-xl bg-sage-100 p-3.5 text-forest">
          <Bell className="mt-0.5 size-4" aria-hidden="true" />
          <span>
            <span className="block text-sm font-bold">{ms.drp.patients.notifCount(notices.total)}</span>
            {notices.urgent.some((n) => n.kind === "crisis") && (
              <span className="block text-xs">
                {ms.drp.patients.urgentCount(notices.urgent.filter((n) => n.kind === "crisis").length)}
              </span>
            )}
          </span>
        </Link>
      )}

      <label className="relative block">
        <span className="sr-only">{ms.drp.patients.search}</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={ms.drp.patients.search}
          className="h-12 w-full rounded-xl border border-line bg-white pl-10 pr-3 text-sm"
        />
      </label>

      <fieldset>
        <legend className="sr-only">{ms.drp.patients.filterLabel}</legend>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <ChipRadio
              key={f}
              name="patient-filter"
              value={f}
              checked={filter === f}
              onChange={() => setFilter(f)}
              className="h-9 px-4 text-xs font-semibold"
              checkedClassName="border-ink bg-ink text-white"
            >
              {ms.drp.patients.filters[f]}
              {f === "all" ? ` · ${portal.patients.length}` : ""}
            </ChipRadio>
          ))}
        </div>
      </fieldset>

      {visible.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">{ms.drp.patients.empty}</p>
      ) : (
        <ul className="space-y-3" aria-live="polite">
          {visible.map((p) => {
            const toReview = counts[p.id] ?? 0;
            const locked = sharesNothing(p);
            return (
              <li key={p.id}>
                <Link
                  href={`/doctor/patients/${p.id}`}
                  className="block rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]"
                >
                  <div className="flex items-start gap-3">
                    <PatientAvatar name={p.name} size={44} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{p.name}</p>
                      <p className="truncate text-xs text-muted">
                        {p.topic} · {p.lastActive}
                      </p>
                    </div>
                    {toReview > 0 && (
                      <span className="shrink-0 rounded-full bg-forest px-2.5 py-1 text-[10px] font-bold text-white">
                        {ms.drp.patients.toReview(toReview)}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    {locked ? (
                      <span className="rounded-full bg-meter-yellow/30 px-2.5 py-0.5 text-[10px] font-bold text-[#6b4a0d]">
                        {ms.drp.patients.noConsent}
                      </span>
                    ) : (
                      <LevelPill stress={p.stress} />
                    )}
                  </div>
                  {!locked && (
                    <div className="mt-3">
                      <StressBar stress={p.stress} />
                    </div>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
