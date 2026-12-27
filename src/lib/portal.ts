"use client";

import { useEffect, useMemo } from "react";
import { createPersistedStore } from "./store";
import { authStore, feelingStore } from "./session";
import { defaultConsent, requestConsent, useAllConsent, type ConsentFlag } from "./consent";
import { doctors } from "./mock/doctors";
import { isStoredSession, setStoredSessionStart, setStoredSessionStatus, useStoredSessions } from "./mock/sessions";
import type { SessionKind } from "./mock/sessions";

const DAY = 86_400_000;

export interface PatientConsent {
  moodTrends: boolean;
  chatSummary: boolean;
  pastRecaps: boolean;
  checkIns: boolean;
  voiceNotes: boolean;
  interventionProgress: boolean;
  islamicPreference: boolean;
}
export type ConsentKey = keyof PatientConsent;

export interface Patient {
  id: string;
  name: string;
  age: number;
  /** cap masa pesakit mula */
  since: number;
  score: number;
  prevScore: number;
  /** Amaran bahaya daripada IPAKSI.AI (cap masa), jika ada */
  alertAt?: number;
  contacted?: boolean;
  phone: string;
  focus: string[];
  themes: string[];
  moods: number[];
  checkIns: { daysAgo: number; mood: number; stress: number; sleep: string }[];
  recaps: { daysAgo: number; summary: string }[];
  voiceNotes: { daysAgo: number; seconds: number }[];
  consent: PatientConsent;
  /** Akses yang telah diminta doktor */
  requested: ConsentKey[];
  occupation: string;
  /** Topik/fokus ringkas untuk senarai */
  topic: string;
  /** "Semalam", "2 jam lalu", dsb. */
  lastActive: string;
  /** Tekanan 0-10 */
  stress: number;
  /** Kenaikan tekanan dalam 3 hari terakhir */
  stressRise: number;
  missedCheckIns: number;
  /** Bilangan item menunggu semakan doktor */
  toReview: number;
  sessionsCount: number;
  streak: number;
  active: boolean;
  missedCallAt?: number;
  /** Pesakit bersetuju sesi dirakam (REC + sorotan transkrip) */
  recordingConsent?: boolean;
}

export type PortalStatus = "pending" | "confirmed" | "declined" | "completed";

export interface SessionNotes {
  summary: string;
  topics: string[];
  goals: string[];
  privateNotes: string;
  sent: boolean;
}

export interface PortalSession {
  id: string;
  patientId: string;
  start: number;
  durationMin: number;
  kind: SessionKind;
  status: PortalStatus;
  declineReason?: string;
  notes?: SessionNotes;
  /** "Susulan", "Pesakit baharu", dsb. */
  topic?: string;
  /** Cap masa sesi sebenar bermula (pemasa) */
  startedAt?: number;
  /** Nota pantas: saat dari mula sesi */
  quickNotes?: number[];
  /** Indeks agenda yang telah selesai */
  agendaDone?: number[];
  highlights?: Highlight[];
  draftSavedAt?: number;
}

export interface Highlight {
  /** saat dari mula sesi */
  at: number;
  kind: "breakthrough" | "risk" | "progress";
  text: string;
  approved: boolean;
}

export interface AuditEvent {
  id: string;
  at: number;
  patientId: string;
  kind: "granted" | "revoked" | "requested";
  key: ConsentKey;
}

export interface ChatLine {
  id: string;
  from: "doctor" | "patient";
  text: string;
  at: number;
}

export interface PortalState {
  online: boolean;
  /** Hari bekerja, indeks 0 = Ahad */
  days: boolean[];
  patients: Patient[];
  sessions: PortalSession[];
  chats: Record<string, ChatLine[]>;
  unread: Record<string, number>;
  /** Cadangan AI yang menunggu semakan (kini diambil daripada lib/care.ts) */
  aiPending: number;
  /** Slot terbuka (cap masa mula) yang ditambah doktor */
  openSlots?: number[];
  audit?: AuditEvent[];
  /** Data sesi doktor untuk tempahan dari aplikasi pasien (pemasa, nota, sorotan) */
  appExtras?: Record<string, Partial<PortalSession>>;
}

