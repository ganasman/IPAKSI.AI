"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { DoctorGate } from "@/components/portal/DoctorGate";
import { QuickSignInList } from "@/components/portal/QuickSignInList";
import { Button } from "@/components/ui/Button";
import { patchDevice } from "@/lib/doctor-device";
import { ms } from "@/lib/i18n/ms";

function Setup() {
  const router = useRouter();
  function finish() {
    patchDevice({ setupSeen: true });
    router.replace("/doctor");
  }
  return (
    <main className="flex flex-1 flex-col px-6 pb-8 pt-10">
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{ms.dr.auth.setupEyebrow}</p>
      <h1 className="mt-1 text-[28px] font-extrabold leading-tight text-forest">{ms.dr.auth.setupTitle}</h1>
      <p className="mt-2 text-sm text-forest/80">{ms.dr.auth.setupBody}</p>
      <div className="mt-5">
        <QuickSignInList />
      </div>
      <p className="mt-4 rounded-xl bg-sage-100 p-3.5 text-xs text-forest">{ms.dr.auth.setupNote}</p>
      <div className="mt-6 space-y-3">
        <Button size="lg" className="w-full" onClick={finish}>
          {ms.dr.auth.done}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
        <Button variant="outline" size="lg" className="w-full" onClick={finish}>
          {ms.dr.auth.notNow}
        </Button>
      </div>
    </main>
  );
}

export default function DoctorSetupPage() {
  return (
    <DoctorGate>
      <Setup />
    </DoctorGate>
  );
}
