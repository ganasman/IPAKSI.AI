import { cn } from "@/lib/cn";

/** Lengkung sepusat hiasan (seperti pada desain). */
export function Arcs({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      className={cn("pointer-events-none", className)}
    >
      {[30, 55, 80, 105, 130].map((r) => (
        <circle key={r} cx="200" cy="0" r={r} strokeWidth="1" />
      ))}
    </svg>
  );
}
