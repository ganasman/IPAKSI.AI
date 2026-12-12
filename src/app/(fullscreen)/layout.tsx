import { PatientGate } from "@/components/auth/PatientGate";

/** Layout tanpa navigasi bawah (panggilan, dsb.). */
export default function FullscreenLayout({ children }: { children: React.ReactNode }) {
  return <PatientGate survey="required">{children}</PatientGate>;
}
