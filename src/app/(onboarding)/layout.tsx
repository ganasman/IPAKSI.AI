import { PatientGate } from "@/components/auth/PatientGate";

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <PatientGate survey="skip">{children}</PatientGate>;
}
