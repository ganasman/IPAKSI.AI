const MONTHS_SHORT = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"];
const MONTHS_LONG = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];
const DAYS_SHORT = ["Ahd", "Isn", "Sel", "Rab", "Kha", "Jum", "Sab"];

const DAYS_LONG = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];
export const dayLong = (d: Date) => DAYS_LONG[d.getDay()];
export const monthShort = (d: Date) => MONTHS_SHORT[d.getMonth()];
export const monthLong = (d: Date) => MONTHS_LONG[d.getMonth()];
export const dayShort = (d: Date) => DAYS_SHORT[d.getDay()];

/** 15:30 -> "3.30 PTG" */
export function formatTime(d: Date) {
  const h = d.getHours();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${h12}.${mm} ${h < 12 ? "PG" : "PTG"}`;
}

export function dayOfYear(d: Date) {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d.getTime() - start.getTime()) / 86_400_000);
}

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export function toISODate(d: Date) {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function parseISODate(s: string | null): Date | null {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "Jum, 31 Okt" */
export const formatDateShort = (d: Date) => `${dayShort(d)}, ${d.getDate()} ${monthShort(d)}`;
/** "31 Oktober 2026" */
export const formatDateLong = (d: Date) => `${d.getDate()} ${monthLong(d)} ${d.getFullYear()}`;

/** Beza masa dalam bahasa mudah: "45 minit", "3 jam", "1 hari". */
export function formatDistance(msDiff: number) {
  const min = Math.max(0, Math.round(msDiff / 60_000));
  if (min < 60) return `${min} minit`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} jam`;
  return `${Math.round(h / 24)} hari`;
}

/** "2 jam lalu", "baru sahaja" */
export function formatAgo(msDiff: number) {
  const min = Math.round(msDiff / 60_000);
  if (min < 1) return "baru sahaja";
  return `${formatDistance(msDiff)} lalu`;
}
