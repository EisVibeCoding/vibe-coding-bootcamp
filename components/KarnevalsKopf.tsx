"use client";

import { useEffect, useState } from "react";

/** Ostersonntag nach der Gaußschen Osterformel (gregorianischer Kalender). */
function ostersonntag(jahr: number): Date {
  const a = jahr % 19;
  const b = Math.floor(jahr / 100);
  const c = jahr % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const monat = Math.floor((h + l - 7 * m + 114) / 31);
  const tag = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(jahr, monat - 1, tag);
}

/** Weiberfastnacht (52 Tage vor Ostern) um 11:11 Uhr – Start des Straßenkarnevals. */
function weiberfastnacht(jahr: number): Date {
  const ostern = ostersonntag(jahr);
  return new Date(jahr, ostern.getMonth(), ostern.getDate() - 52, 11, 11);
}

/** Aschermittwoch (46 Tage vor Ostern) – dann es alles vorbei. */
function aschermittwoch(jahr: number): Date {
  const ostern = ostersonntag(jahr);
  return new Date(jahr, ostern.getMonth(), ostern.getDate() - 46);
}

type Stand =
  | { modus: "countdown"; tage: number; stunden: number; minuten: number; sekunden: number; session: string }
  | { modus: "fastelovend"; session: string };

function berechneStand(jetzt: Date): Stand {
  const jahr = jetzt.getFullYear();
  const sessionStart = new Date(jahr, 10, 11, 11, 11); // 11.11. um 11:11 Uhr
  const session =
    jetzt >= sessionStart
      ? `${jahr}/${String((jahr + 1) % 100).padStart(2, "0")}`
      : `${jahr - 1}/${String(jahr % 100).padStart(2, "0")}`;

  const wf = weiberfastnacht(jahr);
  if (jetzt >= wf && jetzt < aschermittwoch(jahr)) return { modus: "fastelovend", session };

  const ziel = jetzt < wf ? wf : weiberfastnacht(jahr + 1);
  const rest = Math.max(0, Math.floor((ziel.getTime() - jetzt.getTime()) / 1000));
  return {
    modus: "countdown",
    tage: Math.floor(rest / 86400),
    stunden: Math.floor((rest % 86400) / 3600),
    minuten: Math.floor((rest % 3600) / 60),
    sekunden: rest % 60,
    session,
  };
}

function Luftschlangen({ spiegeln = false }: { spiegeln?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 220"
      className={`luftschlangen pointer-events-none absolute top-0 h-40 w-28 md:h-56 md:w-40 ${
        spiegeln ? "right-0 -scale-x-100" : "left-0"
      }`}
    >
      <path d="M10 0 C40 30 0 60 30 90 S10 150 45 180 S30 210 50 220" stroke="#E2001A" />
      <path d="M45 0 C70 25 40 55 70 80 S55 130 85 160" stroke="#FFD200" />
      <path d="M85 0 C105 20 80 45 105 65 S95 100 120 120" stroke="#00A651" />
      <path d="M120 0 C140 15 120 35 140 50 S135 75 155 90" stroke="#0072CE" />
    </svg>
  );
}

function Zahl({ wert, einheit }: { wert: number; einheit: string }) {
  return (
    <div className="flex min-w-[4.5rem] flex-col items-center rounded-xl border-2 border-[#E2001A] bg-white/90 px-3 py-2 shadow-[3px_3px_0_#FFD200]">
      <span className="text-2xl font-black tabular-nums text-[#E2001A] md:text-3xl">
        {String(wert).padStart(2, "0")}
      </span>
      <span className="text-[0.65rem] font-semibold uppercase tracking-widest text-gray-500">{einheit}</span>
    </div>
  );
}

export default function KarnevalsKopf() {
  const [stand, setStand] = useState<Stand | null>(null);

  useEffect(() => {
    setStand(berechneStand(new Date()));
    const takt = window.setInterval(() => setStand(berechneStand(new Date())), 1000);
    return () => window.clearInterval(takt);
  }, []);

  return (
    <header className="relative overflow-hidden">
      <div className="funken-streifen h-3 w-full" />
      <Luftschlangen />
      <Luftschlangen spiegeln />

      <div className="px-6 pb-2 pt-10 text-center">
        <h1 className="alaaf-titel text-5xl font-black tracking-tight md:text-7xl">Kölle Alaaf!</h1>

        <div className="mt-6 min-h-[7.5rem]" aria-live="polite">
          {stand && (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E2001A] md:text-sm">
                🎭 Session {stand.session} 🎭
              </p>
              {stand.modus === "fastelovend" ? (
                <p className="mt-3 text-2xl font-black text-[#0072CE] md:text-3xl">
                  Et es Fastelovend! Alaaf! 🥳
                </p>
              ) : (
                <>
                  <p className="mt-2 text-sm text-gray-600">Noch bis Weiberfastnacht, 11:11 Uhr:</p>
                  <div className="mt-3 flex justify-center gap-2 md:gap-3">
                    <Zahl wert={stand.tage} einheit="Tage" />
                    <Zahl wert={stand.stunden} einheit="Std" />
                    <Zahl wert={stand.minuten} einheit="Min" />
                    <Zahl wert={stand.sekunden} einheit="Sek" />
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
