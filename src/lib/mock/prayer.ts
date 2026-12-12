import { addDays, startOfDay } from "../date";

/**
 * WAKTU CONTOH untuk Kuala Lumpur (bukan data rasmi).
 * Mesti diganti dengan data JAKIM/e-Solat sebelum dilancarkan.
 */
export const PRAYERS = [
  { id: "subuh", time: "05:48" },
  { id: "syuruk", time: "07:08" },
  { id: "zohor", time: "13:10" },
  { id: "asar", time: "16:34" },
  { id: "maghrib", time: "19:12" },
  { id: "isyak", time: "20:26" },
] as const;

export type PrayerId = (typeof PRAYERS)[number]["id"];

export function prayerTimesFor(day: Date) {
  return PRAYERS.map((p) => {
    const [h, m] = p.time.split(":").map(Number);
    const at = startOfDay(day);
    at.setHours(h, m, 0, 0);
    return { id: p.id, at };
  });
}

export function nextPrayer(now: Date) {
  const today = prayerTimesFor(now).find((p) => p.at > now);
  return today ?? prayerTimesFor(addDays(now, 1))[0];
}

/** Waktu solat fardu yang jatuh dalam tempoh sesi (Syuruk tidak dikira). */
export function overlappingPrayer(start: Date, durationMin: number): PrayerId | null {
  const end = start.getTime() + durationMin * 60_000;
  const hit = prayerTimesFor(start).find(
    (p) => p.id !== "syuruk" && p.at.getTime() >= start.getTime() && p.at.getTime() <= end,
  );
  return hit ? hit.id : null;
}
