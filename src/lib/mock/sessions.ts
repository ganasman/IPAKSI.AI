"use client";

import { useEffect, useMemo } from "react";
import { createPersistedStore } from "../store";
import { addDays, isSameDay, startOfDay } from "../date";
import { authStore } from "../session";
import { doctors, getDoctor, type Doctor } from "./doctors";

export type SessionKind = "video" | "voice" | "inPerson";
export type SessionStatus = "pending" | "confirmed" | "declined" | "cancelled" | "completed";

export interface StoredSession {
  id: string;
  doctorId: string;
  start: number;
  durationMin: number;
  kind: SessionKind;
  status: SessionStatus;
  requestedAt: number;
  /** Nama pesakit semasa menempah (dipaparkan kepada doktor) */
  patientName?: string;
}

export interface Session {
  id: string;
  doctor: Doctor;
  start: Date;
  end: Date;
  durationMin: number;
  kind: SessionKind;
  status: SessionStatus;
  requestedAt: number;
}

export const SESSION_DURATION_MIN = 80;
/** Masa mock sebelum doktor "menjawab" permintaan. */
const PENDING_MS = 6000;
/** Dalam mock, Dr. Esa menolak permintaan supaya aliran "ditolak -> minta semula" boleh dicuba. */
const DECLINING_DOCTOR = "esa";

const sessionsStore = createPersistedStore<StoredSession[]>("IPAKSI.AI:sessions");
const uid = () => "s" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36);

function atTime(base: Date, hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(base);
  d.setHours(h, m, 0, 0);
  return d;
}

function seedSessions(now = new Date()): StoredSession[] {
  const day = startOfDay(now);
  const mk = (id: string, doctorId: string, offset: number, kind: SessionKind, status: SessionStatus): StoredSession => ({
    id,
    doctorId,
    start: atTime(addDays(day, offset), "15:30").getTime(),
    durationMin: SESSION_DURATION_MIN,
    kind,
    status,
    requestedAt: now.getTime() - 86_400_000 * 3,
  });
  return [
    mk("s-upcoming", "faiz", 1, "video", "confirmed"),
    mk("h1", "alfie", -2, "video", "completed"),
    mk("h2", "esa", -10, "voice", "completed"),
  ];
}

function toSession(s: StoredSession): Session[] {
  const doctor = getDoctor(s.doctorId);
  if (!doctor) return [];
  const start = new Date(s.start);
  return [
    {
      id: s.id,
      doctor,
      start,
      end: new Date(s.start + s.durationMin * 60_000),
      durationMin: s.durationMin,
      kind: s.kind,
      status: s.status,
      requestedAt: s.requestedAt,
    },
  ];
}

function patch(id: string, fn: (s: StoredSession) => StoredSession) {
  const list = sessionsStore.get() ?? seedSessions();
  sessionsStore.set(list.map((s) => (s.id === id ? fn(s) : s)));
}

/** Semua sesi pengguna (null selagi belum sedia). Juga menyelesaikan permintaan yang menunggu. */
export function useSessions(): Session[] | null {
  const stored = sessionsStore.useValue();

  useEffect(() => {
    if (stored === null) sessionsStore.set(seedSessions());
  }, [stored]);

  useEffect(() => {
    if (!stored) return;
    // Jika ada doktor pada peranti ini, doktor yang memutuskan (bukan pemasa mock)
    let doctorHere = false;
    try {
      doctorHere = !!window.localStorage.getItem("IPAKSI.AI:doctor-device");
    } catch {
      // abaikan
    }
    if (doctorHere) return;
    const timers = stored
      .filter((s) => s.status === "pending")
      .map((s) =>
        setTimeout(
          () => resolvePending(s.id),
          Math.max(0, s.requestedAt + PENDING_MS - Date.now()),
        ),
      );
    return () => timers.forEach(clearTimeout);
  }, [stored]);

  return useMemo(
    () => (stored ? stored.flatMap(toSession).sort((a, b) => a.start.getTime() - b.start.getTime()) : null),
    [stored],
  );
}

