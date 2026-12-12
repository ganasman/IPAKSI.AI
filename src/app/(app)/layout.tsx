import { PatientGate } from "@/components/auth/PatientGate";
import { SessionReminder } from "@/components/layout/SessionReminder";
import { BottomNav } from "@/components/layout/BottomNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <PatientGate survey="required">
      <div className="flex flex-1 flex-col pb-24">{children}</div>
      <SessionReminder />
      <BottomNav />
    </PatientGate>
  );
}
