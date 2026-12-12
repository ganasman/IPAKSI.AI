import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

export type StressLevel = "high" | "moderate" | "low";
export const stressLevel = (stress: number): StressLevel => (stress >= 7 ? "high" : stress >= 4 ? "moderate" : "low");

const pill: Record<StressLevel, string> = {
  high: "bg-danger/15 text-[#8f2f22]",
  moderate: "bg-meter-yellow/30 text-[#6b4a0d]",
  low: "bg-meter-green/20 text-forest",
};
const bar: Record<StressLevel, string> = { high: "bg-[#a8452f]", moderate: "bg-[#c9971f]", low: "bg-sage-400" };

/** Tahap tekanan sebagai teks (bukan warna sahaja). */
export function LevelPill({ stress }: { stress: number }) {
  const level = stressLevel(stress);
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-bold", pill[level])}>
      {ms.drp.patients.level[level]}
    </span>
  );
}

export function StressBar({ stress }: { stress: number }) {
  const level = stressLevel(stress);
  return (
    <div>
      <div className="flex justify-between text-[10px] text-muted">
        <span>{ms.drp.patients.stress}</span>
        <span className="font-semibold">{stress}/10</span>
      </div>
      <div
        role="meter"
        aria-label={ms.drp.patients.stress}
        aria-valuemin={0}
        aria-valuemax={10}
        aria-valuenow={stress}
        className="mt-1 h-1.5 rounded-full bg-sage-100"
      >
        <div className={cn("h-full rounded-full", bar[level])} style={{ width: `${stress * 10}%` }} />
      </div>
    </div>
  );
}

export function ConsentChip({ patientId }: { patientId: string }) {
  return (
    <Link
      href={`/doctor/patients/${patientId}/consent`}
      className="flex items-center gap-1.5 rounded-full border border-forest/60 px-3 py-1.5 text-xs font-semibold text-forest"
    >
      <ShieldCheck className="size-3.5" aria-hidden="true" />
      {ms.drp.overview.consent}
    </Link>
  );
}

export function PatientNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
      <p className="text-sm text-muted">{ms.drp.patients.notFound}</p>
      <ButtonLink href="/doctor/patients" variant="outline">
        {ms.drp.patients.back}
      </ButtonLink>
    </main>
  );
}
