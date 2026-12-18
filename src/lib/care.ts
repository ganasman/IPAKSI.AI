"use client";

import { useEffect } from "react";
import { createPersistedStore } from "./store";

const DAY = 86_400_000;

export type InterventionType = "cbt" | "breathing" | "sleep" | "journaling" | "movement" | "mindfulness" | "dua";
export type DayState = "done" | "missed" | "pending";
export type Frequency = "daily" | "3x" | "weekly";

export interface Intervention {
  id: string;
  patientId: string;
  type: InterventionType;
  title: string;
  instructions: string;
  frequency: Frequency;
  weeks: number;
  /** HH:MM */
  reminder: string;
  status: "pending" | "active" | "declined";
  source: "ai" | "doctor";
  /** Sebab AI mencadangkan (untuk tahap Semakan) */
  why: string;
  /** Ringkasan konteks AI, mis. "Tekanan 8/10 · Tidur 4j" */
  context?: string;
  since: number;
  /** 7 hari terakhir, hari ini paling akhir */
  days: DayState[];
  dua?: { arabic: string; transliteration: string; meaning: string };
  followUps: { from: "ai" | "patient"; text: string }[];
  aiCheckIn?: string;
  /** Berasal daripada cadangan AI (muncul dalam tab Semakan) */
  fromSuggestion?: boolean;
}

export interface ReviewAnswer {
  q: string;
  a: string;
  prev?: string;
  flagged?: boolean;
}

export interface CheckInReview {
  id: string;
  patientId: string;
  at: number;
  status: "pending" | "reviewed";
  crisis: boolean;
  summary: string[];
  tags: string[];
  answers: ReviewAnswer[];
  accuracy?: "accurate" | "changes";
}

export interface CareState {
  interventions: Intervention[];
  reviews: CheckInReview[];
  /** patientId -> cap masa ringkasan chatbot ditandakan disemak */
  summaryReviewed: Record<string, number>;
  /** patientId -> peratus penyelesaian minggu lepas */
  lastWeekPct: Record<string, number>;
  /** patientId -> sebab eskalasi / hubungan krisis direkodkan */
  crisisActions: Record<string, ("called" | "escalated")[]>;
  /** Audit balasan AI hari ini */
  audit: { chats: number; appropriate: number; flagged: number };
}

const store = createPersistedStore<CareState>("IPAKSI.AI:care-v1");
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);

