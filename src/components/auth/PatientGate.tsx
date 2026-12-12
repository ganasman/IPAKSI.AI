"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authStore, surveyStore } from "@/lib/session";
import { LoadingScreen } from "@/components/ui/LoadingScreen";

/**
 * Pelindung laluan untuk pesakit (mock, tanpa pengesahan sebenar).
 * survey="required": mesti sudah lengkapkan soal selidik (flow: Questionnaire done?).
 */
export function PatientGate({
  children,
  survey,
}: {
  children: ReactNode;
  survey: "required" | "skip";
}) {
  const router = useRouter();
  const auth = authStore.useValue();
  const done = surveyStore.useValue();

  useEffect(() => {
    if (auth === undefined || done === undefined) return;
    if (auth === null) router.replace("/welcome");
    else if (auth.role === "doctor") router.replace("/doctor");
    else if (survey === "required" && done === null) router.replace("/questionnaire");
  }, [auth, done, survey, router]);

  const ready =
    auth && auth.role === "patient" && done !== undefined && (survey === "skip" || done);
  if (!ready) return <LoadingScreen />;
  return <>{children}</>;
}
