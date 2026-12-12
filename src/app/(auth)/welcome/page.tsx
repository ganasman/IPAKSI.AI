import { ArrowRight, Check } from "lucide-react";
import { LogoMark } from "@/components/brand/LogoMark";
import { ButtonLink } from "@/components/ui/Button";
import { ms } from "@/lib/i18n/ms";

export default function WelcomePage() {
  return (
    <main className="flex flex-1 flex-col justify-center px-6 py-10">
      <div className="flex flex-col items-center text-center">
        <LogoMark />
        <h1 className="mt-5 text-[28px] font-extrabold leading-tight text-forest">
          {ms.welcome.title}
        </h1>
        <p className="mt-3 max-w-[16rem] text-sm text-forest/80">{ms.welcome.subtitle}</p>
        <p className="mt-6 text-xs text-muted">{ms.welcome.question}</p>
      </div>

      <div className="mt-3 flex flex-col gap-3">
        <ButtonLink href="/login/doctor" size="lg">
          {ms.welcome.asDoctor}
          <ArrowRight className="size-4" />
        </ButtonLink>
        <ButtonLink href="/login/patient" variant="outline" size="lg">
          {ms.welcome.asPatient}
          <ArrowRight className="size-4" />
        </ButtonLink>
      </div>

      <section className="mt-6 rounded-2xl bg-sage-50 p-4">
        <h2 className="text-xs font-bold">{ms.welcome.privacyTitle}</h2>
        <ul className="mt-2 space-y-1.5">
          {ms.welcome.privacy.map((line) => (
            <li key={line} className="flex items-start gap-2 text-[13px] text-forest/90">
              <Check className="mt-0.5 size-3.5 shrink-0 text-brand" aria-hidden="true" />
              {line}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