export function bookSession(input: {
  doctorId: string;
  start: Date;
  kind: SessionKind;
  replaceId?: string;
}) {
  const requestedAt = Date.now();
  const list = sessionsStore.get() ?? seedSessions();
  if (input.replaceId && list.some((s) => s.id === input.replaceId)) {
    patch(input.replaceId, (s) => ({
      ...s,
      start: input.start.getTime(),
      kind: input.kind,
      status: "pending",
      requestedAt,
    }));
    return input.replaceId;
  }
  const id = uid();
  sessionsStore.set([
    ...list,
    {
      id,
      doctorId: input.doctorId,
      start: input.start.getTime(),
      durationMin: SESSION_DURATION_MIN,
      kind: input.kind,
      status: "pending",
      requestedAt,
      patientName: authStore.get()?.name,
    },
  ]);
  return id;
}

export function cancelSession(id: string) {
  patch(id, (s) => ({ ...s, status: "cancelled" }));
}

function resolvePending(id: string) {
  patch(id, (s) =>
    s.status !== "pending"
      ? s
      : { ...s, status: s.doctorId === DECLINING_DOCTOR ? "declined" : "confirmed" },
  );
}

export function completeSession(id: string) {
  patch(id, (s) => (s.status === "confirmed" ? { ...s, status: "completed" } : s));
}

/** Demo (dev sahaja): mulakan sesi dalam 2 minit supaya butang Sertai boleh dicuba. */
export function startSessionSoon(id: string) {
  patch(id, (s) => ({ ...s, status: "confirmed", start: Date.now() + 2 * 60_000 }));
}

/** Sesi akan datang yang masih aktif (menunggu atau disahkan). */
export function nextSession(sessions: Session[] | null, now = new Date()): Session | null {
  if (!sessions) return null;
  return (
    sessions.find(
      (s) => (s.status === "confirmed" || s.status === "pending") && s.end.getTime() > now.getTime(),
    ) ?? null
  );
}

export const isActive = (s: Session) => s.status === "confirmed" || s.status === "pending";

/* ---------- Ketersediaan slot (mock) ---------- */

export interface Slot {
  start: Date;
  taken: boolean;
}

function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function slotsFor(doctor: Doctor, day: Date, sessions: Session[], now = new Date()): Slot[] {
  const weekend = day.getDay() === 0 || day.getDay() === 6;
  if (doctor.weekdaysOnly && weekend) return [];
  return doctor.slotTimes
    .map((t) => atTime(day, t))
    .filter((start) => start.getTime() > now.getTime())
    .map((start) => {
      const mockTaken = hash(`${doctor.id}${start.getTime()}`) % 4 === 0;
      const mine = sessions.some(
        (s) =>
          s.doctor.id === doctor.id &&
          s.start.getTime() === start.getTime() &&
          (s.status === "pending" || s.status === "confirmed"),
      );
      return { start, taken: mockTaken || mine };
    });
}

export function firstFreeSlot(doctor: Doctor, day: Date, sessions: Session[], now = new Date()) {
  return slotsFor(doctor, day, sessions, now).find((s) => !s.taken) ?? null;
}

export function sessionsOnDay(sessions: Session[], day: Date) {
  return sessions.filter((s) => isSameDay(s.start, day));
}

export { doctors };

/* ---------- Jambatan untuk sisi doktor ---------- */

/** Semua rekod sesi mentah (untuk portal doktor). undefined = belum hydrate. */
export const useStoredSessions = () => sessionsStore.useValue();

export function setStoredSessionStatus(id: string, status: SessionStatus) {
  patch(id, (s) => ({ ...s, status }));
}
export function setStoredSessionStart(id: string, start: number) {
  patch(id, (s) => ({ ...s, start, status: "confirmed" }));
}
export const isStoredSession = (id: string) => !!sessionsStore.get()?.some((s) => s.id === id);