const store = createPersistedStore<PortalState>("therapai:portal-v2");
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
const none: PatientConsent = {
  moodTrends: false, chatSummary: false, pastRecaps: false, checkIns: false, voiceNotes: false,
  interventionProgress: false, islamicPreference: false,
};
const all: PatientConsent = {
  moodTrends: true, chatSummary: true, pastRecaps: true, checkIns: true, voiceNotes: true,
  interventionProgress: true, islamicPreference: true,
};

function seed(now = Date.now()): PortalState {
  const at = (days: number, h: number, m: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(h, m, 0, 0);
    return d.getTime();
  };
  type Base = Pick<Patient, "id" | "name" | "age" | "occupation" | "topic" | "lastActive" | "stress"> & Partial<Patient>;
  const mk = (p: Base): Patient => ({
    since: now - 90 * DAY,
    score: p.stress * 10,
    prevScore: p.stress * 10 - (p.stressRise ?? 0) * 10,
    phone: "012-000 0000",
    focus: [],
    themes: [],
    moods: [3, 3, 3, 3, 3, 3, 3],
    checkIns: [],
    recaps: [],
    voiceNotes: [],
    consent: { ...none },
    requested: [],
    stressRise: 0,
    missedCheckIns: 0,
    toReview: 0,
    sessionsCount: 0,
    streak: 0,
    active: true,
    ...p,
  });
  const patients: Patient[] = [
    mk({
      id: "amina", name: "Amina Hassan", age: 21, occupation: "Pelajar", since: now - 110 * DAY,
      topic: "Tekanan peperiksaan", lastActive: "Semalam", stress: 8, stressRise: 3, toReview: 2,
      sessionsCount: 12, streak: 41, phone: "012-000 0001",
      focus: ["Peperiksaan", "Tidur"], themes: ["Tekanan peperiksaan", "Sukar tidur"],
      moods: [3, 3, 2, 2, 2, 1, 2],
      checkIns: [
        { daysAgo: 0, mood: 2, stress: 4, sleep: "Kurang 5 jam" },
        { daysAgo: 1, mood: 3, stress: 4, sleep: "5–6 jam" },
      ],
      recaps: [{ daysAgo: 7, summary: "Membincangkan perbandingan diri dan tekanan peperiksaan." }],
      voiceNotes: [{ daysAgo: 2, seconds: 64 }],
      consent: { ...all, pastRecaps: false },
      recordingConsent: true,
    }),
    mk({
      id: "hakim", name: "Hakim Rahman", age: 27, occupation: "Jurutera", since: now - 70 * DAY,
      topic: "Kebimbangan", lastActive: "2 jam lalu", stress: 8, toReview: 1,
      sessionsCount: 8, streak: 12, alertAt: now - 2 * 3_600_000, phone: "012-000 0002",
      focus: ["Kebimbangan", "Keresahan"], themes: ["Rasa tidak berguna", "Tekanan kerja"],
      moods: [3, 2, 2, 1, 2, 1, 1],
      consent: { ...none, moodTrends: true, chatSummary: true, checkIns: true },
      recordingConsent: true,
    }),
    mk({
      id: "meiling", name: "Mei Ling Tan", age: 34, occupation: "Guru", since: now - 150 * DAY,
      topic: "Mood rendah", lastActive: "Check-in terakhir 3 hari lalu", stress: 5, missedCheckIns: 3,
      sessionsCount: 15, streak: 0, phone: "012-000 0003",
    }),
    mk({
      id: "arjun", name: "Arjun Nair", age: 29, occupation: "Penganalisis", since: now - 300 * DAY,
      topic: "Tidur", lastActive: "Hari ini", stress: 3, sessionsCount: 20, streak: 9,
      consent: { ...all, voiceNotes: false },
      moods: [4, 3, 4, 4, 3, 4, 4],
    }),
    mk({
      id: "nurul", name: "Nurul Izzah", age: 25, occupation: "Jururawat", since: now - 60 * DAY,
      topic: "Beban kerja", lastActive: "Semalam", stress: 6, sessionsCount: 6, streak: 4,
      missedCallAt: at(0, 14, 31) < now ? at(0, 14, 31) : now - 3_600_000,
      consent: { ...none, moodTrends: true, checkIns: true },
    }),
    mk({
      id: "daniel", name: "Daniel Lim", age: 31, occupation: "Penjawat awam", since: now,
      topic: "Pesakit baharu", lastActive: "Belum aktif", stress: 4, sessionsCount: 0,
    }),
    mk({
      id: "sarah", name: "Sarah Abdullah", age: 38, occupation: "Suri rumah", since: now - 200 * DAY,
      topic: "Duka cita", lastActive: "3 minggu lalu", stress: 4, sessionsCount: 10, active: false,
    }),
    mk({
      id: "hafiz", name: "Hafiz Omar", age: 23, occupation: "Pelajar", since: now - 25 * DAY,
      topic: "Keresahan sosial", lastActive: "5 hari lalu", stress: 2, sessionsCount: 3, streak: 2,
      consent: { ...all, voiceNotes: false },
    }),
  ];
  const s = (
    id: string, patientId: string, start: number, durationMin: number, kind: SessionKind,
    status: PortalStatus, topic: string,
  ): PortalSession => ({ id, patientId, start, durationMin, kind, status, topic });
  const sessions: PortalSession[] = [
    s("d1", "arjun", at(0, 13, 0), 45, "voice", "completed", "Susulan"),
    s("d2", "amina", at(0, 14, 30), 50, "video", "confirmed", "Susulan"),
    s("d3", "hakim", at(0, 15, 30), 45, "inPerson", "confirmed", "Susulan"),
    s("d4", "nurul", at(0, 17, 0), 45, "video", "confirmed", "Susulan"),
    s("d5", "hafiz", at(1, 10, 30), 50, "video", "confirmed", "Susulan"),
    s("r1", "daniel", at(2, 16, 0), 50, "voice", "pending", "Pesakit baharu"),
  ];
  return {
    online: true,
    days: [false, true, true, true, true, true, false],
    patients,
    sessions,
    chats: {
      amina: [{ id: uid(), from: "patient", text: "Salam doktor, boleh kita bincang tentang tidur saya nanti?", at: now - 40 * 60_000 }],
    },
    unread: { amina: 1 },
    aiPending: 3,
    openSlots: [at(0, 18, 30), at(1, 12, 0)],
    audit: patients
      .flatMap((p, pi) =>
        (Object.keys(p.consent) as ConsentKey[])
          .filter((k) => p.consent[k])
          .map((k, ki): AuditEvent => ({
            id: uid(), at: now - Math.round((pi * 2 + ki + 1) * 0.7 * DAY), patientId: p.id, kind: "granted", key: k,
          })),
      )
      .sort((a, b) => b.at - a.at),
  };
}

