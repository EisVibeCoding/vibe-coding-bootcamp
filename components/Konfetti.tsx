"use client";

import { useEffect, useRef } from "react";

// Kölsche Farben (Rot-Wiess) plus bunte Fastelovends-Farben
const FARBEN = ["#E2001A", "#FFFFFF", "#FFD200", "#00A651", "#0072CE", "#FF5FA2", "#FF8C00"];
// Kamelle & Strüßjer – wat beim Zoch so durch de Luff fliegt
const KAMELLE = ["🍬", "🍭", "🌷", "🍫", "🎉", "🎊"];

type Form = "rechteck" | "kreis" | "emoji";

type Teilchen = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  groesse: number;
  farbe: string;
  dreh: number;
  drehV: number;
  wackel: number;
  wackelV: number;
  form: Form;
  emoji: string;
};

export type KonfettiArt = "explosion" | "kanonen" | "regen" | "kamelle";

export type KonfettiDetail = {
  art: KonfettiArt;
  x?: number;
  y?: number;
  menge?: number;
};

/** Löst von überall auf der Seite Konfetti aus. */
export function feuerKonfetti(detail: KonfettiDetail) {
  window.dispatchEvent(new CustomEvent<KonfettiDetail>("konfetti", { detail }));
}

const zufall = (min: number, max: number) => min + Math.random() * (max - min);
const eins = <T,>(liste: T[]) => liste[Math.floor(Math.random() * liste.length)];

export default function Konfetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const wenigerBewegung = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const faktor = wenigerBewegung ? 0.2 : 1;
    const MAX_TEILCHEN = 1600;

    let teilchen: Teilchen[] = [];
    let laeuft = false;
    let letzteZeit = 0;
    let breite = window.innerWidth;
    let hoehe = window.innerHeight;

    const groesseAnpassen = () => {
      const dpr = window.devicePixelRatio || 1;
      breite = window.innerWidth;
      hoehe = window.innerHeight;
      canvas.width = breite * dpr;
      canvas.height = hoehe * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    groesseAnpassen();

    const erzeuge = (x: number, y: number, winkel: number, tempo: number, form?: Form) => {
      if (teilchen.length >= MAX_TEILCHEN) return;
      const f: Form = form ?? (Math.random() < 0.7 ? "rechteck" : "kreis");
      teilchen.push({
        x,
        y,
        vx: Math.cos(winkel) * tempo,
        vy: Math.sin(winkel) * tempo,
        groesse: f === "emoji" ? zufall(22, 34) : zufall(6, 12),
        farbe: eins(FARBEN),
        dreh: zufall(0, Math.PI * 2),
        drehV: zufall(-0.2, 0.2),
        wackel: zufall(0, Math.PI * 2),
        wackelV: zufall(0.05, 0.12),
        form: f,
        emoji: eins(KAMELLE),
      });
    };

    const feuer = ({ art, x, y, menge }: KonfettiDetail) => {
      const anzahl = Math.round((menge ?? 80) * faktor);

      if (art === "explosion") {
        const px = x ?? breite / 2;
        const py = y ?? hoehe / 2;
        for (let i = 0; i < anzahl; i++) {
          erzeuge(px, py, zufall(0, Math.PI * 2), zufall(3, 11));
        }
      }

      if (art === "kanonen") {
        // Zwei Konfettikanonen unten links und unten rechts
        for (let i = 0; i < anzahl; i++) {
          const links = i % 2 === 0;
          const winkel = links ? zufall(-1.35, -0.85) : zufall(-2.3, -1.8);
          erzeuge(links ? 0 : breite, hoehe, winkel, zufall(12, 22));
        }
      }

      if (art === "regen") {
        for (let i = 0; i < anzahl; i++) {
          erzeuge(zufall(0, breite), zufall(-hoehe * 0.6, -10), Math.PI / 2, zufall(1, 4));
        }
      }

      if (art === "kamelle") {
        for (let i = 0; i < anzahl; i++) {
          erzeuge(zufall(0, breite), zufall(-hoehe, -20), Math.PI / 2, zufall(2, 5), "emoji");
        }
      }

      if (!laeuft) {
        laeuft = true;
        letzteZeit = performance.now();
        requestAnimationFrame(schritt);
      }
    };

    const schritt = (jetzt: number) => {
      const dt = Math.min(2.5, (jetzt - letzteZeit) / 16.67);
      letzteZeit = jetzt;
      ctx.clearRect(0, 0, breite, hoehe);

      for (const t of teilchen) {
        t.vy += 0.22 * dt; // Schwerkraft
        t.vx *= Math.pow(0.985, dt); // Luftwiderstand
        t.vy *= Math.pow(0.985, dt);
        if (t.form !== "emoji" && t.vy > 3.2) t.vy = 3.2; // Konfetti segelt
        t.wackel += t.wackelV * dt;
        t.dreh += t.drehV * dt;
        t.x += (t.vx + Math.sin(t.wackel) * 0.9) * dt;
        t.y += t.vy * dt;

        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.rotate(t.dreh);

        if (t.form === "emoji") {
          ctx.font = `${t.groesse}px serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(t.emoji, 0, 0);
        } else {
          ctx.scale(1, Math.cos(t.wackel)); // Umdrehen in der Luft
          ctx.fillStyle = t.farbe;
          if (t.farbe === "#FFFFFF") {
            ctx.strokeStyle = "rgba(226, 0, 26, 0.35)";
            ctx.lineWidth = 1;
          }
          if (t.form === "kreis") {
            ctx.beginPath();
            ctx.arc(0, 0, t.groesse / 2, 0, Math.PI * 2);
            ctx.fill();
            if (t.farbe === "#FFFFFF") ctx.stroke();
          } else {
            ctx.fillRect(-t.groesse / 2, -t.groesse / 4, t.groesse, t.groesse / 2);
            if (t.farbe === "#FFFFFF") ctx.strokeRect(-t.groesse / 2, -t.groesse / 4, t.groesse, t.groesse / 2);
          }
        }
        ctx.restore();
      }

      teilchen = teilchen.filter((t) => t.y < hoehe + 60 && t.x > -100 && t.x < breite + 100);

      if (teilchen.length > 0) {
        requestAnimationFrame(schritt);
      } else {
        laeuft = false;
        ctx.clearRect(0, 0, breite, hoehe);
      }
    };

    const beiKonfetti = (e: Event) => feuer((e as CustomEvent<KonfettiDetail>).detail);
    const beiKlick = (e: PointerEvent) => feuer({ art: "explosion", x: e.clientX, y: e.clientY, menge: 60 });

    window.addEventListener("konfetti", beiKonfetti);
    window.addEventListener("pointerdown", beiKlick);
    window.addEventListener("resize", groesseAnpassen);

    // Beim Laden: Kanonen ab! Danach alle 11 Sekunden ein Konfettiregen (11 – die jecke Zahl).
    const start = window.setTimeout(() => feuer({ art: "kanonen", menge: 220 }), 300);
    const regen = window.setInterval(() => feuer({ art: "regen", menge: 111 }), 11_000);

    return () => {
      window.removeEventListener("konfetti", beiKonfetti);
      window.removeEventListener("pointerdown", beiKlick);
      window.removeEventListener("resize", groesseAnpassen);
      window.clearTimeout(start);
      window.clearInterval(regen);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-screen w-screen"
    />
  );
}
