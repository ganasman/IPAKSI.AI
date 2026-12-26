  "use client";

import { useParams } from "next/navigation";
import { CallScreen } from "@/components/call/CallScreen";
import { ButtonLink } from "@/components/ui/Button";
import { getDoctor } from "@/lib/mock/doctors";
import { completeSession, useSessions } from "@/lib/mock/sessions";
import { ms } from "@/lib/i18n/ms";

/**
 * /call/instant  -> panggilan segera (suara) dengan doktor bertugas
 * /call/[sesi]   -> panggilan untuk sesi berjadual (suara atau video)
 */
export default function CallPage() {
  const { id } = useParams<{ id: string }>();
  const sessions = useSessions();

  if (id === "instant") {
    const doctor = getDoctor("alfie")!;
    return (
      <CallScreen
        key="instant"
        doctor={doctor}
        mode="voice"
        endHref="/today"
        connectingText={ms.call.connectingTo}
      />
    );
  }

  if (!sessions) return null;
  const session = sessions.find((s) => s.id === id);
  if (!session || session.kind === "inPerson") {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-sm text-muted">{ms.call.notFound}</p>
        <ButtonLink href="/sessions" variant="outline">
          {ms.detail.backToSessions}
        </ButtonLink>
      </main>
    );
  }
  return (
    <CallScreen
      key={session.id}
      doctor={session.doctor}
      mode={session.kind === "video" ? "video" : "voice"}
      endHref={`/sessions/${session.id}/recap`}
      onEnded={() => completeSession(session.id)}
    />
  );
}
