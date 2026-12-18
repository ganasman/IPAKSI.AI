import { useId } from "react";
import { cn } from "@/lib/cn";

/** Maskot bulat IPAKSI.AI. Hiasan sahaja (aria-hidden). */
export function Mascot({
  className,
  mood = "smile",
}: {
  className?: string;
  mood?: "smile" | "calm";
}) {
  const uid = useId();
  const g = `${uid}-sphere`;
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={cn("drop-shadow-[0_10px_14px_rgba(30,111,97,0.25)]", className)}
    >
      <defs>
        <radialGradient id={g} cx="35%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#f1f8f2" />
          <stop offset="45%" stopColor="#b4d6c0" />
          <stop offset="100%" stopColor="#6fa98c" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill={`url(#${g})`} />
      <circle cx="40" cy="70" r="6" fill="#f0a9a4" opacity="0.45" />
      <circle cx="82" cy="70" r="6" fill="#f0a9a4" opacity="0.45" />
      <circle cx="47" cy="55" r="1.8" fill="#14332b" />
      <circle cx="75" cy="55" r="1.8" fill="#14332b" />
      <path d="M60 56 L57 64 L62 64" fill="none" stroke="#14332b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d={mood === "smile" ? "M50 72 Q61 82 72 72" : "M52 74 Q61 78 70 74"}
        fill="none"
        stroke="#14332b"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
