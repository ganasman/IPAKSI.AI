"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlignLeft, LifeBuoy, Paperclip, SendHorizontal } from "lucide-react";
import { Sparkle } from "@/components/brand/Sparkle";
import { ConversationDrawer, type ConversationAction } from "@/components/chat/ConversationDrawer";
import { MessageBubble, TypingBubble } from "@/components/chat/MessageBubble";
import { MeterMessage } from "@/components/chat/MeterMessage";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import {
  addAiReply,
  addAiText,
  addUserMessage,
  chatStore,
  deleteConversation,
  dismissTherapistPrompt,
  openConversation,
  renameConversation,
  seedState,
  startNewConversation,
  togglePin,
  type Conversation,
} from "@/lib/chat";
import { nextSession, useSessions } from "@/lib/mock/sessions";
import { authStore } from "@/lib/session";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

type Modal = { kind: "share" | "rename" | "delete"; conv: Conversation } | null;

export default function IPAKSI.AIPage() {
  const router = useRouter();
  const auth = authStore.useValue();
  const state = chatStore.useValue();
  const sessions = useSessions();
  const [drawer, setDrawer] = useState(false);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [modal, setModal] = useState<Modal>(null);
  const [renameValue, setRenameValue] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (state === null) chatStore.set(seedState());
  }, [state]);

  const active = state?.conversations.find((c) => c.id === state.activeId) ?? null;
  const messageCount = active?.messages.length ?? 0;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView({ block: "end", behavior: reduce ? "auto" : "smooth" });
  }, [messageCount, typing, active?.id]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  if (!state) return null;
  const userName = auth?.name ?? "Pengguna";

  function showToast(text: string) {
    setToast(text);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }

  function send(text: string) {
    const value = text.trim();
    if (!value || typing) return;
    setDraft("");
    const { id, danger } = addUserMessage(value);
    if (danger) {
      // Flow B: Danger detected? Ya -> Hubungi 999
      addAiText(id, ms.chat.dangerReply);
      router.push("/emergency");
      return;
    }
    setTyping(true);
    setTimeout(() => {
      addAiReply(id);
      setTyping(false);
    }, 1100);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(draft);
  }

  function onAction(action: ConversationAction, conv: Conversation) {
    if (action === "pin") return togglePin(conv.id);
    if (action === "rename") setRenameValue(conv.title);
    setModal({ kind: action, conv });
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 flex items-center justify-between bg-cream/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label={ms.chat.openHistory}
            aria-haspopup="dialog"
            className="grid size-9 place-items-center rounded-lg text-forest"
          >
            <AlignLeft className="size-6" />
          </button>
          <h1 className="flex items-start gap-0.5 text-lg font-bold text-forest">
            {ms.chat.title}
            <Sparkle className="size-2.5 text-brand" />
          </h1>
        </div>
        <Link
          href="/emergency"
          className="flex items-center gap-1.5 rounded-full border border-danger/50 px-3 py-1.5 text-xs font-semibold text-danger"
        >
          <LifeBuoy className="size-3.5" />
          {ms.chat.emergencyLink}
        </Link>
      </header>

      <main className="flex flex-1 flex-col px-4">
        {!active ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 pb-16">
            <div className="flex flex-col items-center gap-3 text-sage-400">
              <Sparkle className="size-14" />
              <p className="font-heading text-2xl font-bold text-sage-500">{ms.chat.emptyTitle}</p>
            </div>
            <ul className="flex flex-wrap justify-center gap-2">
              {ms.chat.suggestions.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full bg-sage-200/80 px-4 py-2 text-xs font-medium text-forest"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex flex-1 flex-col gap-4 pb-4 pt-2" aria-live="polite">
            <p className="mx-auto rounded-full bg-sage-100 px-4 py-0.5 text-[11px] font-semibold text-forest">
              {ms.chat.today}
            </p>
            {active.messages.map((m) =>
              m.kind === "text" ? (
                <MessageBubble key={m.id} message={m} initial={userName.charAt(0).toUpperCase()} />
              ) : (
                <MeterMessage
                  key={m.id}
                  message={m}
                  onDismiss={() => dismissTherapistPrompt(active.id, m.id)}
                />
              ),
            )}
            {typing && <TypingBubble label={ms.chat.typing} />}
            <div ref={endRef} className="scroll-mb-40" />
          </div>
        )}
      </main>

      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 bg-cream px-4 pb-1 pt-2">
        <form onSubmit={onSubmit} className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => showToast(ms.chat.attachSoon)}
            aria-label={ms.chat.attach}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-white text-forest"
          >
            <Paperclip className="size-4" />
          </button>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={ms.chat.inputPlaceholder}
            aria-label={ms.chat.inputPlaceholder}
            className="h-10 min-w-0 flex-1 rounded-full border border-line bg-white px-4 text-sm"
          />
          <button
            type="submit"
            disabled={!draft.trim() || typing}
            aria-label={ms.chat.send}
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-full text-white transition-colors",
              draft.trim() && !typing ? "bg-forest" : "bg-sage-400/70",
            )}
          >
            <SendHorizontal className="size-4" />
          </button>
        </form>
        <p className="mt-1.5 text-center text-[10px] text-muted">{ms.chat.disclaimer}</p>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-36 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}

      {drawer && (
        <ConversationDrawer
          conversations={state.conversations}
          activeId={state.activeId}
          session={nextSession(sessions)}
          userName={userName}
          onClose={() => setDrawer(false)}
          onNew={() => {
            startNewConversation();
            setDrawer(false);
          }}
          onSelect={(id) => {
            openConversation(id);
            setDrawer(false);
          }}
          onAction={onAction}
        />
      )}

      {modal?.kind === "rename" && (
        <Dialog
          title={ms.chat.renameTitle}
          onClose={() => setModal(null)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setModal(null)}>
                {ms.chat.cancel}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  renameConversation(modal.conv.id, renameValue);
                  setModal(null);
                }}
              >
                {ms.chat.save}
              </Button>
            </>
          }
        >
          <input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            aria-label={ms.chat.renameTitle}
            maxLength={60}
            className="h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink"
          />
        </Dialog>
      )}

      {modal?.kind === "delete" && (
        <Dialog
          title={ms.chat.deleteTitle}
          onClose={() => setModal(null)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setModal(null)}>
                {ms.chat.cancel}
              </Button>
              <Button
                size="sm"
                className="bg-danger hover:bg-danger/90"
                onClick={() => {
                  deleteConversation(modal.conv.id);
                  setModal(null);
                  showToast(ms.chat.deleted);
                }}
              >
                {ms.chat.delete}
              </Button>
            </>
          }
        >
          {ms.chat.deleteBody}
        </Dialog>
      )}

      {modal?.kind === "share" && (
        <Dialog
          title={ms.chat.shareTitle}
          onClose={() => setModal(null)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setModal(null)}>
                {ms.chat.cancel}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setModal(null);
                  showToast(ms.chat.shared);
                }}
              >
                {ms.chat.shareConfirm}
              </Button>
            </>
          }
        >
          {ms.chat.shareBody}
        </Dialog>
      )}
    </div>
  );
}
