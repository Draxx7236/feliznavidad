"use client";

import { useEffect, useRef, useState } from "react";
import { coupons, letter, memories, myName, openWhen, type Memory } from "@/content";
import Panel from "./Panel";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function LetterPanel({ onClose }: { onClose: () => void }) {
  return (
    <Panel title="A letter" onClose={onClose} className="airmail p-3 [--edge:var(--color-bark)]">
      <div className="bg-paper px-6 py-7 text-xl leading-relaxed text-bark sm:px-10 sm:py-9">
        <p className="text-2xl">{letter.greeting}</p>
        {letter.paragraphs.map((p) => (
          <p key={p} className="mt-4">{p}</p>
        ))}
        <p className="mt-6">{letter.signoff}</p>
        <p className="text-3xl text-holly">{myName}</p>
      </div>
    </Panel>
  );
}

/** Shows a photo as a handful of big pixels, then brings it into focus. */
function DevelopingPhoto({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let timer = 0;
    const img = new Image();
    img.onerror = () => setFailed(true);
    img.onload = () => {
      const c = ref.current;
      const ctx = c?.getContext("2d");
      if (!c || !ctx) return;
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - side) / 2;
      const sy = (img.naturalHeight - side) / 2;
      const steps = matchMedia("(prefers-reduced-motion: reduce)").matches ? [800] : [8, 14, 24, 40, 72, 130, 800];
      const step = (i: number) => {
        c.width = c.height = steps[i];
        ctx.drawImage(img, sx, sy, side, side, 0, 0, steps[i], steps[i]);
        c.style.imageRendering = i === steps.length - 1 ? "auto" : "pixelated";
        if (i < steps.length - 1) timer = window.setTimeout(() => step(i + 1), i === 0 ? 700 : 330);
      };
      step(0);
    };
    img.src = src;
    return () => {
      clearTimeout(timer);
      img.onload = null;
    };
  }, [src]);

  if (failed) return <NightSky />;
  return <canvas ref={ref} role="img" aria-label={alt} className="aspect-square w-full bg-night" />;
}

function NightSky() {
  return (
    <svg viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden className="aspect-square w-full bg-night">
      <path fill="#a9b9e2" d="M3 4h1v1H3zM8 2h1v1H8zM19 5h1v1h-1zM15 3h1v1h-1zM5 10h1v1H5zM20 12h1v1h-1z" />
      <path fill="#e6edfd" d="M0 19h24v5H0z" />
      <path fill="#a9b9e2" d="M0 22h24v2H0z" />
      <path fill="#ff7d9c" d="M8 8h3v1H8zM13 8h3v1h-3zM7 9h10v3H7zM8 12h8v1H8zM9 13h6v1H9zM10 14h4v1h-4zM11 15h2v1h-2z" />
      <path fill="#ffe1e8" d="M8 9h2v1H8zM8 10h1v1H8z" />
    </svg>
  );
}

export function MemoriesPanel({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0);
  const m: Memory = memories[i];
  const arrow = "pixel-frame bg-dusk px-4 py-2 text-lg text-snow hover:bg-night disabled:opacity-40 disabled:cursor-default";
  return (
    <Panel title="Memories" onClose={onClose} className="mx-auto max-w-sm bg-paper p-4 text-bark [--edge:var(--color-bark)]">
      {m.photo ? <DevelopingPhoto key={i} src={`${base}/photos/${m.photo}`} alt={m.title} /> : <NightSky />}
      <div className="min-h-32 pt-4" aria-live="polite">
        <h2 className="text-2xl leading-tight text-holly">{m.title}</h2>
        <p className="mt-2 text-lg leading-snug">{m.text}</p>
      </div>
      {memories.length > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <button type="button" className={arrow} disabled={i === 0} onClick={() => setI(i - 1)}>Before</button>
          <span>{i + 1} of {memories.length}</span>
          <button type="button" className={arrow} disabled={i === memories.length - 1} onClick={() => setI(i + 1)}>After</button>
        </div>
      )}
    </Panel>
  );
}

