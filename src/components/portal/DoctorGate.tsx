"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authStore } from "@/lib/session";
import { LoadingScreen } from "@/components/ui/LoadingScreen";

/** Pelindung laluan untuk doktor (mock, tanpa pengesahan sebenar). */
export function DoctorGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const auth = authStore.useValue();

  useEffect(() => {
    if (auth === null) router.replace("/welcome");
    else if (auth && auth.role === "patient") router.replace("/today");
  }, [auth, router]);

  if (!auth || auth.role !== "doctor") return <LoadingScreen />;
  return <>{children}</>;
}
