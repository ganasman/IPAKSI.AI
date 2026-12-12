import { DoctorBottomNav } from "@/components/portal/DoctorBottomNav";
import { DoctorGate } from "@/components/portal/DoctorGate";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <DoctorGate>
      <div className="flex flex-1 flex-col pb-24">{children}</div>
      <DoctorBottomNav />
    </DoctorGate>
  );
}
