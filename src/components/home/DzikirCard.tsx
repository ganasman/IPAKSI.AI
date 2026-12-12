import { dzikirList } from "@/lib/mock/dzikir";
import { dayOfYear, monthShort } from "@/lib/date";
import { ms } from "@/lib/i18n/ms";

export function DzikirCard({ today }: { today: Date }) {
  const dzikir = dzikirList[dayOfYear(today) % dzikirList.length];
  return (
    <section
      aria-label={ms.today.dailyDzikir}
      className="relative rounded-2xl bg-sage-100/80 px-5 pb-5 pt-4 text-center"
    >
      <div className="flex items-start justify-between text-left">
        <h3 className="text-sm font-semibold">{ms.today.dailyDzikir}</h3>
        <div className="grid size-10 -translate-y-1 place-items-center rounded-lg bg-forest text-white">
          <div className="text-center leading-none">
            <p className="text-[8px] font-semibold uppercase">{monthShort(today)}</p>
            <p className="font-heading text-sm font-bold">{today.getDate()}</p>
          </div>
        </div>
      </div>
      <p lang="ar" dir="rtl" className="mt-1 font-arabic text-[28px] leading-[1.8] text-forest">
        {dzikir.arabic}
      </p>
      <p className="mt-1 text-xs italic text-forest/80">{dzikir.transliteration}</p>
      <p className="mx-auto mt-2 max-w-[85%] text-xs text-forest/80">“{dzikir.meaning}”</p>
    </section>
  );
}
