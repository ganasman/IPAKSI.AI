"use client";

import { createPersistedStore } from "./store";
import type { FeelingReading } from "./mock/feeling";

export type Role = "patient" | "doctor";

export interface AuthState {
  role: Role;
  name: string;
  identifier: string;
}

export interface SurveyState {
  completedAt: string;
  /** 5 bahagian x 5 soalan, skala 1-7 */
  answers: number[][];
}

export const authStore = createPersistedStore<AuthState>("IPAKSI.AI:auth");
export const surveyStore = createPersistedStore<SurveyState>("IPAKSI.AI:survey");

export function nameFromIdentifier(identifier: string) {
  const trimmed = identifier.trim();
  if (!trimmed.includes("@")) return "Pengguna";
  const first = trimmed.split("@")[0].split(/[._-]/)[0];
  if (!first) return "Pengguna";
  return first.charAt(0).toUpperCase() + first.slice(1);
}

export function signOut() {
  authStore.set(null);
}

/** Bacaan perasaan terkini daripada AI (mock). */
export const feelingStore = createPersistedStore<FeelingReading & { updatedAt: number }>(
  "IPAKSI.AI:feeling",
);
