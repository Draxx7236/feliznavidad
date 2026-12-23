"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as text from "@/content";
import { MusicBox } from "@/lib/music";
import { fresh, load, save, type Saved } from "@/lib/store";
import { GIFT_IDS, startEngine, type Engine, type GiftId, type SceneState, type View } from "@/scene/engine";
import { ORNAMENTS, type OrnamentKind } from "@/scene/sprites";
import { CouponsPanel, LetterPanel, MemoriesPanel, OpenWhenPanel } from "./Gifts";
import Narrator from "./Narrator";
import PixelSprite from "./PixelSprite";

type Speech = { key: number; lines: string[]; action?: string; then?: () => void };
type SecretId = "moon" | "cabin" | "snowman" | "fire" | "cat";

const NAMES: Record<string, string> = {
  moon: "The moon",
  cabin: "The cabin",
  snowman: "The snowman",
  people: "The log by the fire",
  fire: "The campfire",
  cat: "The cat",
};

function endingLines() {
  const lines = [...text.ending];
  if (text.backTogether) {
    const [y, m, d] = text.backTogether.split("-").map(Number);
    const now = new Date();
    const days = Math.round((new Date(y, m - 1, d).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 864e5);
    if (days > 0) lines.splice(-1, 0, days === 1 ? "One more sleep until it's for real." : `${days} more sleeps until it's for real.`);
  }
  return lines;
}

const MAX_HUNG = 60;

export default function Experience() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const music = useRef<MusicBox | null>(null);
  const speechKey = useRef(0);

  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>({ scale: 2, spots: [] });
  const [saved, setSaved] = useState<Saved>(fresh);
  const [lit, setLit] = useState(false);
  const [settled, setSettled] = useState(false);
  const [finale, setFinale] = useState<SceneState["finale"]>("none");
  const [panel, setPanel] = useState<GiftId | null>(null);
  const [kind, setKind] = useState<OrnamentKind>("red");
  const [hover, setHover] = useState<string | null>(null);
  const [speech, setSpeech] = useState<Speech | null>(null);
  const [song, setSong] = useState("");
  const [playing, setPlaying] = useState(false);

  // The canvas loop reads this instead of re-subscribing on every change.
  const scene = useRef<SceneState>({ lit, opened: [], hung: [], finale, hover });
  scene.current = { lit, opened: saved.opened, hung: saved.hung, finale, hover };

  const say = useCallback((lines: string[], action?: string, then?: () => void) => {
    setSpeech({ key: ++speechKey.current, lines, action, then });
  }, []);

  const arrived = useCallback(() => {
    setFinale("seated");
    setSaved((s) => ({ ...s, ended: true }));
    music.current?.chime("arrive");
    say(endingLines());
  }, [say]);

  useEffect(() => {
    const s = load();
    setSaved(s);
    if (s.ended) setFinale("seated");
    setReady(true);
    say(s.opened.length ? text.introAgain : text.intro, "Turn on the lights", () => lightRef.current());
    music.current = new MusicBox(setSong);
    engine.current = startEngine(canvas.current!, () => scene.current, setView, () => arrived());
    return () => {
      engine.current?.destroy();
      music.current?.destroy();
    };
  }, [arrived, say]);

  useEffect(() => {
    if (ready) save(saved);
  }, [ready, saved]);

  function light() {
    if (scene.current.lit) return;
    setLit(true);
    setSpeech(null);
    music.current?.start(2.8);
    music.current?.chime("lights");
    setPlaying(true);
    const allOpen = GIFT_IDS.every((g) => saved.opened.includes(g));
    setTimeout(() => {
      setSettled(true);
      if (saved.ended) return;
      if (allOpen) walkIn();
      else if (!saved.opened.length) say(text.afterLights);
    }, 3000);
  }
  const lightRef = useRef(light);
  lightRef.current = light;

  function walkIn() {
    say(text.beforeEnding, undefined, () => setFinale("walking"));
  }

  function openGift(id: GiftId) {
    setSpeech(null);
    setHover(null);
    setPanel(id);
    music.current?.chime("open");
  }

  function closeGift() {
    if (!panel) return;
    const opened = saved.opened.includes(panel) ? saved.opened : [...saved.opened, panel];
    const isNew = opened !== saved.opened;
    setSaved({ ...saved, opened });
    setPanel(null);
    const left = GIFT_IDS.length - opened.length;
    if (!isNew) return;
    if (left === 0) walkIn();
    else say([left === 1 ? "One present left." : `${left} presents left.`]);
  }

  function hang(e: React.MouseEvent) {
    // A click with no pointer came from the keyboard: pick a branch for her.
    const spot = e.detail === 0 ? engine.current?.randomSpot() : engine.current?.treeSpot(e.clientX, e.clientY);
    if (!spot) return;
    setSaved((s) => ({ ...s, hung: [...s.hung, { kind, ...spot }].slice(-MAX_HUNG) }));
    music.current?.chime("hang");
  }

  function tapSpot(id: string, e: React.MouseEvent) {
    if (id === "tree") {
      if (!lit) light();
      else if (decorating) hang(e);
    } else if (id === "people") say([finale === "seated" ? text.secrets.together : text.secrets.herAlone]);
    else say([text.secrets[id as SecretId]]);
  }

  function toggleMusic() {
    const m = music.current;
    if (!m) return;
    if (m.on) m.stop();
    else m.start();
    setPlaying(m.on);
  }

  function startOver() {
    setSaved(fresh);
    setFinale("none");
    setLit(false);
    setSettled(false);
    say(text.intro, "Turn on the lights", () => lightRef.current());
  }

  const decorating = panel === "ornaments";
  // While someone is walking in, or the story is mid-sentence, taps shouldn't cut it off.
  const busy = finale === "walking" || !!speech?.then;
  const nextGift = GIFT_IDS.filter((g) => !saved.opened.includes(g));

  return (
    <main className="fixed inset-0 select-none">
      <h1 className="sr-only">Merry Christmas Eve</h1>
      <canvas ref={canvas} aria-hidden className="pixelated absolute inset-0 size-full" />

      {view.spots.map((s) => {
        const gift = GIFT_IDS.find((g) => g === s.id);
        if (gift && (!settled || decorating || busy)) return null;
        if (s.id === "tree" && lit && !decorating) return null;
        if (!gift && s.id !== "tree" && (!settled || decorating || busy)) return null;
        const label = gift
          ? `Present ${GIFT_IDS.indexOf(gift) + 1}${saved.opened.includes(gift) ? ", already opened" : ""}`
          : s.id === "tree"
            ? decorating ? `Hang a ${ORNAMENTS[kind].name} on the tree` : "Turn on the tree lights"
            : NAMES[s.id];
        return (
          <button
            key={s.id}
            type="button"
            aria-label={label}
            onClick={(e) => (gift ? openGift(gift) : tapSpot(s.id, e))}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(s.id)}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover(s.id)}
            onBlur={() => setHover(null)}
            className="absolute"
            style={{ left: s.x * view.scale, top: s.y * view.scale, width: s.w * view.scale, height: s.h * view.scale }}
          />
        );
      })}

      {lit && (
        <button
          type="button"
          onClick={toggleMusic}
          aria-label={playing ? `Turn off the music, now playing ${song}` : "Turn on the music"}
          className="pixel-frame absolute top-[max(16px,env(safe-area-inset-top))] left-4 flex min-h-10 items-center gap-2.5 bg-night px-3 text-base text-snow [--edge:var(--color-dusk)] hover:bg-dusk"
        >
          <svg viewBox="0 0 11 9" shapeRendering="crispEdges" aria-hidden className="h-4.5 w-5.5 fill-amber">
            <path d="M0 3h2v3H0zM2 2h1v5H2zM3 1h1v7H3zM4 0h1v9H4z" />
            <path d={playing ? "M7 3h1v3H7zM9 1h1v1H9zM10 2h1v5h-1zM9 7h1v1H9z" : "M6 2h1v1H6zM7 3h1v1H7zM8 4h1v1H8zM9 5h1v1H9zM10 6h1v1h-1zM10 2h1v1h-1zM9 3h1v1H9zM7 5h1v1H7zM6 6h1v1H6z"} />
          </svg>
          {playing ? song : "Music off"}
        </button>
      )}

      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-2xl px-4 pb-[max(16px,env(safe-area-inset-bottom))]">
        {decorating ? (
          <div className="pixel-frame bg-night p-3 text-snow [--edge:var(--color-frost)]">
            <div className="flex items-center justify-between gap-3 text-lg leading-tight">
              <p>Pick one, then tap the tree.</p>
              <div className="flex gap-4">
                <button
                  type="button"
                  disabled={!saved.hung.length}
                  onClick={() => setSaved({ ...saved, hung: saved.hung.slice(0, -1) })}
                  className="min-h-9 text-frost disabled:opacity-40"
                >
                  Undo
                </button>
                <button type="button" onClick={closeGift} className="min-h-9 bg-amber px-3 text-ink">Done</button>
              </div>
            </div>
            <div className="mt-2 grid grid-cols-7 gap-1">
              {(Object.keys(ORNAMENTS) as OrnamentKind[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-label={ORNAMENTS[k].name}
                  aria-pressed={kind === k}
                  onClick={() => setKind(k)}
                  className={`flex h-11 items-center justify-center ${kind === k ? "bg-frost" : "bg-dusk"}`}
                >
                  <PixelSprite kind={k} />
                </button>
              ))}
            </div>
          </div>
        ) : speech && !panel ? (
          <Narrator
            key={speech.key}
            lines={speech.lines}
            action={speech.action}
            onDone={() => {
              setSpeech(null);
              speech.then?.();
            }}
          />
        ) : settled && !panel && finale !== "walking" ? (
          <div className="flex items-center justify-between text-lg text-snow [text-shadow:2px_2px_0_#0c1029]">
            <p>{nextGift.length ? "Tap a present to open it." : "Stay as long as you like."}</p>
            {saved.ended && (
              <button type="button" onClick={startOver} className="min-h-11 underline decoration-2 underline-offset-4">Start over</button>
            )}
          </div>
        ) : null}
      </div>

      {panel === "letter" && <LetterPanel onClose={closeGift} />}
      {panel === "memories" && <MemoriesPanel onClose={closeGift} />}
      {panel === "openwhen" && <OpenWhenPanel onClose={closeGift} />}
      {panel === "coupons" && (
        <CouponsPanel
          redeemed={saved.redeemed}
          onRedeem={(i) => setSaved((s) => ({ ...s, redeemed: s.redeemed.includes(i) ? s.redeemed.filter((r) => r !== i) : [...s.redeemed, i] }))}
          onClose={closeGift}
        />
      )}
    </main>
  );
}