function mutate(fn: (s: PortalState) => PortalState) {
  store.set(fn(store.get() ?? seed()));
}

/** Padankan nama pengguna doktor dengan senarai doktor aplikasi (lalai: Dr. Faiz). */
export function doctorIdFromName(name: string | undefined) {
  const n = (name ?? "").toLowerCase().replace(/^dr\.?\s*/, "").trim();
  return doctors.find((d) => d.id === n || d.name.toLowerCase().replace(/^dr\.?\s*/, "") === n)?.id ?? "faiz";
}

/** Keadaan portal ditambah tempahan daripada aplikasi pasien untuk doktor ini. */
export function usePortal(): PortalState | null {
  const stored = store.useValue();
  const auth = authStore.useValue();
  const app = useStoredSessions();
  const consentAll = useAllConsent();
  const feeling = feelingStore.useValue();
  useEffect(() => {
    if (stored === null) store.set(seed());
  }, [stored]);

  const doctorId = doctorIdFromName(auth?.name);
  return useMemo(() => {
    if (!stored) return null;
    const mine = (app ?? []).filter((x) => x.doctorId === doctorId && x.status !== "cancelled");
    if (mine.length === 0) return stored;

    const c = { ...defaultConsent, ...(consentAll?.[doctorId] ?? {}) };
    const name = [...mine].reverse().find((x) => x.patientName)?.patientName ?? "Pesakit";
    const stress = feeling ? Math.round(feeling.score / 10) : 4;
    const me: Patient = {
      id: "me",
      name: name.charAt(0).toUpperCase() + name.slice(1),
      age: 0,
      occupation: "Pengguna aplikasi",
      since: Math.min(...mine.map((x) => x.requestedAt)),
      score: stress * 10,
      prevScore: stress * 10,
      phone: "",
      focus: [],
      themes: [],
      moods: [3, 3, 3, 3, 3, 3, 3],
      checkIns: [],
      recaps: [],
      voiceNotes: [],
      consent: {
        moodTrends: !!c.moodTrends,
        chatSummary: !!c.chatSummary,
        pastRecaps: !!c.pastRecaps,
        checkIns: !!c.checkIns,
        voiceNotes: c.voiceNotes === "allowed",
        interventionProgress: !!c.interventionProgress,
        islamicPreference: !!c.islamicPreference,
      },
      requested: c.requested as ConsentKey[],
      topic: "Pesakit aplikasi",
      lastActive: "Aktif",
      stress,
      stressRise: 0,
      missedCheckIns: 0,
      toReview: 0,
      sessionsCount: mine.filter((x) => x.status === "completed").length,
      streak: 0,
      active: true,
    };
    const sessions: PortalSession[] = mine.map((x) => ({
      id: x.id,
      patientId: "me",
      start: x.start,
      durationMin: x.durationMin,
      kind: x.kind,
      status: x.status as PortalStatus,
      topic: x.status === "pending" ? "Permintaan pesakit" : undefined,
      ...(stored.appExtras?.[x.id] ?? {}),
    }));
    return { ...stored, patients: [...stored.patients, me], sessions: [...stored.sessions, ...sessions] };
  }, [stored, app, consentAll, feeling, doctorId]);
}

