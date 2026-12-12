"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Phone } from "lucide-react";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { ms } from "@/lib/i18n/ms";

export default function HelpPage() {
  const [feedback, setFeedback] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <main className="flex flex-col gap-6 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/profile" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.help.title}</h1>
      </header>

      <section aria-labelledby="urgent-title" className="rounded-2xl bg-danger/10 p-4">
        <h2 id="urgent-title" className="font-heading text-base font-bold text-ink">
          {ms.help.urgentTitle}
        </h2>
        <p className="mt-1 text-sm text-ink/80">{ms.help.urgentBody}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href="tel:999" className="inline-flex h-11 items-center gap-2 rounded-full bg-danger px-5 text-sm font-bold text-white">
            <Phone className="size-4" aria-hidden="true" />
            {ms.help.call999}
          </a>
          <a href="tel:15999" className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/20 bg-white px-5 text-sm font-semibold">
            <Phone className="size-4" aria-hidden="true" />
            {ms.help.talianKasih}
          </a>
        </div>
      </section>

      <section aria-labelledby="faq-title">
        <h2 id="faq-title" className="font-heading text-lg font-bold">
          {ms.help.faqTitle}
        </h2>
        <div className="mt-3 space-y-2">
          {ms.help.faq.map((item) => (
            <details key={item.q} className="group rounded-xl bg-paper px-4 py-3 shadow-[0_2px_10px_rgba(23,56,47,0.06)]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
                {item.q}
                <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="mt-2 text-sm text-muted">{item.a}</p>
            </details>
          ))}
        </div>
        <Link href="/profile/privacy" className="mt-3 inline-block text-sm font-bold text-brand underline">
          {ms.help.privacyLink}
        </Link>
      </section>

      <section aria-labelledby="fb-title">
        <h2 id="fb-title" className="font-heading text-lg font-bold">
          {ms.help.feedbackTitle}
        </h2>
        {sent ? (
          <p role="status" className="mt-3 text-sm font-medium text-brand">
            {ms.help.feedbackSent}
          </p>
        ) : (
          <>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder={ms.help.feedbackPlaceholder}
              aria-label={ms.help.feedbackTitle}
              rows={4}
              maxLength={800}
              className="mt-3 w-full resize-none rounded-xl border border-line bg-white p-3 text-sm"
            />
            <Button className="mt-3" disabled={!feedback.trim()} onClick={() => setSent(true)}>
              {ms.help.feedbackSend}
            </Button>
          </>
        )}
      </section>
    </main>
  );
}