function seed(now = Date.now()): CareState {
  const at = (daysAgo: number, h: number, m: number) => {
    const d = new Date(now - daysAgo * DAY);
    d.setHours(h, m, 0, 0);
    return d.getTime();
  };
  const base = (i: Partial<Intervention> & Pick<Intervention, "id" | "patientId" | "type" | "title" | "days">): Intervention => ({
    instructions: "",
    frequency: "daily",
    weeks: 2,
    reminder: "20:30",
    status: "active",
    source: "ai",
    why: "",
    since: now - 5 * DAY,
    followUps: [],
    ...i,
  });
  const interventions: Intervention[] = [
    base({
      id: "i1", patientId: "amina", type: "dua", title: "Zikir petang sebelum tidur", reminder: "21:00",
      since: at(23, 21, 0), source: "doctor", aiCheckIn: "9.30 mlm",
      days: ["done", "done", "done", "done", "done", "missed", "pending"],
      instructions: "Baca perlahan-lahan sebelum tidur dan hayati maknanya.",
      why: "Pesakit bersetuju dengan sokongan Islamik pada 12 Nov. Dipadankan dengan rutin menenangkan sebelum tidur. Diluluskan klinisi.",
      dua: {
        arabic: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
        transliteration: "Astaghfirullāh wa atūbu ilayh",
        meaning: "Aku memohon keampunan Allah dan bertaubat kepada-Nya.",
      },
      followUps: [
        { from: "ai", text: "Adakah anda berjaya membaca zikir petang tadi?" },
        { from: "patient", text: "Ya, rasa lebih tenang sebelum tidur." },
      ],
    }),
    base({
      id: "i2", patientId: "amina", type: "journaling", title: "Jurnal syukur 3 baris", reminder: "20:30",
      since: at(21, 20, 30), aiCheckIn: "8.45 mlm",
      days: ["done", "missed", "done", "missed", "missed", "done", "pending"],
      instructions: "Tulis 3 perkara yang anda syukuri hari ini, sekecil mana pun.",
      why: "Cadangan AI diluluskan pada 20 Nov untuk mengimbangi pemikiran perbandingan diri.",
    }),
    base({
      id: "i3", patientId: "amina", type: "mindfulness", title: "Imbasan badan 10 minit", reminder: "23:15",
      since: at(22, 23, 15), aiCheckIn: "11.00 mlm",
      days: ["missed", "missed", "done", "missed", "missed", "missed", "pending"],
      instructions: "Baring selesa dan alihkan perhatian dari kepala ke kaki secara perlahan.",
      why: "Dicadangkan untuk membantu tidur selepas 3 malam tidur kurang 5 jam.",
    }),
    base({
      id: "p1", fromSuggestion: true, patientId: "amina", type: "cbt", title: "Bingkai semula perbandingan diri", status: "pending",
      context: "Tekanan 8/10 · Tidur 4j · CBT", since: now,
      instructions: "1. Tulis fikiran.\n2. Senaraikan bukti menyokong dan menentang.\n3. Tulis apa yang anda akan katakan kepada seorang rakan.",
      why: "Perbandingan diri muncul dalam 3 check-in minggu ini.",
      days: Array(7).fill("pending"),
    }),
    base({
      id: "p2", fromSuggestion: true, patientId: "amina", type: "sleep", title: "Rutin menenangkan jam 11.30 mlm", status: "pending",
      context: "Tidur kurang 5j selama 3 malam", since: now, reminder: "23:15",
      instructions: "Telefon jauh dari katil, imbasan badan 10 minit, lampu malap.",
      why: "Tidur jatuh daripada 6.5j kepada 4j semasa musim peperiksaan.",
      days: Array(7).fill("pending"),
    }),
    base({
      id: "p3", fromSuggestion: true, patientId: "hakim", type: "breathing", title: "Pernafasan 4-4-6 sebelum kerja", status: "pending",
      context: "Kebimbangan tinggi waktu pagi", since: now, reminder: "07:30",
      instructions: "Tarik nafas 4 saat, tahan 4 saat, hembus 6 saat. Ulang 5 kali.",
      why: "Skor kebimbangan tertinggi dicatat pada waktu pagi.",
      days: Array(7).fill("pending"),
    }),
  ];
  const reviews: CheckInReview[] = [
    {
      id: "r-a1", patientId: "amina", at: at(1, 20, 10), status: "pending", crisis: false,
      summary: ["Tekanan berkaitan peperiksaan dan mood rendah", "Tidur: 4 jam", "Baharu minggu ini: perbandingan diri"],
      tags: ["Mood: Rendah", "Risiko: Sederhana", "Perbandingan diri"],
      answers: [
        { q: "Mood", a: "Rendah", prev: "Biasa" },
        { q: "Tidur semalam", a: "4 jam" },
        { q: "Apa yang membebankan anda?", a: "Rasa ketinggalan berbanding rakan sekelas." },
      ],
    },
    {
      id: "r-a2", patientId: "amina", at: at(0, 8, 30), status: "pending", crisis: false,
      summary: ["Tekanan kekal tinggi sebelum peperiksaan", "Tidur: 5 jam", "Pesakit mencuba imbasan badan sekali"],
      tags: ["Mood: Rendah", "Risiko: Sederhana", "Tidur"],
      answers: [
        { q: "Mood", a: "Rendah", prev: "Rendah" },
        { q: "Tidur semalam", a: "5 jam", prev: "4 jam" },
        { q: "Apa yang membantu semalam?", a: "Imbasan badan sebelum tidur, walaupun sekejap." },
      ],
    },
    {
      id: "r-h1", patientId: "hakim", at: at(0, 7, 58), status: "pending", crisis: true,
      summary: ["Isyarat putus asa pertama", "Bendera risiko AI: Sederhana → Tinggi", "Hubungi sebelum sesi seterusnya"],
      tags: ["Mood: Sangat rendah", "Risiko: Tinggi", "Putus asa"],
      answers: [
        { q: "Mood", a: "Sangat rendah", prev: "Rendah" },
        { q: "Apa yang ada dalam fikiran anda?", a: "Saya tak nampak apa gunanya lagi. Semuanya sia-sia.", flagged: true },
      ],
    },
  ];
  return {
    interventions,
    reviews,
    summaryReviewed: {},
    lastWeekPct: { amina: 35 },
    crisisActions: {},
    audit: { chats: 2, appropriate: 2, flagged: 0 },
  };
}

