"use client";

import { useState } from "react";
import { Lock, Trash2 } from "lucide-react";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { ChipRadio } from "@/components/ui/ChipRadio";
import { addJournalEntry, deleteJournalEntry, useJournal } from "@/lib/journal";
import { formatDateShort, formatTime } from "@/lib/date";
import { ms } from "@/lib/i18n/ms";

export default function JournalPage() {
  const entries = useJournal();
  const [promptIdx, setPromptIdx] = useState(0);
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);
  if (!entries) return null;

  function save() {
    if (!text.trim()) return;
    addJournalEntry(ms.journal.prompts[promptIdx], text.trim());
    setText("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/today" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.journal.title}</h1>
        <p className="mt-1 text-sm text-muted">{ms.journal.subtitle}</p>
        <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-brand">
          <Lock className="size-3.5" aria-hidden="true" />
          {ms.journal.privacy}
        </p>
      </header>

      <fieldset>
        <legend className="text-xs font-semibold text-muted">{ms.journal.promptLabel}</legend>
        <div className="mt-2 space-y-2">
          {ms.journal.prompts.map((p, i) => (
            <ChipRadio
              key={p}
              name="prompt"
              value={String(i)}
              checked={promptIdx === i}
              onChange={() => setPromptIdx(i)}
              className="w-full justify-start rounded-xl px-4 py-3 text-left text-sm font-semibold"
            >
              {p}
            </ChipRadio>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="entry" className="sr-only">
          {ms.journal.prompts[promptIdx]}
        </label>
        <textarea
          id="entry"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={ms.journal.placeholder}
          rows={5}
          maxLength={2000}
          className="w-full resize-none rounded-xl border border-line bg-white p-3 text-sm"
        />
        <Button size="lg" className="mt-3 w-full rounded-xl" disabled={!text.trim()} onClick={save}>
          {ms.journal.save}
        </Button>
        {saved && (
          <p role="status" className="mt-2 text-center text-sm font-medium text-brand">
            {ms.journal.saved}
          </p>
        )}
      </div>

      <section aria-labelledby="entries-title">
        <h2 id="entries-title" className="font-heading text-lg font-bold">
          {ms.journal.entries}
        </h2>
        {entries.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{ms.journal.empty}</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {entries.map((e) => (
              <li key={e.id} className="rounded-2xl bg-paper p-4 shadow-[0_4px_16px_rgba(23,56,47,0.08)]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-muted">
                      {formatDateShort(new Date(e.at))} · {formatTime(new Date(e.at))}
                    </p>
                    <p className="mt-1 text-xs font-bold text-forest">{e.prompt}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteJournalEntry(e.id)}
                    aria-label={ms.journal.delete}
                    className="grid size-8 shrink-0 place-items-center rounded-full text-muted"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm">{e.text}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
