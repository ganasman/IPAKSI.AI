"use client";

import { useParams } from "next/navigation";
import { BookingForm } from "@/components/sessions/BookingForm";
import { ButtonLink } from "@/components/ui/Button";
import { useSessions } from "@/lib/mock/sessions";
import { ms } from "@/lib/i18n/ms";

export default function ReschedulePage() {
  const { id } = useParams<{ id: string }>();
  const sessions = useSessions();
  if (!sessions) return null;
  const session = sessions.find((s) => s.id === id);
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
  return <BookingForm doctorId={session.doctor.id} rescheduleId={session.id} />;
}
