"use client";

import { createPersistedStore } from "./store";

export interface Settings {
  sessionReminders: boolean;
  checkInReminders: boolean;
  showPrayerTimes: boolean;
}

export const defaultSettings: Settings = {
  sessionReminders: true,
  checkInReminders: true,
  showPrayerTimes: true,
};

const store = createPersistedStore<Partial<Settings>>("IPAKSI.AI:settings");

export function useSettings(): Settings {
  return { ...defaultSettings, ...(store.useValue() ?? {}) };
}

export function updateSettings(patch: Partial<Settings>) {
  store.set({ ...(store.get() ?? {}), ...patch });
}
