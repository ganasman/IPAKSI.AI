import { Navigation, Phone } from "lucide-react";
import { Mascot } from "@/components/brand/Mascot";
import { Sparkle } from "@/components/brand/Sparkle";
import { ButtonLink } from "@/components/ui/Button";
import { ms } from "@/lib/i18n/ms";

export function HeroCard() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#d9e8dc] via-[#c3dccb] to-[#a9cdb7] p-5 pb-6">
      <p className="flex items-center gap-1.5 text-xs font-medium text-brand">
        <Sparkle className="size-3" />
        {ms.today.heroEyebrow}
      </p>
      <h2 className="mt-2 max-w-[75%] text-[28px] font-extrabold leading-[1.1] text-forest">
        {ms.today.heroTitle}
      </h2>
      <p className="mt-2 max-w-[70%] text-[13px] leading-snug text-forest/60">
        {ms.today.heroBody}
      </p>
      <div className="mt-5 flex max-w-[64%] flex-wrap gap-2">
        <ButtonLink href="/call/instant" size="sm">
          <Phone className="size-3.5" />
          {ms.today.startCall}
        </ButtonLink>
        <ButtonLink href="/IPAKSI.AI" variant="white" size="sm">
          <Navigation className="size-3.5" />
          {ms.today.startIPAKSI.AI}
        </ButtonLink>
      </div>
      <Mascot className="absolute -bottom-2 -right-1 size-[116px]" />
    </section>
  );
}

