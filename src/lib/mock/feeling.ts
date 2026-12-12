export type FeelingLevel = "calm" | "elevated" | "high";

export interface FeelingReading {
  /** 0 (tenang) - 100 (tinggi) */
  score: number;
  note: string;
}

export function levelFromScore(score: number): FeelingLevel {
  if (score < 40) return "calm";
  if (score < 70) return "elevated";
  return "high";
}

/** Bacaan terkini (mock). Nanti dikira oleh AI daripada perbualan & check-in. */
export const currentFeeling: FeelingReading = {
  score: 34,
  note: "Tahap tekanan anda lebih rendah berbanding minggu lepas.",
};
