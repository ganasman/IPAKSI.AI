import { Mascot } from "@/components/brand/Mascot";
import { ButtonLink } from "@/components/ui/Button";
import { ms } from "@/lib/i18n/ms";

export function ComingSoon({ path }: { path: string }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
      <Mascot className="size-28" mood="calm" />
      <h1 className="mt-2 text-2xl font-extrabold text-forest">{ms.common.comingSoonTitle}</h1>
      <p className="text-sm text-muted">{ms.dr.soon}</p>
      <p className="rounded-full bg-sage-50 px-3 py-1 text-xs text-muted">{path}</p>
      <ButtonLink href="/doctor" variant="outline" className="mt-2">
        {ms.common.backToToday}
      </ButtonLink>
    </main>
  );
}
