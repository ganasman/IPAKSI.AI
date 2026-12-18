"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageSquarePlus, MoreVertical, Pencil, Pin, PinOff, Search, Settings, Share2, Trash2, X } from "lucide-react";
import { Sparkle } from "@/components/brand/Sparkle";
import { dayLong, formatTime, monthShort } from "@/lib/date";
import { cn } from "@/lib/cn";
import { ms } from "@/lib/i18n/ms";
import type { Conversation } from "@/lib/chat";
import type { Session } from "@/lib/mock/sessions";

export type ConversationAction = "share" | "rename" | "pin" | "delete";

function groupOf(updatedAt: number, now: Date) {
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (updatedAt >= startToday) return "today";
  if (updatedAt >= startToday - 86_400_000) return "yesterday";
  return "earlier";
}

export function ConversationDrawer({
  conversations,
  activeId,
  session,
  userName,
  onClose,
  onNew,
  onSelect,
  onAction,
}: {
  conversations: Conversation[];
  activeId: string | null;
  session: Session | null;
  userName: string;
  onClose: () => void;
  onNew: () => void;
  onSelect: (id: string) => void;
  onAction: (action: ConversationAction, conv: Conversation) => void;
}) {
  const [query, setQuery] = useState("");
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [now] = useState(() => new Date());

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menuFor) setMenuFor(null);
      else onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuFor, onClose]);

  const q = query.trim().toLowerCase();
  const visible = conversations
    .filter((c) => !q || c.title.toLowerCase().includes(q))
    .sort((a, b) => b.updatedAt - a.updatedAt);

  const sections: { key: string; label: string; items: Conversation[] }[] = [
    { key: "pinned", label: ms.chat.pinned, items: visible.filter((c) => c.pinned) },
    ...(["today", "yesterday", "earlier"] as const).map((g) => ({
      key: g,
      label: g === "today" ? ms.chat.today : g === "yesterday" ? ms.chat.yesterday : ms.chat.earlier,
      items: visible.filter((c) => !c.pinned && groupOf(c.updatedAt, now) === g),
    })),
  ].filter((s) => s.items.length > 0);

  return (
    <div className="fixed inset-0 z-40 flex justify-center">
      <div className="relative h-dvh w-full max-w-[430px]">
        <button
          type="button"
          tabIndex={-1}
          aria-label={ms.chat.closeHistory}
          onClick={onClose}
          className="absolute inset-0 bg-ink/30"
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label={ms.chat.openHistory}
          className="absolute inset-y-0 left-0 flex w-[82%] flex-col bg-paper shadow-xl"
        >
          <div className="flex items-center justify-between px-4 pb-3 pt-5">
            <p className="flex items-start gap-0.5 font-heading text-lg font-bold text-forest">
              IPAKSI.AI
              <Sparkle className="size-2.5" />
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={ms.chat.closeHistory}
              className="grid size-8 place-items-center rounded-full text-forest"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="space-y-3 px-4">
            <button
              type="button"
              onClick={onNew}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-forest text-sm font-semibold text-white"
            >
              <MessageSquarePlus className="size-4" />
              {ms.chat.newConversation}
            </button>
            <label className="relative block">
              <span className="sr-only">{ms.chat.search}</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={ms.chat.search}
                className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm"
              />
            </label>
            {session && (
              <Link
                href={`/sessions/${session.id}`}
                onClick={onClose}
                className="flex items-center justify-between rounded-xl bg-sage-100 px-3 py-2.5"
              >
                <div>
                  <p className="text-xs font-bold text-forest">{ms.chat.upcomingSession}</p>
                  <p className="text-[11px] text-forest/70">
                    {dayLong(session.start)} | {formatTime(session.start)}
                  </p>
                </div>
                <div className="rounded-md bg-paper px-2 py-1 text-center leading-none">
                  <p className="text-[8px] font-semibold uppercase text-muted">{monthShort(session.start)}</p>
                  <p className="font-heading text-sm font-bold">{session.start.getDate()}</p>
                </div>
              </Link>
            )}
          </div>

          <nav aria-label={ms.chat.openHistory} className="mt-4 flex-1 overflow-y-auto px-4 pb-4">
            {sections.length === 0 && <p className="text-sm text-muted">{ms.chat.noResults}</p>}
            {sections.map((section) => (
              <section key={section.key} className="mb-4">
                <h2 className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">
                  {section.label}
                </h2>
                <ul className="space-y-0.5">
                  {section.items.map((c) => (
                    <li key={c.id} className="relative">
                      <div
                        className={cn(
                          "flex items-center rounded-md",
                          c.id === activeId ? "bg-brand text-white" : "text-forest",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => onSelect(c.id)}
                          aria-current={c.id === activeId ? "true" : undefined}
                          className="flex min-w-0 flex-1 items-center gap-1.5 px-2.5 py-2 text-left text-xs font-medium"
                        >
                          {c.pinned && <Pin className="size-3 shrink-0" aria-hidden="true" />}
                          <span className="truncate">{c.title}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setMenuFor(menuFor === c.id ? null : c.id)}
                          aria-label={ms.chat.menuFor(c.title)}
                          aria-expanded={menuFor === c.id}
                          className="grid size-8 shrink-0 place-items-center"
                        >
                          <MoreVertical className="size-3.5" />
                        </button>
                      </div>
                      {menuFor === c.id && (
                        <>
                          <button
                            type="button"
                            tabIndex={-1}
                            aria-hidden="true"
                            onClick={() => setMenuFor(null)}
                            className="fixed inset-0 z-10 cursor-default"
                          />
                          <ul className="absolute right-0 top-8 z-20 w-44 rounded-xl border border-line bg-paper p-1 shadow-lg">
                            {(
                              [
                                ["share", ms.chat.share, Share2],
                                ["rename", ms.chat.rename, Pencil],
                                ["pin", c.pinned ? ms.chat.unpin : ms.chat.pin, c.pinned ? PinOff : Pin],
                                ["delete", ms.chat.delete, Trash2],
                              ] as const
                            ).map(([action, label, Icon]) => (
                              <li key={action}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMenuFor(null);
                                    onAction(action, c);
                                  }}
                                  className={cn(
                                    "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium",
                                    action === "delete" ? "text-danger" : "text-forest",
                                  )}
                                >
                                  <Icon className="size-3.5" />
                                  {label}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>

          <div className="flex items-center justify-between border-t border-line px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-full border border-line bg-white text-sm font-semibold">
                {userName.charAt(0).toUpperCase()}
              </span>
              <span className="text-sm font-medium">{userName}</span>
            </div>
            <Link
              href="/profile/settings"
              onClick={onClose}
              aria-label={ms.chat.settings}
              className="grid size-9 place-items-center rounded-full text-brand"
            >
              <Settings className="size-5" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
