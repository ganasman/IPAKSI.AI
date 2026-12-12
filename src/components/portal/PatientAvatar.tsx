import { cn } from "@/lib/cn";

const tones = {
  urgent: "bg-[#a8452f]",
  warn: "bg-[#a9741a]",
  calm: "bg-sage-300",
  plain: "bg-sage-100 text-forest",
} as const;

/** Avatar inisial pesakit. `tone` memberi petunjuk visual, makna sebenar sentiasa ada dalam teks. */
export function PatientAvatar({
  name,
  size = 40,
  tone = "plain",
}: {
  name: string;
  size?: number;
  tone?: keyof typeof tones;
}) {
  const words = name.trim().split(/\s+/);
  const letters = (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-heading font-bold",
        tone === "plain" ? tones.plain : cn(tones[tone], "text-white"),
      )}
    >
      {letters}
    </span>
  );
}
