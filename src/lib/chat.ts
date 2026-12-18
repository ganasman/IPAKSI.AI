"use client";

import { createPersistedStore } from "./store";
import { feelingStore } from "./session";
import { levelFromScore } from "./mock/feeling";
import { detectDanger, estimateStressScore } from "./mock/safety";
import { ms } from "./i18n/ms";

export type ChatMessage =
  | { id: string; role: "user" | "ai"; kind: "text"; text: string; at: number }
  | {
      id: string;
      role: "ai";
      kind: "meter";
      score: number;
      note: string;
      prompt: "open" | "dismissed";
      at: number;
    };

export interface Conversation {
  id: string;
  title: string;
  pinned: boolean;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface ChatState {
  activeId: string | null;
  conversations: Conversation[];
}

export const chatStore = createPersistedStore<ChatState>("IPAKSI.AI:chat");

const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
const HOUR = 3_600_000;

export function seedState(now = Date.now()): ChatState {
  const mk = (title: string, ago: number, reply: string): Conversation => ({
    id: uid(),
    title,
    pinned: false,
    updatedAt: now - ago,
    messages: [
      { id: uid(), role: "user", kind: "text", text: title, at: now - ago - 60_000 },
      { id: uid(), role: "ai", kind: "text", text: reply, at: now - ago },
    ],
  });
  const reply = ms.chat.aiReplies[0];
  return {
    activeId: null,
    conversations: [
      mk("Saya buat banyak kerja rumah", 1 * HOUR, reply),
      mk("Susah nak tidur malam tadi", 3 * HOUR, reply),
      mk("Hari ini sangat tertekan", 26 * HOUR, reply),
      mk("Risau tentang peperiksaan", 28 * HOUR, reply),
    ],
  };
}

function update(fn: (s: ChatState) => ChatState) {
  chatStore.set(fn(chatStore.get() ?? seedState()));
}

function patchConversation(id: string, fn: (c: Conversation) => Conversation) {
  update((s) => ({
    ...s,
    conversations: s.conversations.map((c) => (c.id === id ? fn(c) : c)),
  }));
}

export function startNewConversation() {
  update((s) => ({ ...s, activeId: null }));
}

export function openConversation(id: string) {
  update((s) => ({ ...s, activeId: id }));
}

/** Tambah mesej pengguna (cipta perbualan jika belum ada). Pulangkan id & status bahaya. */
export function addUserMessage(text: string) {
  const now = Date.now();
  const message: ChatMessage = { id: uid(), role: "user", kind: "text", text, at: now };
  const state = chatStore.get() ?? seedState();
  let id = state.activeId;
  if (id && state.conversations.some((c) => c.id === id)) {
    patchConversation(id, (c) => ({ ...c, updatedAt: now, messages: [...c.messages, message] }));
  } else {
    id = uid();
    const title = text.length > 42 ? `${text.slice(0, 40)}…` : text;
    const conv: Conversation = { id, title, pinned: false, updatedAt: now, messages: [message] };
    update((s) => ({ activeId: conv.id, conversations: [conv, ...s.conversations] }));
  }
  return { id, danger: detectDanger(text) };
}

function pushAi(id: string, ...messages: ChatMessage[]) {
  patchConversation(id, (c) => ({
    ...c,
    updatedAt: Date.now(),
    messages: [...c.messages, ...messages],
  }));
}

export function addAiText(id: string, text: string) {
  pushAi(id, { id: uid(), role: "ai", kind: "text", text, at: Date.now() });
}

/**
 * Balasan AI (mock). Selepas mesej pengguna ke-3, AI menunjukkan meter perasaan
 * lalu bertanya sama ada pengguna mahu berjumpa ahli terapi (flow B).
 */
export function addAiReply(id: string) {
  const conv = chatStore.get()?.conversations.find((c) => c.id === id);
  if (!conv) return;
  const userTexts = conv.messages.flatMap((m) => (m.role === "user" && m.kind === "text" ? [m.text] : []));
  const hasMeter = conv.messages.some((m) => m.kind === "meter");

  if (userTexts.length >= 3 && !hasMeter) {
    const score = estimateStressScore(userTexts);
    const note = ms.chat.meterNotes[levelFromScore(score)];
    feelingStore.set({ score, note, updatedAt: Date.now() });
    pushAi(
      id,
      { id: uid(), role: "ai", kind: "text", text: ms.chat.meterIntro, at: Date.now() },
      { id: uid(), role: "ai", kind: "meter", score, note, prompt: "open", at: Date.now() },
    );
    return;
  }
  const replies = ms.chat.aiReplies;
  addAiText(id, replies[(userTexts.length - 1 + replies.length) % replies.length]);
}

export function dismissTherapistPrompt(convId: string, messageId: string) {
  patchConversation(convId, (c) => ({
    ...c,
    messages: [
      ...c.messages.map((m) =>
        m.id === messageId && m.kind === "meter" ? { ...m, prompt: "dismissed" as const } : m,
      ),
      { id: uid(), role: "ai", kind: "text", text: ms.chat.declinedReply, at: Date.now() },
    ],
  }));
}

export function renameConversation(id: string, title: string) {
  const t = title.trim();
  if (t) patchConversation(id, (c) => ({ ...c, title: t }));
}

export function togglePin(id: string) {
  patchConversation(id, (c) => ({ ...c, pinned: !c.pinned }));
}

export function deleteConversation(id: string) {
  update((s) => ({
    activeId: s.activeId === id ? null : s.activeId,
    conversations: s.conversations.filter((c) => c.id !== id),
  }));
}
