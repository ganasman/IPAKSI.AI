"use client";

import { createPersistedStore } from "./store";
import { ms } from "./i18n/ms";

export interface DoctorProfile {
  title: string;
  email: string;
  phone: string;
  clinic: string;
}

export interface DoctorPrefs {
  sessionReminders: boolean;
  aiAlerts: boolean;
  islamic: boolean;
}

const profileStore = createPersistedStore<Partial<DoctorProfile>>("IPAKSI.AI:doctor-profile");
const prefsStore = createPersistedStore<Partial<DoctorPrefs>>("IPAKSI.AI:doctor-prefs");

const defaultProfile = (): DoctorProfile => ({ title: ms.dr.profile.defaultTitle, email: "", phone: "", clinic: "" });
const defaultPrefs: DoctorPrefs = { sessionReminders: true, aiAlerts: true, islamic: true };

export function useDoctorProfile(): DoctorProfile {
  return { ...defaultProfile(), ...(profileStore.useValue() ?? {}) };
}
export function saveDoctorProfile(p: DoctorProfile) {
  profileStore.set(p);
}
export function useDoctorPrefs(): DoctorPrefs {
  return { ...defaultPrefs, ...(prefsStore.useValue() ?? {}) };
}
export function updateDoctorPrefs(patch: Partial<DoctorPrefs>) {
  prefsStore.set({ ...(prefsStore.get() ?? {}), ...patch });
}
