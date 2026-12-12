"use client";

import { useParams } from "next/navigation";
import { BookingForm } from "@/components/sessions/BookingForm";

export default function BookSessionPage() {
  const { doctorId } = useParams<{ doctorId: string }>();
  return <BookingForm doctorId={doctorId} />;
}