function whenText(iso: string) {
  if (iso.endsWith("T00:00")) return "midnight";
  return new Date(iso).toLocaleString("en", { weekday: "long", hour: "numeric", minute: "2-digit" });
}

export function OpenWhenPanel({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);
  // Add ?peek to the address to read the sealed ones while you're editing.
  const peek = new URLSearchParams(location.search).has("peek");

  if (open !== null)
    return (
      <Panel title={openWhen[open].label} onClose={onClose} className="bg-paper px-6 py-7 text-bark [--edge:var(--color-bark)] sm:px-9">
        <h2 className="text-2xl leading-tight text-holly">{openWhen[open].label}</h2>
        <p className="mt-4 text-xl leading-relaxed">{openWhen[open].text}</p>
        <button type="button" className="mt-6 text-lg underline decoration-2 underline-offset-4" onClick={() => setOpen(null)}>
          See the other envelopes
        </button>
      </Panel>
    );

  return (
    <Panel title="Open when" onClose={onClose} className="bg-dusk p-5 [--edge:var(--color-ink)]">
      <h2 className="text-2xl text-snow">For later tonight</h2>
      <p className="mt-1 text-lg leading-snug text-frost">Keep these. Open one when you need it.</p>
      <ul className="mt-5 grid gap-5 sm:grid-cols-2">
        {openWhen.map((e, i) => {
          const locked = !!e.opensAt && !peek && now < new Date(e.opensAt).getTime();
          return (
            <li key={e.label}>
              <button
                type="button"
                disabled={locked}
                onClick={() => setOpen(i)}
                className="pixel-frame relative block h-full min-h-32 w-full overflow-hidden bg-paper px-3 pt-16 pb-3 text-center text-lg leading-tight text-bark [--edge:var(--color-bark)] enabled:hover:bg-white disabled:cursor-default disabled:bg-frost"
              >
                <svg viewBox="0 0 40 14" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden className="absolute inset-x-0 top-0 h-13 w-full">
                  <path fill="#4a2c2a" opacity=".22" d="M0 0h40v2h-3v2h-4v2h-4v2h-4v2h-3v2h-4v-2h-3V8h-4V6H7V4H3V2H0z" />
                </svg>
                <span aria-hidden className={`absolute top-6 left-1/2 size-7 -translate-x-1/2 ${locked ? "bg-dusk" : "bg-holly"} pixel-frame ${locked ? "[--edge:var(--color-dusk)]" : "[--edge:var(--color-holly)]"}`} />
                {e.label}
                {locked && <span className="mt-1 block text-base text-dusk">Sealed until {whenText(e.opensAt!)}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

export function CouponsPanel({ redeemed, onRedeem, onClose }: { redeemed: number[]; onRedeem: (i: number) => void; onClose: () => void }) {
  return (
    <Panel title="Coupons" onClose={onClose} className="bg-pine p-5 [--edge:var(--color-ink)]">
      <h2 className="text-2xl text-snow">Good for when I&apos;m back</h2>
      <p className="mt-1 text-lg leading-snug text-snow">Tap one to claim it. They never expire.</p>
      <ul className="mt-4 space-y-3">
        {coupons.map((c, i) => {
          const used = redeemed.includes(i);
          return (
            <li key={c}>
              <button
                type="button"
                aria-pressed={used}
                onClick={() => onRedeem(i)}
                className="relative flex min-h-16 w-full items-center gap-4 bg-paper py-3 pr-4 text-left text-lg leading-tight text-bark hover:bg-white"
              >
                <span aria-hidden className="self-stretch border-r-4 border-dashed border-pine pl-9" />
                <span className="flex-1">{c}</span>
                {used && <span className="stamp border-4 border-holly px-2 text-holly">Claimed</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