export const getPatient = (s: PortalState, id: string) => s.patients.find((p) => p.id === id);

export function doctorDisplayName(name: string | undefined) {
  const raw = (name ?? "").trim();
  // Buang awalan gelaran: dr / doktor / dokter / doctor, diikuti titik, spasi, "_" atau "-".
  // Tanpa pemisah (cth. "draman", "doktoran") bukan awalan.
  const rest = raw.replace(/^(?:dr|doktor|dokter|doctor)(?:\.\s*|[\s_-]+)/i, "").trim();
  if (!rest || /^(?:dr|doktor|dokter|doctor)\.?$/i.test(raw)) return "Doktor";
  const titled = rest.replace(/(^|\s)(\S)/g, (_, sp, ch) => sp + ch.toUpperCase());
  return `Dr. ${titled}`;
}

export function useDoctorName() {
  return doctorDisplayName(authStore.useValue()?.name);
}

/* ---------- Tindakan ---------- */

export function setOnline(online: boolean) {
  mutate((s) => ({ ...s, online }));
}
export function toggleDay(index: number) {
  mutate((s) => ({ ...s, days: s.days.map((d, i) => (i === index ? !d : d)) }));
}
export function acceptRequest(id: string) {
  if (isStoredSession(id)) return setStoredSessionStatus(id, "confirmed");
  mutate((s) => ({ ...s, sessions: s.sessions.map((x) => (x.id === id && x.status === "pending" ? { ...x, status: "confirmed" } : x)) }));
}
export function declineRequest(id: string, reason: string) {
  if (isStoredSession(id)) return setStoredSessionStatus(id, "declined");
  mutate((s) => ({
    ...s,
    sessions: s.sessions.map((x) => (x.id === id && x.status === "pending" ? { ...x, status: "declined", declineReason: reason } : x)),
  }));
}
export function completeSession(id: string) {
  if (isStoredSession(id)) return setStoredSessionStatus(id, "completed");
  mutate((s) => ({ ...s, sessions: s.sessions.map((x) => (x.id === id && x.status === "confirmed" ? { ...x, status: "completed" } : x)) }));
}
export function saveNotes(id: string, notes: SessionNotes) {
  patchSession(id, (x) => ({ ...x, notes }));
}
export function markContacted(patientId: string) {
  mutate((s) => ({ ...s, patients: s.patients.map((p) => (p.id === patientId ? { ...p, contacted: true } : p)) }));
}
export function requestAccess(patientId: string, key: ConsentKey) {
  if (patientId === "me") {
    // Pesakit aplikasi: permintaan dihantar ke skrin perkongsiannya
    if (key !== "voiceNotes") requestConsent(doctorIdFromName(authStore.get()?.name), key as ConsentFlag);
    mutate((s) => ({ ...s, audit: [{ id: uid(), at: Date.now(), patientId, kind: "requested" as const, key }, ...(s.audit ?? [])] }));
    return;
  }
  mutate((s) => {
    const p = s.patients.find((x) => x.id === patientId);
    if (!p || p.requested.includes(key)) return s;
    return {
      ...s,
      patients: s.patients.map((x) => (x.id === patientId ? { ...x, requested: [...x.requested, key] } : x)),
      audit: [{ id: uid(), at: Date.now(), patientId, kind: "requested" as const, key }, ...(s.audit ?? [])],
    };
  });
}
export function markRead(patientId: string) {
  const cur = store.get();
  if (!cur || !cur.unread[patientId]) return;
  store.set({ ...cur, unread: { ...cur.unread, [patientId]: 0 } });
}
export function sendDoctorMessage(patientId: string, text: string) {
  mutate((s) => ({
    ...s,
    chats: { ...s.chats, [patientId]: [...(s.chats[patientId] ?? []), { id: uid(), from: "doctor", text, at: Date.now() }] },
  }));
}

