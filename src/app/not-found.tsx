import { Mascot } from "@/components/brand/Mascot";
import { ButtonLink } from "@/components/ui/Button";
import { ms } from "@/lib/i18n/ms";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
      <Mascot className="size-28" mood="calm" />
      <h1 className="mt-2 text-2xl font-extrabold text-forest">{ms.errors.notFoundTitle}</h1>
      <p className="text-sm text-muted">{ms.errors.notFoundBody}</p>
      <ButtonLink href="/" className="mt-2">
        {ms.errors.home}
      </ButtonLink>
    </main>
  );
}
