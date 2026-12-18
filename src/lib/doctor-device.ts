"use client";

import { createPersistedStore } from "./store";

export interface DoctorDevice {
  username: string;
  /** PIN disimpan sebagai cincang bergaram, bukan teks biasa. */
  pin: { salt: string; hash: string } | null;
  face: boolean;
  fingerprint: boolean;
  setupSeen: boolean;
}

export const deviceStore = createPersistedStore<DoctorDevice>("IPAKSI.AI:doctor-device");

const bytesToHex = (bytes: Uint8Array) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");

async function sha256(text: string) {
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return bytesToHex(new Uint8Array(buf));
  }
  // Fallback lemah (konteks tidak selamat). Mock sahaja; BE mesti mengesahkan PIN.
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return `w${(h >>> 0).toString(16)}`;
}

function randomSalt() {
  const a = new Uint8Array(16);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") crypto.getRandomValues(a);
  else a.forEach((_, i) => (a[i] = Math.floor(Math.random() * 256)));
  return bytesToHex(a);
}

export const isValidPin = (pin: string) => /^\d{6}$/.test(pin);

export function isWeakPin(pin: string) {
  if (/^(\d)\1{5}$/.test(pin)) return true;
  return ["123456", "654321", "012345", "543210", "123123", "121212", "112233", "696969"].includes(pin);
}

export async function createPinRecord(pin: string) {
  const salt = randomSalt();
  return { salt, hash: await sha256(salt + pin) };
}

export async function verifyPin(pin: string, record: { salt: string; hash: string }) {
  return (await sha256(record.salt + pin)) === record.hash;
}

/** Ingat doktor pada peranti ini. Tetapan log masuk pantas dikekalkan jika pengguna sama. */
export function rememberDoctor(username: string): DoctorDevice {
  const cur = deviceStore.get();
  const next: DoctorDevice =
    cur && cur.username === username
      ? cur
      : { username, pin: null, face: false, fingerprint: false, setupSeen: false };
  deviceStore.set(next);
  return next;
}

export function patchDevice(patch: Partial<DoctorDevice>) {
  const cur = deviceStore.get();
  if (cur) deviceStore.set({ ...cur, ...patch });
}

export const hasQuickSignIn = (d: DoctorDevice | null | undefined) => !!d && (!!d.pin || d.face || d.fingerprint);
