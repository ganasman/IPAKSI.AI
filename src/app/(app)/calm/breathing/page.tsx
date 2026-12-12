"use client";

import { useEffect, useReducer, useState } from "react";
import Link from "next/link";
import { BackButton } from "@/components/ui/BackButton";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ChipRadio } from "@/components/ui/ChipRadio";
import { ms } from "@/lib/i18n/ms";

/** Tarik 4s, tahan 4s, hembus 6s, dengan zikir pada setiap fasa. */
const PHASES = [
  { id: "inhale", secs: 4, dzikir: "Subḥānallāh" },
  { id: "hold", secs: 4, dzikir: "Alḥamdulillāh" },
  { id: "exhale", secs: 6, dzikir: "Allāhu Akbar" },
] as const;

interface State {
  phase: number;
  remaining: number;
  rounds: number;
  elapsed: number;
}
const initial: State = { phase: 0, remaining: PHASES[0].secs, rounds: 0, elapsed: 0 };

function reducer(s: State, action: "tick" | "reset"): State {
  if (action === "reset") return initial;
  const remaining = s.remaining - 1;
  if (remaining > 0) return { ...s, remaining, elapsed: s.elapsed + 1 };
  const phase = (s.phase + 1) % PHASES.length;
  return {
    phase,
    remaining: PHASES[phase].secs,
    rounds: phase === 0 ? s.rounds + 1 : s.rounds,
    elapsed: s.elapsed + 1,
  };
}

const mmss = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;

export default function BreathingPage() {
  const [minutes, setMinutes] = useState(3);
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const [state, dispatch] = useReducer(reducer, initial);

  const limit = minutes * 60;
  const finished = state.elapsed >= limit;
  const active = running && !finished;

  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => dispatch("tick"), 1000);
    return () => clearInterval(t);
  }, [active]);

  const phase = PHASES[state.phase];
  // Bulatan membesar semasa tarik, kekal semasa tahan, mengecil semasa hembus
  const scale = !started ? 0.6 : phase.id === "exhale" ? 0.6 : 1;

  function start() {
    dispatch("reset");
    setStarted(true);
    setRunning(true);
  }
  function stop() {
    setRunning(false);
    setStarted(false);
    dispatch("reset");
  }

  return (
    <main className="flex flex-1 flex-col gap-5 px-5 pb-6 pt-6">
      <header>
        <BackButton fallbackHref="/today" />
        <h1 className="mt-3 text-[28px] font-extrabold leading-tight text-forest">{ms.breathing.title}</h1>
        <p className="mt-1 text-sm text-muted">{ms.breathing.intro}</p>
      </header>

      {!started && (
        <fieldset>
          <legend className="text-xs font-semibold text-muted">{ms.breathing.duration}</legend>
          <div className="mt-2 flex gap-2">
            {[1, 3, 5].map((m) => (
              <ChipRadio
                key={m}
                name="duration"
                value={String(m)}
                checked={minutes === m}
                onChange={() => setMinutes(m)}
                className="h-10 px-5 text-sm font-semibold"
              >
                {ms.breathing.minutes(m)}
              </ChipRadio>
            ))}
          </div>
        </fieldset>
      )}

      {finished ? (
        <section className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <h2 className="font-heading text-2xl font-extrabold text-forest">{ms.breathing.doneTitle}</h2>
          <p className="max-w-[18rem] text-sm text-muted">{ms.breathing.doneBody(state.rounds)}</p>
          <div className="mt-2 flex gap-2">
            <Button variant="outline" onClick={stop}>
              {ms.breathing.again}
            </Button>
            <ButtonLink href="/check-in">{ms.breathing.checkIn}</ButtonLink>
          </div>
        </section>
      ) : (
        <section className="flex flex-1 flex-col items-center justify-center gap-6">
          <div className="relative grid size-72 place-items-center">
            <div className="absolute inset-0 rounded-full border border-sage-200" aria-hidden="true" />
            <div
              aria-hidden="true"
              className="grid size-64 place-items-center rounded-full bg-gradient-to-br from-sage-100 to-sage-300 transition-transform ease-in-out motion-reduce:transition-none"
              style={{
                transform: `scale(${scale})`,
                transitionDuration: started ? `${phase.secs}s` : "0.6s",
              }}
            />
            <div className="absolute text-center" role="status" aria-live="polite">
              {started ? (
                <>
                  <p className="font-heading text-2xl font-extrabold text-forest">{ms.breathing.phases[phase.id]}</p>
                  <p className="mt-1 text-sm font-semibold text-forest/80">{phase.dzikir}</p>
                  <p className="mt-1 font-heading text-3xl font-extrabold text-brand" aria-hidden="true">
                    {state.remaining}
                  </p>
                </>
              ) : (
                <p className="font-heading text-lg font-bold text-forest">{ms.breathing.phases.inhale}…</p>
              )}
            </div>
          </div>

          {started && (
            <p className="text-xs text-muted">
              {ms.breathing.rounds(state.rounds)} · {ms.breathing.remaining} {mmss(limit - state.elapsed)}
            </p>
          )}

          <div className="flex gap-3">
            {!started ? (
              <Button size="lg" onClick={start}>
                {ms.breathing.start}
              </Button>
            ) : (
              <>
                <Button size="lg" variant="outline" onClick={() => setRunning((r) => !r)}>
                  {running ? ms.breathing.pause : ms.breathing.resume}
                </Button>
                <Button size="lg" variant="soft" onClick={stop}>
                  {ms.breathing.stop}
                </Button>
              </>
            )}
          </div>
        </section>
      )}
      <Link href="/calm/dua" className="self-center text-xs font-semibold text-brand underline">
        {ms.calm.dua}
      </Link>
    </main>
  );
}
