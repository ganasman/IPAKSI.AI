"use client";

import { useParams } from "next/navigation";
import { ComingSoon } from "@/components/portal/ComingSoon";

/** Sementara: laluan doktor yang belum dibina. Padam bila semua halaman siap. */
export default function DoctorComingSoon() {
  const params = useParams<{ rest: string[] }>();
  return <ComingSoon path={"/doctor/" + (params.rest ?? []).join("/")} />;
}