/* ---------- Pemilih ---------- */

export const JOIN_EARLY_MS = 15 * 60_000;

export function canStart(session: PortalSession, now: Date) {
  const end = session.start + session.durationMin * 60_000;
  return session.status === "confirmed" && session.kind !== "inPerson" && now.getTime() >= session.start - JOIN_EARLY_MS && now.getTime() <= end;
}

export const sessionEnd = (s: PortalSession) => s.start + s.durationMin * 60_000;

/** Sesi disahkan yang belum tamat, paling awal dahulu. */
export function upcomingSessions(s: PortalState, now: Date) {
  return s.sessions
    .filter((x) => x.status === "confirmed" && sessionEnd(x) > now.getTime())
    .sort((a, b) => a.start - b.start);
}

/** Sesi selesai, atau sesi disahkan yang sudah tamat tanpa ditandakan. */
export function doneSessions(s: PortalState, now: Date) {
  return s.sessions
    .filter((x) => x.status === "completed" || (x.status === "confirmed" && sessionEnd(x) <= now.getTime()))
    .sort((a, b) => b.start - a.start);
}

export function pendingRequests(s: PortalState) {
  return s.sessions.filter((x) => x.status === "pending").sort((a, b) => a.start - b.start);
}

export function unreadTotal(s: PortalState) {
  return Object.values(s.unread).reduce((a, b) => a + b, 0);
}

/* ---------- Perhatian & ringkasan (Hari Ini) ---------- */

export type Attention =
  | { kind: "crisis" }
  | { kind: "rising"; stress: number; rise: number }
  | { kind: "missed"; count: number };

export function attentionOf(p: Patient): Attention | null {
  if (p.alertAt) return { kind: "crisis" };
  if (p.stressRise >= 3 && p.stress >= 7) return { kind: "rising", stress: p.stress, rise: p.stressRise };
  if (p.missedCheckIns >= 3) return { kind: "missed", count: p.missedCheckIns };
  return null;
}

const ORDER = { crisis: 0, rising: 1, missed: 2 } as const;
export function needsAttention(s: PortalState) {
  return s.patients
    .flatMap((p) => {
      const a = attentionOf(p);
      return a ? [{ patient: p, attention: a }] : [];
    })
    .sort((x, y) => ORDER[x.attention.kind] - ORDER[y.attention.kind]);
}

export const patientsToReview = (s: PortalState, counts: Record<string, number>) =>
  s.patients.filter((p) => (counts[p.id] ?? 0) > 0);

/* ---------- Notifikasi ---------- */

export type Notice =
  | { kind: "crisis"; patient: Patient; at: number }
  | { kind: "missedCall"; patient: Patient; at: number }
  | { kind: "checkInRequest"; patient: Patient }
  | { kind: "aiSuggestions"; count: number }
  | { kind: "sessionRequest"; patient: Patient; session: PortalSession }
  | { kind: "sessionSoon"; patient: Patient; session: PortalSession; minutes: number };

