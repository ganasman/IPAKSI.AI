"use client";

import { useState, type FormEvent } from "react";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { ChipRadio } from "@/components/ui/ChipRadio";
import { TextField } from "@/components/ui/TextField";
import type { Frequency, InterventionType, InterventionValues } from "@/lib/care";
import { useDoctorPrefs } from "@/lib/doctor-profile";
import { duaByMood } from "@/lib/mock/dua";
import type { Patient } from "@/lib/portal";
import { ms } from "@/lib/i18n/ms";

const TYPES: InterventionType[] = ["cbt", "breathing", "sleep", "journaling", "movement", "mindfulness", "dua"];
const FREQS: Frequency[] = ["daily", "3x", "weekly"];
const WEEKS = [1, 2, 4];
const DUAS = Object.entries(duaByMood).flatMap(([mood, list]) => list.map((d, i) => ({ key: `${mood}-${i}`, d })));

export function InterventionForm({
  patient,
  initial,
  title,
  submitLabel,
  backHref,
  onSubmit,
}: {
  patient: Patient;
  initial?: Partial<InterventionValues>;
  title: string;
  submitLabel: string;
  backHref: string;
  onSubmit: (v: InterventionValues) => void;
}) {
  const prefs = useDoctorPrefs();
  const [type, setType] = useState<InterventionType>(initial?.type ?? "cbt");
  const [name, setName] = useState(initial?.title ?? "");
  const [instructions, setInstructions] = useState(initial?.instructions ?? "");
  const [frequency, setFrequency] = useState<Frequency>(initial?.frequency ?? "daily");
  const [weeks, setWeeks] = useState(initial?.weeks ?? 2);
  const [reminder, setReminder] = useState(initial?.reminder ?? "20:30");
  const [duaKey, setDuaKey] = useState(() => DUAS.find((x) => x.d.arabic === initial?.dua?.arabic)?.key ?? "");
  const [error, setError] = useState<string | null>(null);

  const isDua = type === "dua";
  const blockedPatient = isDua && !patient.consent.islamicPreference;
  const types = TYPES.filter((t) => t !== "dua" || prefs.islamic || initial?.type === "dua");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError(ms.drc.form.titleRequired);
    const dua = DUAS.find((x) => x.key === duaKey)?.d;
    if (isDua && !dua) return setError(ms.drc.form.duaRequired);
    if (!isDua && !instructions.trim()) return setError(ms.drc.form.instructionsRequired);
    setError(null);
    onSubmit({
      type,
      title: name.trim(),
      instructions: isDua ? instructions.trim() || dua!.meaning : instructions.trim(),
      frequency,
      weeks,
      reminder: reminder || "20:30",
      dua: isDua && dua ? { arabic: dua.arabic, transliteration: dua.transliteration, meaning: dua.meaning } : undefined,
    });
  }

  return (
    <main className="flex flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <div className="flex items-center gap-3">
          <BackButton fallbackHref={backHref} />
          <p className="text-xs text-muted">{ms.drc.form.forPatient(patient.name)}</p>
        </div>
        <h1 className="mt-3 text-[28px] font-extrabold text-forest">{title}</h1>
        <p className="text-xs text-muted">{ms.drc.form.adds}</p>
      </header>

      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <fieldset>
          <legend className="text-sm font-bold text-forest">{ms.drc.form.type}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {types.map((t) => (
              <ChipRadio
                key={t}
                name="type"
                value={t}
                checked={type === t}
                onChange={(v) => setType(v as InterventionType)}
                className="h-9 px-4 text-xs font-semibold"
                checkedClassName="border-ink bg-ink text-white"
              >
                {ms.drp.care.types[t]}
              </ChipRadio>
            ))}
          </div>
        </fieldset>

        <TextField label={ms.drc.form.title} value={name} onChange={setName} maxLength={80} />

        {isDua && (
          <div>
            <label htmlFor="dua" className="text-sm font-bold text-forest">
              {ms.drc.form.pickDua}
            </label>
            <select
              id="dua"
              value={duaKey}
              onChange={(e) => setDuaKey(e.target.value)}
              className="mt-1.5 h-12 w-full rounded-xl border border-line bg-white px-3 text-sm"
            >
              <option value="">{ms.drc.form.pickDua}</option>
              {DUAS.map((x) => (
                <option key={x.key} value={x.key}>
                  {x.d.transliteration}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-muted">{ms.drc.form.duaNote}</p>
            {blockedPatient && (
              <p role="alert" className="mt-2 rounded-lg bg-meter-yellow/20 p-3 text-xs text-[#6b4a0d]">
                {ms.drc.form.islamicBlockedPatient}
              </p>
            )}
          </div>
        )}

        <div>
          <label htmlFor="instr" className="text-sm font-bold text-forest">
            {ms.drc.form.instructions}
          </label>
          <textarea
            id="instr"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={4}
            maxLength={800}
            className="mt-1.5 w-full resize-none rounded-xl border border-line bg-white p-3 text-sm"
          />
        </div>

        <fieldset>
          <legend className="text-sm font-bold text-forest">{ms.drc.form.howOften}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {FREQS.map((f) => (
              <ChipRadio
                key={f}
                name="freq"
                value={f}
                checked={frequency === f}
                onChange={(v) => setFrequency(v as Frequency)}
                className="h-9 px-4 text-xs font-semibold"
                checkedClassName="border-ink bg-ink text-white"
              >
                {ms.drp.care.freq[f]}
              </ChipRadio>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-3">
          <fieldset>
            <legend className="text-sm font-bold text-forest">{ms.drc.form.forWeeks}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {WEEKS.map((w) => (
                <ChipRadio
                  key={w}
                  name="weeks"
                  value={String(w)}
                  checked={weeks === w}
                  onChange={() => setWeeks(w)}
                  className="h-9 px-3 text-xs font-semibold"
                  checkedClassName="border-ink bg-ink text-white"
                >
                  {ms.drc.form.weeks(w)}
                </ChipRadio>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="rem" className="text-sm font-bold text-forest">
              {ms.drc.form.reminder}
            </label>
            <input
              id="rem"
              type="time"
              value={reminder}
              onChange={(e) => setReminder(e.target.value)}
              className="mt-2 h-10 w-full rounded-xl border border-line bg-white px-3 text-sm"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full rounded-xl" disabled={blockedPatient}>
          {submitLabel} →
        </Button>
      </form>
    </main>
  );
}
