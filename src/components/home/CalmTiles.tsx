import Link from "next/link";
import { BookHeart, HandHeart, ShieldPlus, Wind } from "lucide-react";
import { ms } from "@/lib/i18n/ms";

const tiles = [
  { href: "/calm/dua", title: ms.calm.dua, desc: ms.calm.duaDesc, Icon: HandHeart },
  { href: "/calm/breathing", title: ms.calm.breathing, desc: ms.calm.breathingDesc, Icon: Wind },
  { href: "/calm/journal", title: ms.calm.journal, desc: ms.calm.journalDesc, Icon: BookHeart },
  { href: "/calm/safety-plan", title: ms.calm.safety, desc: ms.calm.safetyDesc, Icon: ShieldPlus },
];

export function CalmTiles() {
  return (
    <section aria-labelledby="calm-title">
      <h2 id="calm-title" className="font-heading text-lg font-bold">
        {ms.calm.title}
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-3">
        {tiles.map(({ href, title, desc, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full flex-col rounded-2xl bg-sage-100/80 p-4 text-forest transition-colors hover:bg-sage-100"
            >
              <Icon className="size-6 text-brand" aria-hidden="true" />
              <span className="mt-2 font-heading text-sm font-bold">{title}</span>
              <span className="text-[11px] text-forest/70">{desc}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
