"use client";

import { createPersistedStore } from "./store";

export type VoiceNotesState = "asked" | "allowed" | "denied";

export interface Consent {
  voiceNotes: VoiceNotesState;
  moodTrends: boolean;
  chatSummary: boolean;
  pastRecaps: boolean;
  checkIns: boolean;
  interventionProgress: boolean;
  islamicPreference: boolean;
  /** Akses tambahan yang diminta doktor, menunggu keputusan pesakit */
  requested: ConsentFlag[];
}

export type ConsentFlag = "moodTrends" | "chatSummary" | "pastRecaps" | "checkIns" | "interventionProgress" | "islamicPreference";

/** Lalai: tiada apa dikongsi sehingga pengguna membenarkan. */
export const defaultConsent: Consent = {
  voiceNotes: "asked",
  moodTrends: false,
  chatSummary: false,
  pastRecaps: false,
  checkIns: false,
  interventionProgress: false,
  islamicPreference: false,
  requested: [],
};

const consentStore = createPersistedStore<Record<string, Consent>>("IPAKSI.AI:consent");

export function useConsent(doctorId: string): Consent | undefined {
  const all = consentStore.useValue();
  if (all === undefined) return undefined;
  return { ...defaultConsent, ...(all?.[doctorId] ?? {}) };
}

export function setConsent(doctorId: string, patch: Partial<Consent>) {
  const all = consentStore.get() ?? {};
  consentStore.set({ ...all, [doctorId]: { ...defaultConsent, ...all[doctorId], ...patch } });
}

export function useAllConsent() {
  return consentStore.useValue();
}

/** Doktor meminta akses tambahan: pesakit memutuskan di skrin perkongsian. */
export function requestConsent(doctorId: string, key: ConsentFlag) {
  const all = consentStore.get() ?? {};
  const cur = { ...defaultConsent, ...all[doctorId] };
  if (cur[key] || cur.requested.includes(key)) return;
  consentStore.set({ ...all, [doctorId]: { ...cur, requested: [...cur.requested, key] } });
}

export function resolveRequest(doctorId: string, key: ConsentFlag, allow: boolean) {
  const all = consentStore.get() ?? {};
  const cur = { ...defaultConsent, ...all[doctorId] };
  consentStore.set({
    ...all,
    [doctorId]: { ...cur, [key]: allow ? true : cur[key], requested: cur.requested.filter((k) => k !== key) },
  });
}