export function buildNotices(s: PortalState, now: Date, counts: Record<string, number>, aiPending: number) {
  const patientOf = (id: string) => s.patients.find((p) => p.id === id);
  const urgent: Notice[] = [];
  const review: Notice[] = [];
  const schedule: Notice[] = [];

  s.patients.forEach((p) => {
    if (p.alertAt && !p.contacted) urgent.push({ kind: "crisis", patient: p, at: p.alertAt });
  });
  s.patients.forEach((p) => {
    if (p.missedCallAt) urgent.push({ kind: "missedCall", patient: p, at: p.missedCallAt });
  });
  s.patients.forEach((p) => {
    if ((counts[p.id] ?? 0) > 0) review.push({ kind: "checkInRequest", patient: p });
  });
  if (aiPending > 0) review.push({ kind: "aiSuggestions", count: aiPending });

  pendingRequests(s).forEach((session) => {
    const patient = patientOf(session.patientId);
    if (patient) schedule.push({ kind: "sessionRequest", patient, session });
  });
  upcomingSessions(s, now).forEach((session) => {
    const diff = session.start - now.getTime();
    const patient = patientOf(session.patientId);
    if (patient && diff > 0 && diff <= 3_600_000) {
      schedule.push({ kind: "sessionSoon", patient, session, minutes: Math.max(1, Math.round(diff / 60_000)) });
    }
  });
  return { urgent, review, schedule, total: urgent.length + review.length + schedule.length };
}

/* ---------- Slot terbuka ---------- */

export const openSlotsOf = (s: PortalState) => s.openSlots ?? [];
export function addOpenSlot(start: number) {
  mutate((s) => ({ ...s, openSlots: [...new Set([...openSlotsOf(s), start])].sort((a, b) => a - b) }));
}
export function removeOpenSlot(start: number) {
  mutate((s) => ({ ...s, openSlots: openSlotsOf(s).filter((t) => t !== start) }));
}

/* ---------- Pelaksanaan sesi ---------- */

const patchSession = (id: string, fn: (x: PortalSession) => PortalSession) =>
  mutate((s) => {
    if (s.sessions.some((x) => x.id === id)) return { ...s, sessions: s.sessions.map((x) => (x.id === id ? fn(x) : x)) };
    if (isStoredSession(id)) {
      const cur = (s.appExtras?.[id] ?? {}) as PortalSession;
      return { ...s, appExtras: { ...s.appExtras, [id]: fn(cur) } };
    }
    return s;
  });

export const beginSession = (id: string) => patchSession(id, (x) => (x.startedAt ? x : { ...x, startedAt: Date.now() }));
export const addQuickNote = (id: string, seconds: number) =>
  patchSession(id, (x) => ({ ...x, quickNotes: [...(x.quickNotes ?? []), seconds] }));
export const toggleAgenda = (id: string, index: number) =>
  patchSession(id, (x) => {
    const cur = x.agendaDone ?? [];
    return { ...x, agendaDone: cur.includes(index) ? cur.filter((i) => i !== index) : [...cur, index] };
  });
export const setHighlights = (id: string, highlights: Highlight[]) => patchSession(id, (x) => ({ ...x, highlights }));
export const saveDraft = (id: string, notes: SessionNotes, highlights?: Highlight[]) =>
  patchSession(id, (x) => ({ ...x, notes, highlights: highlights ?? x.highlights, draftSavedAt: Date.now() }));
/** Demo (dev sahaja): jadikan sesi bermula sekarang supaya boleh dimulakan. */
export const demoStartNow = (id: string) => {
  if (isStoredSession(id)) {
    setStoredSessionStart(id, Date.now() - 60_000);
    return patchSession(id, (x) => ({ ...x, startedAt: undefined }));
  }
  patchSession(id, (x) => ({ ...x, status: "confirmed", start: Date.now() - 60_000, startedAt: undefined }));
};
export const auditOf = (s: PortalState) => s.audit ?? [];

/** Ringkasan yang telah dihantar doktor untuk sesi ini (dipaparkan pada rekap pesakit). */
export function useSentNotes(sessionId: string): SessionNotes | null {
  const s = store.useValue();
  const n = s?.appExtras?.[sessionId]?.notes ?? s?.sessions.find((x) => x.id === sessionId)?.notes;
  return n && n.sent ? n : null;
}
