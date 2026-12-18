"use client";

import { useRef, useState } from "react";
import { feuerKonfetti } from "./Konfetti";

/** Ein kleiner Tusch aus dem Synthesizer: „Tä-tä-tä, tä-tä-tä, tätäää!“ */
function spieleTusch(audio: AudioContext) {
  const start = audio.currentTime + 0.02;
  const lautstaerke = audio.createGain();
  lautstaerke.gain.value = 0.12;
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 2400;
  filter.connect(lautstaerke);
  lautstaerke.connect(audio.destination);

  const ton = (frequenzen: number[], ab: number, dauer: number) => {
    for (const frequenz of frequenzen) {
      const osz = audio.createOscillator();
      osz.type = "sawtooth";
      osz.frequency.value = frequenz;
      const huelle = audio.createGain();
      huelle.gain.setValueAtTime(0, start + ab);
      huelle.gain.linearRampToValueAtTime(0.5, start + ab + 0.02);
      huelle.gain.setValueAtTime(0.5, start + ab + dauer - 0.05);
      huelle.gain.linearRampToValueAtTime(0, start + ab + dauer);
      osz.connect(huelle);
      huelle.connect(filter);
      osz.start(start + ab);
      osz.stop(start + ab + dauer + 0.05);
    }
  };

  const fDur = [349.23, 440.0, 523.25];
  for (let gruppe = 0; gruppe < 2; gruppe++) {
    for (let schlag = 0; schlag < 3; schlag++) {
      ton(fDur, gruppe * 0.42 + schlag * 0.12, 0.09);
    }
  }
  ton([...fDur, 698.46], 0.9, 0.18);
  ton([...fDur, 698.46], 1.12, 1.0);
}

export default function AlaafButton() {
  const [zaehler, setZaehler] = useState(0);
  const [tusch, setTusch] = useState(true);
  const audioRef = useRef<AudioContext | null>(null);

  const alaaf = () => {
    const neu = zaehler + 1;
    setZaehler(neu);

    feuerKonfetti({ art: "kanonen", menge: 260 });
    feuerKonfetti({ art: "kamelle", menge: 22 });
    if (neu % 11 === 0) {
      // Jeder 11. Klick: Mega-Kamelle-Regen
      feuerKonfetti({ art: "kamelle", menge: 111 });
      feuerKonfetti({ art: "regen", menge: 333 });
    }

    if (tusch) {
      audioRef.current ??= new AudioContext();
      void audioRef.current.resume();
      spieleTusch(audioRef.current);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={alaaf}
        className="alaaf-knopf rounded-full px-10 py-4 text-2xl font-black text-white md:text-3xl"
      >
        Alaaf! 🎉
      </button>

      <div className="flex items-center gap-3 text-sm text-gray-600">
        <span aria-live="polite">
          {zaehler === 0
            ? "Drück drop – dreimol vun Hätze!"
            : zaehler % 11 === 0
              ? `${zaehler}× Alaaf – Kamelle!!! 🍬🍭`
              : `${zaehler}× Alaaf`}
        </span>
        <button
          type="button"
          onClick={() => setTusch((an) => !an)}
          aria-pressed={tusch}
          className="rounded-full border border-gray-300 bg-white/80 px-3 py-1 text-xs hover:bg-white"
        >
          {tusch ? "🎺 Tusch an" : "🔇 Tusch aus"}
        </button>
      </div>
    </div>
  );
}
