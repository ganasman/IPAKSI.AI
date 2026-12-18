"use client";

import { useEffect } from "react";
import { createPersistedStore } from "./store";
import { addDays, startOfDay, toISODate } from "./date";

export type SleepBucket = "lt5" | "5-6" | "7-8" | "9+";
export type TagId = "sleep" | "workload" | "family" | "finance" | "relationships" | "health";

export interface CheckIn {
  /** YYYY-MM-DD */
  date: string;
  /** 1 (sangat teruk) - 5 (sangat baik) */
  mood: number;
  /** 1 (tenang) - 5 (sangat tertekan) */
  stress: number;
  sleep: SleepBucket;
  tags: TagId[];
  note?: string;
}

const checkInStore = createPersistedStore<CheckIn[]>("IPAKSI.AI:checkins");

function seed(now = new Date()): CheckIn[] {
  const moods = [3, 2, 4, 5, 3, 4, 2, 3, 4, 3, 2, 4, 3, 4];
  const stress = [3, 4, 2, 2, 3, 2, 4, 3, 2, 3, 4, 2, 3, 2];
  const tagSets: TagId[][] = [
    ["sleep"], ["workload"], [], ["sleep", "workload"], [], ["family"], ["sleep"],
    [], ["workload"], [], ["health"], [], ["finance"], [],
  ];
  const sleeps: SleepBucket[] = ["5-6", "lt5", "7-8", "7-8", "5-6", "7-8", "lt5", "5-6", "7-8", "7-8", "5-6", "7-8", "5-6", "7-8"];
  const today = startOfDay(now);
  return moods.map((mood, i) => ({
    date: toISODate(addDays(today, -(14 - i))),
    mood,
    stress: stress[i],
    sleep: sleeps[i],
    tags: tagSets[i],
  }));
}

/** Semua check-in (null selagi belum sedia). */
export function useCheckIns(): CheckIn[] | null {
  const stored = checkInStore.useValue();
  useEffect(() => {
    if (stored === null) checkInStore.set(seed());
  }, [stored]);
  return stored ?? null;
}

export function saveCheckIn(entry: CheckIn) {
  const list = checkInStore.get() ?? seed();
  checkInStore.set([...list.filter((c) => c.date !== entry.date), entry].sort((a, b) => a.date.localeCompare(b.date)));
}

export function checkInsInRange(list: CheckIn[], days: number, today: Date) {
  const from = toISODate(addDays(startOfDay(today), -(days - 1)));
  const to = toISODate(startOfDay(today));
  return list.filter((c) => c.date >= from && c.date <= to);
}

export function topPatterns(list: CheckIn[], limit = 2) {
  const counts = new Map<TagId, number>();
  list.forEach((c) => c.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag, count]) => ({ tag, count }));
}

export const average = (nums: number[]) =>
  nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;

export function commonSleep(list: CheckIn[]): SleepBucket | null {
  const counts = new Map<SleepBucket, number>();
  list.forEach((c) => counts.set(c.sleep, (counts.get(c.sleep) ?? 0) + 1));
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return top ? top[0] : null;
}
