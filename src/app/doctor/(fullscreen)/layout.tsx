import { DoctorGate } from "@/components/portal/DoctorGate";

export default function DoctorFullscreenLayout({ children }: { children: React.ReactNode }) {
  return <DoctorGate>{children}</DoctorGate>;
}
