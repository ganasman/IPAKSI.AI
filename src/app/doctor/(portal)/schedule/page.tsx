"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { RequestRow } from "@/components/portal/RequestRow";
import { PatientAvatar } from "@/components/portal/PatientAvatar";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Switch } from "@/components/ui/Switch";
import {
  addDays, dayLong, dayShort, formatDateLong, formatTime, isSameDay, monthLong, monthShort, parseISODate, startOfDay, toISODate,
} from "@/lib/date";
import {
  addOpenSlot, getPatient, openSlotsOf, pendingRequests, removeOpenSlot, setOnline, upcomingSessions, usePortal,
} from "@/lib/portal";
import { useNow } from "@/lib/useNow";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

export default function SchedulePage() {
  const portal = usePortal();
  const now = useNow();
  const [selected, setSelected] = useState(() => startOfDay(new Date()));
  const [adding, setAdding] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState<string | null>(null);
  if (!portal) return null;

  const weekStart = addDays(selected, -selected.getDay());
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const nextId = upcomingSessions(portal, now)[0]?.id;

  type Row =
    | { kind: "session"; at: number; id: string }
    | { kind: "slot"; at: number };
  const rows: Row[] = [
    ...portal.sessions
      .filter((s) => isSameDay(new Date(s.start), selected) && (s.status === "confirmed" || s.status === "completed"))
      .map((s): Row => ({ kind: "session", at: s.start, id: s.id })),
    ...openSlotsOf(portal)
      .filter((t) => isSameDay(new Date(t), selected))
      .map((t): Row => ({ kind: "slot", at: t })),
  ].sort((a, b) => a.at - b.at);

  const requests = pendingRequests(portal);
  const heading = isSameDay(selected, now)
    ? `${ms.drc.schedule.today}, ${selected.getDate()} ${monthShort(selected)}`
    : `${dayLong(selected)}, ${selected.getDate()} ${monthShort(selected)}`;

  function openAdd() {
    setDate(toISODate(selected));
    setTime("");
    setError(null);
    setAdding(true);
  }

  function confirmAdd() {
    const d = parseISODate(date);
    if (!d || !time) return setError(ms.drc.schedule.slotNeeds);
    const [h, m] = time.split(":").map(Number);
    d.setHours(h, m, 0, 0);
    if (d.getTime() <= Date.now()) return setError(ms.drc.schedule.slotPast);
    if (openSlotsOf(portal!).includes(d.getTime())) return setError(ms.drc.schedule.slotExists);
    addOpenSlot(d.getTime());
    setSelected(startOfDay(d));
    setAdding(false);
  }

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-8">
      <header className="flex items-center justify-between">
        <h1 className="text-[28px] font-extrabold text-forest">{ms.drc.schedule.title}</h1>
        <button
          type="button"
          onClick={openAdd}
          aria-label={ms.drc.schedule.add}
          className="grid size-10 place-items-center rounded-full bg-ink text-white"
        >
          <Plus className="size-5" aria-hidden="true" />
        </button>
      </header>

      <section aria-label={ms.drc.schedule.weekLabel} className="rounded-2xl bg-gradient-to-br from-sage-100 to-sage-200/70 p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSelected(addDays(selected, -7))}
            aria-label={ms.drc.schedule.prevWeek}
            className="grid size-8 place-items-center rounded-full"
          >
            <ChevronLeft className="size-4" />
          </button>
          <h2 className="text-sm font-bold text-forest" aria-live="polite">
            {monthLong(weekStart)} {weekStart.getFullYear()}
          </h2>
          <button
            type="button"
            onClick={() => setSelected(addDays(selected, 7))}
            aria-label={ms.drc.schedule.nextWeek}
            className="grid size-8 place-items-center rounded-full"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
        <ul className="grid grid-cols-7 gap-1.5">
          {week.map((d) => {
            const on = isSameDay(d, selected);
            const has = portal.sessions.some(
              (s) => isSameDay(new Date(s.start), d) && (s.status === "confirmed" || s.status === "completed"),
            );
            return (
              <li key={d.getTime()}>
                <button
                  type="button"
                  onClick={() => setSelected(d)}
                  aria-pressed={on}
                  aria-label={`${formatDateLong(d)}${has ? ", ada sesi" : ""}`}
                  className={cn(
                    "flex w-full flex-col items-center gap-0.5 rounded-xl py-2",
                    on ? "bg-ink text-white" : "bg-paper text-forest",
                  )}
                >
                  <span className="text-[9px] font-semibold">{dayShort(d)}</span>
                  <span className="font-heading text-base font-bold leading-none">{d.getDate()}</span>
                  <span aria-hidden="true" className={cn("size-1 rounded-full", has ? (on ? "bg-white" : "bg-forest") : "bg-transparent")} />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <Switch
        label={ms.drc.schedule.openBookings}
        description={portal.online ? ms.drc.schedule.openBookingsOn : ms.drc.schedule.openBookingsOff}
        checked={portal.online}
        onChange={setOnline}
      />

      <section aria-labelledby="day-title">
        <h2 id="day-title" className="font-heading text-lg font-bold">
          {heading}
        </h2>
        {rows.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{ms.drc.schedule.empty}</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {rows.map((r) => {
              if (r.kind === "slot") {
                const t = formatTime(new Date(r.at));
                return (
                  <li key={`slot-${r.at}`} className="flex items-center gap-3 rounded-2xl border border-dashed border-forest/40 p-3.5">
                    <span className="w-16 shrink-0 text-xs font-semibold">{t}</span>
                    <span className="flex-1 text-sm font-bold">{ms.drc.schedule.openSlot}</span>
                    <button
                      type="button"
                      onClick={() => removeOpenSlot(r.at)}
                      aria-label={ms.drc.schedule.removeSlot(t)}
                      className="grid size-8 place-items-center rounded-full text-muted"
                    >
                      <X className="size-4" />
                    </button>
                  </li>
                );
              }
              const s = portal.sessions.find((x) => x.id === r.id)!;
              const patient = getPatient(portal, s.patientId);
              if (!patient) return null;
              const label = s.status === "completed" ? ms.drc.schedule.status.completed : s.id === nextId ? ms.drc.schedule.status.upNext : ms.drc.schedule.status.scheduled;
              return (
                <li key={s.id}>
                  <Link
                    href={`/doctor/patients/${patient.id}`}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl p-3.5 shadow-[0_4px_16px_rgba(23,56,47,0.08)]",
                      s.id === nextId ? "bg-sage-100" : "bg-paper",
                    )}
                  >
                    <span className="w-16 shrink-0 text-xs font-semibold">{formatTime(new Date(s.start))}</span>
                    <PatientAvatar name={patient.name} size={32} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">{patient.name}</span>
                      <span className="block text-[11px] text-muted">
                        {ms.sessions.kindShort[s.kind]} · {ms.detail.mins(s.durationMin)}
                      </span>
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold text-forest">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="req-title">
        <h2 id="req-title" className="font-heading text-lg font-bold">
          {ms.drc.schedule.requests}
        </h2>
        {requests.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{ms.drc.schedule.noRequests}</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {requests.map((s) => {
              const patient = getPatient(portal, s.patientId);
              return patient ? <RequestRow key={s.id} session={s} patient={patient} /> : null;
            })}
          </ul>
        )}
      </section>

      {adding && (
        <Dialog
          title={ms.drc.schedule.addTitle}
          onClose={() => setAdding(false)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setAdding(false)}>
                {ms.drc.schedule.cancel}
              </Button>
              <Button size="sm" onClick={confirmAdd}>
                {ms.drc.schedule.addConfirm}
              </Button>
            </>
          }
        >
          <div className="space-y-3 text-ink">
            <div>
              <label htmlFor="slot-date" className="text-xs font-semibold">
                {ms.drc.schedule.date}
              </label>
              <input
                id="slot-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="slot-time" className="text-xs font-semibold">
                {ms.drc.schedule.time}
              </label>
              <input
                id="slot-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm"
              />
            </div>
            {error && (
              <p role="alert" className="text-xs font-medium text-danger">
                {error}
              </p>
            )}
          </div>
        </Dialog>
      )}
    </main>
  );
}
