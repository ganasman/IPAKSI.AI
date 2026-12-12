import { cn } from "@/lib/cn";

const tones = ["bg-sage-300", "bg-brand", "bg-sage-400", "bg-sage-500"];

/** Avatar inisial (ganti foto sehingga gambar sebenar diberikan). */
export function Avatar({
  name,
  size = 48,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const letters = name.replace(/^Dr\.?\s*/i, "").trim().slice(0, 2);
  const tone = tones[name.length % tones.length];
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-heading font-bold text-white",
        tone,
        className,
      )}
    >
      {letters}
    </span>
  );
}
