"use client";

import { useParams } from "next/navigation";
import { Info } from "lucide-react";
import { ProfileMenu } from "@/components/layout/ProfileMenu";
import { BackButton } from "@/components/ui/BackButton";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { formatDateLong, formatTime } from "@/lib/date";
import { resolveRequest, setConsent, useConsent, type ConsentFlag } from "@/lib/consent";
import { useSessions } from "@/lib/mock/sessions";
import { ms } from "@/lib/i18n/ms";

/** Skrin persetujuan sebelum sesi: pengguna memutuskan apa yang doktor boleh lihat. */
export default function ShareConsentPage() {
  const { id } = useParams<{ id: string }>();
  const sessions = useSessions();
  const session = sessions?.find((s) => s.id === id);
  const consent = useConsent(session?.doctor.id ?? "");

  if (!sessions || !consent) return null;
  if (!session) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-sm text-muted">{ms.detail.notFound}</p>
        <ButtonLink href="/sessions" variant="outline">
          {ms.detail.backToSessions}
        </ButtonLink>
      </main>
    );
  }

  const { doctor } = session;
  const toggles = [
    { key: "moodTrends", label: ms.share.moodTrends, desc: ms.share.moodTrendsDesc },
    { key: "chatSummary", label: ms.share.chatSummary, desc: ms.share.chatSummaryDesc },
    { key: "pastRecaps", label: ms.share.pastRecaps, desc: ms.share.pastRecapsDesc },
    { key: "checkIns", label: ms.share.checkIns, desc: ms.share.checkInsDesc },
    { key: "interventionProgress", label: ms.share.interventionProgress, desc: ms.share.interventionProgressDesc },
    { key: "islamicPreference", label: ms.share.islamicPreference, desc: ms.share.islamicPreferenceDesc },
  ] as const;
  const labelOf = (k: ConsentFlag) => toggles.find((t) => t.key === k)?.label ?? k;

  return (
    <main className="flex flex-col gap-4 px-5 pb-6 pt-6">
      <header className="flex items-start justify-between">
        <div>
          <BackButton fallbackHref={`/sessions/${session.id}`} />
          <h1 className="mt-3 text-[28px] font-extrabold leading-tight text-forest">
            {ms.share.title(doctor.name)}
          </h1>
          <p className="text-xs font-semibold uppercase text-muted">
            {formatDateLong(session.start)} - {formatTime(session.start)}
          </p>
        </div>
        <ProfileMenu />
      </header>

      <div className="flex gap-3 rounded-xl bg-sage-100 p-3.5 text-[13px]">
        <Info className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
        <div>
          <p className="font-bold text-forest">{ms.share.controlTitle}</p>
          <p className="mt-0.5 text-forest/80">{ms.share.controlBody(doctor.name)}</p>
        </div>
      </div>

      {consent.voiceNotes === "asked" ? (
        <section className="rounded-2xl border-2 border-forest/40 bg-paper p-4">
          <p className="text-sm font-bold text-forest">{ms.share.voiceAsk(doctor.name)}</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button size="lg" className="rounded-xl" onClick={() => setConsent(doctor.id, { voiceNotes: "allowed" })}>
              {ms.share.allow}
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="rounded-xl"
              onClick={() => setConsent(doctor.id, { voiceNotes: "denied" })}
            >
              {ms.share.notNow}
            </Button>
          </div>
        </section>
      ) : (
        <div className="flex items-center justify-between rounded-xl bg-paper px-4 py-3 text-sm shadow-[0_2px_10px_rgba(23,56,47,0.06)]">
          <span className="font-semibold text-forest">
            {consent.voiceNotes === "allowed" ? ms.share.voiceAllowed : ms.share.voiceDenied}
          </span>
          <button
            type="button"
            onClick={() => setConsent(doctor.id, { voiceNotes: "asked" })}
            className="text-xs font-bold text-brand underline"
          >
            {ms.share.change}
          </button>
        </div>
      )}

      {consent.requested.map((key) => (
        <section key={key} className="rounded-2xl border-2 border-forest/40 bg-paper p-4">
          <p className="text-sm font-bold text-forest">{ms.share.requestFrom(doctor.name, labelOf(key))}</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button size="lg" className="rounded-xl" onClick={() => resolveRequest(doctor.id, key, true)}>
              {ms.share.allow}
            </Button>
            <Button variant="outline" size="lg" className="rounded-xl" onClick={() => resolveRequest(doctor.id, key, false)}>
              {ms.share.notNow}
            </Button>
          </div>
        </section>
      ))}

      <div className="space-y-3">
        {toggles.map((t) => (
          <Switch
            key={t.key}
            label={t.label}
            description={t.desc}
            checked={consent[t.key]}
            onChange={(v) => setConsent(doctor.id, { [t.key]: v })}
          />
        ))}
      </div>

      <div className="mt-2">
        <ButtonLink href={`/call/${session.id}`} size="lg" className="w-full rounded-xl">
          {ms.share.join}
        </ButtonLink>
        <p className="mt-2 text-center text-xs text-muted">{ms.share.joinLater}</p>
      </div>
    </main>
  );
}
