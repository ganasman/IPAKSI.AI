"use client";

import { useState } from "react";
import { Phone, Plus, X } from "lucide-react";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { emptyPlan, safetyStore, telHref, type Contact, type SafetyPlan } from "@/lib/safetyPlan";
import { ms } from "@/lib/i18n/ms";

const MAX_CONTACTS = 3;
const uid = () => Math.random().toString(36).slice(2, 9);

function Area({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-bold text-forest">
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={`${id}-hint`}
        rows={3}
        maxLength={600}
        className="mt-1.5 w-full resize-none rounded-xl border border-line bg-white p-3 text-sm"
      />
      <p id={`${id}-hint`} className="mt-1 text-[11px] text-muted">
        {hint}
      </p>
    </div>
  );
}

export default function SafetyPlanPage() {
  // Halaman ini hanya dirender selepas hydrate (PatientGate), jadi selamat membaca storan di sini.
  const [plan, setPlan] = useState<SafetyPlan>(() => safetyStore.get() ?? emptyPlan);
  const [saved, setSaved] = useState(false);

  const patch = (p: Partial<SafetyPlan>) => {
    setSaved(false);
    setPlan((cur) => ({ ...cur, ...p }));
  };
  const setContact = (id: string, p: Partial<Contact>) =>
    patch({ contacts: plan.contacts.map((c) => (c.id === id ? { ...c, ...p } : c)) });

  function save() {
    safetyStore.set({
      ...plan,
      contacts: plan.contacts.filter((c) => c.name.trim() && c.phone.trim()),
    });
    setSaved(true);
  }

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/today" />
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{ms.safety.title}</h1>
        <p className="mt-1 text-sm text-muted">{ms.safety.intro}</p>
      </header>

      <a
        href="tel:999"
        className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-danger text-base font-extrabold text-white"
      >
        <Phone className="size-5" aria-hidden="true" />
        {ms.safety.call999}
      </a>

      <Area id="warning" label={ms.safety.warning} hint={ms.safety.warningHint} value={plan.warning} onChange={(v) => patch({ warning: v })} />
      <Area id="calming" label={ms.safety.calming} hint={ms.safety.calmingHint} value={plan.calming} onChange={(v) => patch({ calming: v })} />
      <Area id="safeenv" label={ms.safety.safeEnv} hint={ms.safety.safeEnvHint} value={plan.safeEnv} onChange={(v) => patch({ safeEnv: v })} />

      <section aria-labelledby="contacts-title">
        <h2 id="contacts-title" className="text-sm font-bold text-forest">
          {ms.safety.contacts}
        </h2>
        <ul className="mt-2 space-y-3">
          {plan.contacts.map((c, i) => (
            <li key={c.id} className="rounded-xl bg-paper p-3 shadow-[0_2px_10px_rgba(23,56,47,0.06)]">
              <div className="flex gap-2">
                <input
                  value={c.name}
                  onChange={(e) => setContact(c.id, { name: e.target.value })}
                  aria-label={`${ms.safety.contactName} ${i + 1}`}
                  placeholder={ms.safety.contactName}
                  maxLength={40}
                  className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-white px-3 text-sm"
                />
                <input
                  value={c.phone}
                  onChange={(e) => setContact(c.id, { phone: e.target.value })}
                  aria-label={`${ms.safety.contactPhone} ${i + 1}`}
                  placeholder={ms.safety.contactPhone}
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={20}
                  className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-white px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => patch({ contacts: plan.contacts.filter((x) => x.id !== c.id) })}
                  aria-label={ms.safety.removeContact(c.name || String(i + 1))}
                  className="grid size-10 shrink-0 place-items-center rounded-lg text-muted"
                >
                  <X className="size-4" />
                </button>
              </div>
              {c.name.trim() && c.phone.trim() && (
                <a href={telHref(c.phone)} className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-brand underline">
                  <Phone className="size-3.5" aria-hidden="true" />
                  {ms.safety.callContact(c.name)}
                </a>
              )}
            </li>
          ))}
        </ul>
        {plan.contacts.length < MAX_CONTACTS ? (
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => patch({ contacts: [...plan.contacts, { id: uid(), name: "", phone: "" }] })}
          >
            <Plus className="size-4" aria-hidden="true" />
            {ms.safety.addContact}
          </Button>
        ) : (
          <p className="mt-2 text-xs text-muted">{ms.safety.maxContacts}</p>
        )}
      </section>

      <div>
        <Button size="lg" className="w-full rounded-xl" onClick={save}>
          {ms.safety.save}
        </Button>
        {saved && (
          <p role="status" className="mt-2 text-center text-sm font-medium text-brand">
            {ms.safety.saved}
          </p>
        )}
      </div>
    </main>
  );
}