function mutate(fn: (s: CareState) => CareState) {
  store.set(fn(store.get() ?? seed()));
}

export function useCare(): CareState | null {
  const stored = store.useValue();
  useEffect(() => {
    if (stored === null) store.set(seed());
  }, [stored]);
  return stored ?? null;
}

/* ---------- Pemilih ---------- */

export const reviewCounts = (c: CareState) =>
  c.reviews.reduce<Record<string, number>>((acc, r) => {
    if (r.status === "pending") acc[r.patientId] = (acc[r.patientId] ?? 0) + 1;
    return acc;
  }, {});

export const pendingInterventions = (c: CareState) => c.interventions.filter((i) => i.status === "pending");
export const activeInterventions = (c: CareState, patientId: string) =>
  c.interventions.filter((i) => i.patientId === patientId && i.status === "active");

export function doneCount(i: Intervention) {
  return i.days.filter((d) => d === "done").length;
}
export type ProgressState = "onTrack" | "partial" | "behind";
export function progressState(i: Intervention): ProgressState {
  const d = doneCount(i);
  return d >= 5 ? "onTrack" : d >= 3 ? "partial" : "behind";
}
export function completion(items: Intervention[]) {
  const done = items.reduce((a, i) => a + doneCount(i), 0);
  const total = items.length * 7;
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

/* ---------- Tindakan ---------- */

/** Pesakit menandakan tugasan hari ini selesai / batal. */
export function toggleToday(id: string) {
  mutate((s) => ({
    ...s,
    interventions: s.interventions.map((i) =>
      i.id === id ? { ...i, days: i.days.map((d, k) => (k === 6 ? (d === "done" ? "pending" : "done") : d)) } : i,
    ),
  }));
}

export function markReviewed(id: string) {
  mutate((s) => ({ ...s, reviews: s.reviews.map((r) => (r.id === id ? { ...r, status: "reviewed" } : r)) }));
}
export function setAccuracy(id: string, accuracy: "accurate" | "changes") {
  mutate((s) => ({ ...s, reviews: s.reviews.map((r) => (r.id === id ? { ...r, accuracy } : r)) }));
}
export function markSummaryReviewed(patientId: string) {
  mutate((s) => ({ ...s, summaryReviewed: { ...s.summaryReviewed, [patientId]: Date.now() } }));
}
export function recordCrisisAction(patientId: string, action: "called" | "escalated") {
  mutate((s) => {
    const cur = s.crisisActions[patientId] ?? [];
    return cur.includes(action) ? s : { ...s, crisisActions: { ...s.crisisActions, [patientId]: [...cur, action] } };
  });
}

export interface InterventionValues {
  type: InterventionType;
  title: string;
  instructions: string;
  frequency: Frequency;
  weeks: number;
  reminder: string;
  dua?: Intervention["dua"];
}

export function approveIntervention(id: string) {
  mutate((s) => ({
    ...s,
    interventions: s.interventions.map((i) =>
      i.id === id && i.status === "pending" ? { ...i, status: "active", since: Date.now() } : i,
    ),
  }));
}
export function declineIntervention(id: string) {
  mutate((s) => ({
    ...s,
    interventions: s.interventions.map((i) => (i.id === id && i.status === "pending" ? { ...i, status: "declined" } : i)),
  }));
}
/** Ubah cadangan AI lalu luluskan. */
export function approveWithEdits(id: string, v: InterventionValues) {
  mutate((s) => ({
    ...s,
    interventions: s.interventions.map((i) =>
      i.id === id ? { ...i, ...v, status: "active", since: Date.now(), dua: v.dua } : i,
    ),
  }));
}
/** Tetapkan intervensi baharu oleh doktor. */
export function assignIntervention(patientId: string, v: InterventionValues) {
  const id = uid();
  mutate((s) => ({
    ...s,
    interventions: [
      ...s.interventions,
      {
        ...v,
        id,
        patientId,
        status: "active",
        source: "doctor",
        why: "",
        since: Date.now(),
        days: Array(7).fill("pending") as DayState[],
        followUps: [],
      },
    ],
  }));
  return id;
}

export { uid as newId };
