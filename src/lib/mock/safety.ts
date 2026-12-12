/**
 * PLACEHOLDER pengesanan bahaya (padanan kata kunci) untuk demo FE.
 * Pengesanan sebenar mesti dibuat di BE dengan model terlatih dan disemak
 * oleh pakar klinikal. Jangan dilancarkan seperti ini.
 */
const DANGER_PHRASES = [
  "bunuh diri",
  "membunuh diri",
  "nak mati",
  "mahu mati",
  "ingin mati",
  "tak nak hidup",
  "tidak mahu hidup",
  "tamatkan hidup",
  "akhiri hidup",
  "cederakan diri",
  "mencederakan diri",
  "suicide",
  "kill myself",
  "end my life",
  "want to die",
];

export function detectDanger(text: string): boolean {
  const t = text.toLowerCase();
  return DANGER_PHRASES.some((p) => t.includes(p));
}

const STRESS_WORDS = [
  "tertekan", "stres", "stress", "penat", "risau", "bimbang", "cemas",
  "sedih", "marah", "sukar tidur", "tak boleh tidur", "susah tidur", "takut", "buntu",
];

/** Skor 0-100 (mock). Nanti dikira oleh AI di BE. */
export function estimateStressScore(userTexts: string[]): number {
  const joined = userTexts.join(" ").toLowerCase();
  const hits = STRESS_WORDS.filter((w) => joined.includes(w)).length;
  return Math.min(95, 28 + hits * 14);
}
