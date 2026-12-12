"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, ClipboardList, Lock, Settings } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useDoctorProfile } from "@/lib/doctor-profile";
import { useDoctorName } from "@/lib/portal";
import { signOut } from "@/lib/session";
import { ms } from "@/lib/i18n/ms";

const rows = [
  { href: "/doctor/profile/security", title: ms.dr.profile.security, sub: ms.dr.profile.securitySub, Icon: Lock },
  { href: "/doctor/profile/preferences", title: ms.dr.profile.prefs, sub: ms.dr.profile.prefsSub, Icon: Settings },
  { href: "/doctor/profile/audit", title: ms.dr.profile.audit, sub: ms.dr.profile.auditSub, Icon: ClipboardList },
];

export default function DoctorProfilePage() {
  const router = useRouter();
  const name = useDoctorName();
  const profile = useDoctorProfile();

  return (
    <main className="flex flex-col gap-4 px-5 pb-6 pt-8">
      <h1 className="text-[28px] font-extrabold text-forest">{ms.dr.profile.title}</h1>

      <section className="flex items-center gap-4 rounded-2xl bg-sage-100 p-4">
        <Avatar name={name} size={72} />
        <div className="min-w-0">
          <p className="font-heading text-xl font-extrabold text-forest">{name}</p>
          <p className="text-sm text-forest/80">{profile.title}</p>
          {profile.email ? (
            <p className="truncate text-xs text-forest/70">{profile.email}</p>
          ) : (
            <Link href="/doctor/profile/edit" className="text-xs font-semibold text-forest underline">
              {ms.dr.profile.addEmail}
            </Link>
          )}
        </div>
      </section>

      <ButtonLink href="/doctor/profile/edit" size="lg" className="w-full">
        {ms.dr.profile.edit}
      </ButtonLink>

      <ul className="space-y-2.5">
        {rows.map(({ href, title, sub, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex items-center gap-3 rounded-xl bg-paper px-4 py-3.5 shadow-[0_2px_10px_rgba(23,56,47,0.06)]"
            >
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{title}</span>
                <span className="block text-xs text-muted">{sub}</span>
              </span>
              <ChevronRight className="size-5" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>

      <Button
        variant="outline"
        size="lg"
        className="w-full"
        onClick={() => {
          signOut();
          router.replace("/welcome");
        }}
      >
        {ms.dr.profile.signOut}
      </Button>
    </main>
  );
}
