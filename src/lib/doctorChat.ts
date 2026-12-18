"use client";

import { useEffect } from "react";
import { createPersistedStore } from "./store";
import { ms } from "./i18n/ms";

export interface DoctorMessage {
  id: string;
  from: "me" | "doctor";
  text: string;
  at: number;
  read?: boolean;
}

const store = createPersistedStore<Record<string, DoctorMessage[]>>("IPAKSI.AI:doctorchats");
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);

export function useDoctorChat(doctorId: string): DoctorMessage[] | null {
  const all = store.useValue();
  useEffect(() => {
    if (all && !all[doctorId]) {
      store.set({
        ...all,
        [doctorId]: [{ id: uid(), from: "doctor", text: ms.doctorChat.seedMessage, at: Date.now() - 3_600_000 }],
      });
    } else if (all === null) {
      store.set({});
    }
  }, [all, doctorId]);
  return all?.[doctorId] ?? null;
}

function push(doctorId: string, message: DoctorMessage) {
  const all = store.get() ?? {};
  store.set({ ...all, [doctorId]: [...(all[doctorId] ?? []), message] });
}

export function sendToDoctor(doctorId: string, text: string) {
  push(doctorId, { id: uid(), from: "me", text, at: Date.now(), read: false });
}

/** Balasan doktor (mock): tandakan mesej dibaca lalu tambah balasan. */
export function doctorReplies(doctorId: string, replyIndex: number) {
  const all = store.get() ?? {};
  const list = (all[doctorId] ?? []).map((m) => (m.from === "me" ? { ...m, read: true } : m));
  const replies = ms.doctorChat.replies;
  store.set({
    ...all,
    [doctorId]: [
      ...list,
      { id: uid(), from: "doctor", text: replies[replyIndex % replies.length], at: Date.now() },
    ],
  });
}
