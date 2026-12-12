"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Mic, MicOff, PhoneOff, Video, VideoOff, Volume2, VolumeX } from "lucide-react";
import { Mascot } from "@/components/brand/Mascot";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { authStore } from "@/lib/session";
/** Peserta panggilan: doktor (sisi pesakit) atau pesakit (sisi doktor). */
export interface Participant {
  name: string;
  tagline: string;
}
import { ms } from "@/lib/i18n/ms";
import { cn } from "@/lib/cn";

const CONNECT_MS = 2800;

function mmss(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}.${String(s).padStart(2, "0")}`;
}

function Control({
  label,
  active = true,
  onClick,
  children,
  danger,
  video,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  danger?: boolean;
  video?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={danger ? undefined : active}
      className={cn(
        "grid size-14 place-items-center rounded-full transition-colors",
        danger
          ? "bg-danger text-white"
          : video
            ? "bg-white/90 text-brand"
            : active
              ? "bg-white/70 text-brand"
              : "bg-forest text-white",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Skrin panggilan (mock): Menyambung -> Bersambung -> pemasa.
 * Audio/video sebenar disambungkan pada tahap BE.
 */
export function CallScreen({
  doctor,
  mode,
  endHref,
  connectingText,
  onEnded,
}: {
  doctor: Participant;
  mode: "voice" | "video";
  endHref: string;
  connectingText?: string;
  onEnded?: () => void;
}) {
  const router = useRouter();
  const auth = authStore.useValue();
  const [connected, setConnected] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [speaker, setSpeaker] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [confirmEnd, setConfirmEnd] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setConnected(true), CONNECT_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!connected) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [connected]);

  const video = mode === "video";
  const showVideoBg = video && connected;
  const end = () => {
    onEnded?.();
    router.replace(endHref);
  };

  return (
    <main
      className={cn(
        "relative flex min-h-dvh flex-1 flex-col items-center px-6 pb-10 pt-6",
        showVideoBg
          ? "bg-gradient-to-b from-forest via-ink to-[#0f2a24] text-white"
          : "bg-gradient-to-b from-sage-50 via-sage-100 to-sage-200 text-forest",
      )}
    >
      <button
        type="button"
        onClick={() => setConfirmEnd(true)}
        className="flex items-center gap-1 self-start text-sm font-semibold"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        {ms.call.back}
      </button>

      <div className="mt-8 text-center" role="status" aria-live="polite">
        {!connected ? (
          <>
            <h1 className="font-heading text-[32px] font-extrabold text-brand">{ms.call.connecting}</h1>
            <p className="mt-1 text-xs">{connectingText ?? doctor.tagline}</p>
          </>
        ) : (
          <>
            <p className="text-xs font-bold">{seconds < 3 ? ms.call.connected : mmss(seconds)}</p>
            <h1 className={cn("font-heading text-[32px] font-extrabold", showVideoBg ? "text-white" : "text-brand")}>
              {doctor.name}
            </h1>
            <p className={cn("text-xs", showVideoBg ? "text-white/80" : "text-brand/80")}>{doctor.tagline}</p>
          </>
        )}
      </div>

      <div className="relative mt-10 grid flex-1 place-items-center">
        {/* cincin berdenyut */}
        {[0, 1].map((i) => (
          <span
            key={i}
            aria-hidden="true"
            className={cn(
              "absolute size-64 rounded-full border",
              showVideoBg ? "border-white/20" : "border-white/70",
            )}
            style={{ animation: `pulse-ring 2.6s ease-out ${i * 1.3}s infinite` }}
          />
        ))}
        {!connected ? (
          <Mascot className="size-44" />
        ) : (
          <div className="rounded-full border-4 border-white/70 p-2">
            <Avatar name={doctor.name} size={showVideoBg ? 176 : 144} />
          </div>
        )}
      </div>

      {showVideoBg && (
        <div className="absolute bottom-32 right-5 grid h-28 w-20 place-items-center rounded-xl border border-white/30 bg-ink/70 text-center text-[10px]">
          {cameraOn ? (
            <Avatar name={auth?.name ?? "U"} size={36} className="bg-sage-300" />
          ) : (
            <VideoOff className="size-5" aria-hidden="true" />
          )}
          <span className="-mt-3">{ms.call.you}</span>
        </div>
      )}

      {!micOn && connected && (
        <p
          className={cn(
            "mb-3 rounded-full px-3 py-1 text-xs font-semibold",
            showVideoBg ? "bg-white/15" : "bg-forest/10",
          )}
        >
          {ms.call.mutedBadge}
        </p>
      )}

      <div className="flex items-center gap-4">
        <Control label={ms.call.speaker} active={speaker} onClick={() => setSpeaker((v) => !v)} video={showVideoBg}>
          {speaker ? <Volume2 className="size-6" /> : <VolumeX className="size-6" />}
        </Control>
        <Control
          label={micOn ? ms.call.mute : ms.call.unmute}
          active={micOn}
          onClick={() => setMicOn((v) => !v)}
          video={showVideoBg}
        >
          {micOn ? <Mic className="size-6" /> : <MicOff className="size-6" />}
        </Control>
        {video && (
          <Control
            label={cameraOn ? ms.call.cameraOff : ms.call.cameraOn}
            active={cameraOn}
            onClick={() => setCameraOn((v) => !v)}
            video={showVideoBg}
          >
            {cameraOn ? <Video className="size-6" /> : <VideoOff className="size-6" />}
          </Control>
        )}
        <Control label={ms.call.end} onClick={() => setConfirmEnd(true)} danger>
          <PhoneOff className="size-6" />
        </Control>
      </div>

      {confirmEnd && (
        <Dialog
          title={ms.call.endTitle}
          onClose={() => setConfirmEnd(false)}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => setConfirmEnd(false)}>
                {ms.call.stay}
              </Button>
              <Button size="sm" className="bg-danger hover:bg-danger/90" onClick={end}>
                {ms.call.endConfirm}
              </Button>
            </>
          }
        >
          {ms.call.endBody}
        </Dialog>
      )}
    </main>
  );
}
