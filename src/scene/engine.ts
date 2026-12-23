import { her, me } from "@/content";
import { drawCat, drawPerson, drawSnowman, drawSprite, ORNAMENTS, STAR, type OrnamentKind } from "./sprites";
import { drawGift, makeGlow, makeLayout, paintBackdrop, paintTree, type Backdrop, type GiftStyle, type Layout, type Tree } from "./world";

export const GIFT_IDS = ["memories", "ornaments", "letter", "openwhen", "coupons"] as const;
export type GiftId = (typeof GIFT_IDS)[number];

const GIFT_STYLE: Record<GiftId, GiftStyle> = {
  memories: { w: 18, h: 18, box: "#3f7fa8", ribbon: "#ffd76a" },
  ornaments: { w: 21, h: 14, box: "#e2a23c", ribbon: "#c8383f" },
  letter: { w: 22, h: 17, box: "#c8383f", ribbon: "#fff1d6" },
  openwhen: { w: 19, h: 15, box: "#7a4a94", ribbon: "#ff9ecb" },
  coupons: { w: 17, h: 19, box: "#f1e4cc", ribbon: "#2f8a5b" },
};

/** Position on the tree, as a fraction of its height, so it survives a resize. */
export type Hung = { kind: OrnamentKind; u: number; v: number };

export type SceneState = {
  lit: boolean;
  opened: string[];
  hung: Hung[];
  finale: "none" | "walking" | "seated";
  hover: string | null;
};

export type Spot = { id: string; x: number; y: number; w: number; h: number };
export type View = { scale: number; spots: Spot[] };

export type Engine = {
  /** Converts a click to a place on the tree, or null if it missed. */
  treeSpot: (clientX: number, clientY: number) => { u: number; v: number } | null;
  randomSpot: () => { u: number; v: number };
  destroy: () => void;
};

type Flake = { x: number; y: number; v: number; depth: number; phase: number };

export function startEngine(
  canvas: HTMLCanvasElement,
  getState: () => SceneState,
  onView: (v: View) => void,
  onArrived: () => void,
): Engine {
  const ctx = canvas.getContext("2d")!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let L: Layout;
  let tree: Tree;
  let back: Backdrop;
  let scale = 2;
  let flakes: Flake[] = [];
  let raf = 0;
  let last = 0;
  let litAt = -1;
  let walkAt = -1;
  let arrived = false;

  const bulbGlow = Object.fromEntries(
    ["#ffd76a", "#ff6b6b", "#7cc7ff", "#ff9ecb", "#8ff0a4"].map((c) => [c, makeGlow(6, 6, c, 0.55)]),
  );
  const starGlow = makeGlow(26, 26, "#ffc75a", 0.75);
  const fireGlow = makeGlow(62, 32, "#ff9440", 0.72);
  const fireCore = makeGlow(16, 15, "#c05a18", 0.5);
  const windowGlow = makeGlow(26, 18, "#ff9a40", 0.45);
  let treePool: HTMLCanvasElement;

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    scale = Math.max(2, Math.floor(Math.min(w / 176, h / 190)));
    const W = Math.ceil(w / scale);
    const H = Math.ceil(h / scale);
    canvas.width = W;
    canvas.height = H;
    const box = h < 480 ? 84 : 132;
    L = makeLayout(W, H, Math.ceil(box / scale));
    back = paintBackdrop(L);
    tree = paintTree(L.tree.h);
    treePool = makeGlow(Math.round(L.tree.h * 0.75), Math.round(L.tree.h * 0.6), "#e08a3c", 0.4);
    flakes = Array.from({ length: Math.round((W * H) / (calm ? 1100 : 420)) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      v: 0.7 + Math.random() * 0.6,
      depth: Math.random(),
      phase: Math.random() * 6.28,
    }));
    const t = L.tree;
    const thw = Math.round(t.h * 0.34);
    onView({
      scale,
      spots: [
        { id: "moon", x: L.moon.x - 13, y: L.moon.y - 13, w: 26, h: 26 },
        { id: "cabin", x: L.cabin.x - 22, y: L.cabin.y - 42, w: 44, h: 42 },
        { id: "snowman", x: L.snowman.x - 9, y: L.snowman.y - 19, w: 18, h: 20 },
        { id: "tree", x: t.x - thw, y: t.base - t.h, w: thw * 2, h: t.h - 8 },
        ...GIFT_IDS.map((id, i) => ({ id, x: L.gifts[i].x - 12, y: L.gifts[i].y - 22, w: 24, h: 25 })),
        { id: "people", x: L.log.x - 22, y: L.log.y - 21, w: 44, h: 26 },
        { id: "fire", x: L.fire.x - 10, y: L.fire.y - 18, w: 20, h: 22 },
        { id: "cat", x: L.cat.x - 2, y: L.cat.y - 14, w: 20, h: 20 },
      ],
    });
  }

  function drawFire(t: number) {
    const { x, y } = L.fire;
    const f = Math.floor(t * 9);
    ctx.fillStyle = "#4a3230";
    ctx.fillRect(x - 8, y - 3, 16, 3);
    ctx.fillStyle = "#7a4b3a";
    ctx.fillRect(x - 7, y - 3, 6, 1);
    ctx.fillRect(x + 2, y - 2, 6, 1);
    for (let i = -6; i <= 6; i++) {
      const n = Math.sin(f * 1.9 + i * 2.1) + Math.sin(f * 0.8 + i * 4.7);
      const h = Math.round((1 - Math.pow(Math.abs(i) / 7, 1.5)) * 12 + n * 1.9);
      for (let k = 0; k < h; k++) {
        const q = k / 13 + (Math.abs(i) / 7) * 0.55;
        ctx.fillStyle = q < 0.25 ? "#fff3b8" : q < 0.5 ? "#ffcf4d" : q < 0.8 ? "#ff8f33" : "#e04a30";
        ctx.fillRect(x + i, y - 3 - k, 1, 1);
      }
    }
    for (let s = 0; s < 4; s++) {
      const p = (t * 0.45 + s * 0.27) % 1;
      ctx.fillStyle = p < 0.5 ? "#ffcf4d" : "#e04a30";
      if (p < 0.85) ctx.fillRect(Math.round(x + Math.sin(p * 7 + s * 2) * 5), Math.round(y - 14 - p * 24), 1, 1);
    }
    ctx.fillStyle = "#6a6f9a";
    for (const d of [-10, -6, -1, 4, 8]) ctx.fillRect(x + d, y - 1, 3, 2);
    ctx.fillStyle = "#9aa3cf";
    for (const d of [-10, -6, -1, 4, 8]) ctx.fillRect(x + d, y - 1, 2, 1);
  }

  function drawLog() {
    const { x, y } = L.log;
    ctx.fillStyle = "#5b372e";
    ctx.fillRect(x - 27, y - 9, 54, 9);
    ctx.fillStyle = "#7a4b3a";
    ctx.fillRect(x - 27, y - 9, 54, 3);
    ctx.fillStyle = "#3a2433";
    ctx.fillRect(x - 27, y - 1, 54, 1);
    ctx.fillRect(x - 14, y - 5, 9, 1);
    ctx.fillRect(x + 4, y - 4, 12, 1);
    ctx.fillStyle = "#c79a6b";
    ctx.fillRect(x + 24, y - 8, 4, 7);
    ctx.fillStyle = "#8f5f45";
    ctx.fillRect(x + 25, y - 6, 2, 3);
    ctx.fillStyle = "#eef3ff";
    ctx.fillRect(x - 26, y - 10, 13, 2);
    ctx.fillRect(x + 18, y - 10, 7, 1);
  }

  function drawHeart(x: number, y: number) {
    drawSprite(ctx, [".p.p.", "ppppp", "ppppp", ".ppp.", "..p.."], { p: "#ff7d9c" }, x, y);
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    if (now - last < 32 || !L) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    const s = getState();
    if (s.lit && litAt < 0) litAt = t;
    if (!s.lit) litAt = -1;
    const lit = litAt < 0 ? 0 : Math.min(1, (t - litAt) / (calm ? 0.4 : 2.4));
    const { W, H } = L;
    const T = L.tree;
    const top = T.base - T.h;

    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(back.canvas, 0, 0);

    for (const star of back.stars) {
      const b = Math.sin(t * (calm ? 0.2 : 1.3) + star.phase);
      ctx.fillStyle = b > 0.3 ? "#fdf3d7" : b > -0.5 ? "#9aa3dc" : "#4a5298";
      ctx.fillRect(star.x, star.y, 1, 1);
      if (star.big && b > 0.6) {
        ctx.fillStyle = "#9aa3dc";
        ctx.fillRect(star.x - 1, star.y, 3, 1);
        ctx.fillRect(star.x, star.y - 1, 1, 3);
      }
    }
    // a shooting star every so often
    const shoot = t % 19;
    if (!calm && shoot < 0.8) {
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i < 3 ? "#ffffff" : "#8f9be0";
        ctx.fillRect(Math.round(W * 0.12 + shoot * 90 - i * 2), Math.round(14 + shoot * 34 - i * 0.8), 1, 1);
      }
    }
    // chimney smoke
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.09 + i / 6) % 1;
      const r = 1 + Math.round(p * 3);
      ctx.globalAlpha = 0.5 * (1 - p);
      ctx.fillStyle = "#aab4e0";
      ctx.fillRect(Math.round(L.cabin.x + 13 + p * 13 + Math.sin(p * 9 + i) * 2), Math.round(L.cabin.y - 50 - p * 34), r + 1, r);
    }
    ctx.globalAlpha = 1;
    drawSnowman(ctx, L.snowman.x, L.snowman.y);

    ctx.drawImage(tree.canvas, T.x - tree.ox, top);

    // before the lights come on, the whole clearing sits in the dark
    if (lit < 1) {
      ctx.globalAlpha = 0.5 * (1 - lit);
      ctx.fillStyle = "#070a20";
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    for (const h of s.hung) {
      drawSprite(ctx, ORNAMENTS[h.kind].rows, ORNAMENTS[h.kind].pal, Math.round(T.x + h.u * T.h) - 3, Math.round(top + h.v * T.h) - 3);
    }
    for (const b of tree.bulbs) {
      const on = lit > b.rank * 0.85 + 0.02;
      const x = T.x + b.x;
      const y = top + b.y;
      ctx.fillStyle = on ? b.color : "#2b3157";
      ctx.fillRect(x, y, 2, 2);
      if (on) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x, y, 1, 1);
      }
    }
    const starOn = lit > 0.93;
    drawSprite(ctx, STAR, starOn ? { y: "#ffc34d", Y: "#ffe07a", W: "#fffbe6" } : { y: "#3b3f6b", Y: "#4c5180", W: "#5b6191" }, T.x - 5, top - 2);

    // presents
    if (lit > 0.6) {
      GIFT_IDS.forEach((id, i) => {
        const g = L.gifts[i];
        const inT = litAt < 0 ? 0 : t - litAt - (calm ? 0 : 1.7 + i * 0.14);
        if (inT < 0) return;
        const drop = calm ? 0 : Math.max(0, 1 - inT / 0.28);
        const open = s.opened.includes(id);
        const beat = (t + i * 1.3) % 6.5;
        const hop = open || calm ? 0 : beat < 0.32 ? Math.sin((beat / 0.32) * Math.PI) * 3 : 0;
        const lift = s.hover === id ? 2 : 0;
        ctx.fillStyle = "#4b5894";
        ctx.fillRect(g.x - 10, g.y - 1, 21, 2);
        drawGift(ctx, GIFT_STYLE[id], g.x, Math.round(g.y - hop - lift - drop * drop * 40), open);
      });
    }

    // firelight on the snow: a tint, because adding light to bright snow only makes it white
    const flick = calm ? 0.9 : 0.85 + Math.sin(Math.floor(t * 8) * 2.4) * 0.08;
    ctx.globalAlpha = flick;
    ctx.drawImage(fireGlow, L.fire.x - 62, L.fire.y - 34);
    ctx.globalAlpha = 1;
    ctx.drawImage(windowGlow, L.cabin.x - 18, L.cabin.y - 14);

    // the two of us
    const blink = t % 4.3 < 0.14;
    if (s.finale === "none") {
      walkAt = -1;
      arrived = false;
    }
    drawLog();
    const seatHer = L.log.x + 10;
    const seatMe = L.log.x - 11;
    if (s.finale === "walking") {
      if (walkAt < 0) walkAt = t;
      const dur = calm ? 0.1 : 6.5;
      const p = Math.min(1, (t - walkAt) / dur);
      const from = -10;
      const x = from + (seatMe - from) * p;
      const y = L.log.y + 6;
      ctx.fillStyle = "#7081ba";
      for (let fx = from; fx < x - 4; fx += 7) ctx.fillRect(Math.round(fx), y - ((fx / 7) & 1), 2, 1);
      if (p < 1) drawPerson(ctx, me, x, y, Math.floor(t * 7) % 4, false);
      else {
        drawPerson(ctx, me, seatMe, L.log.y + 4, "sit", blink);
        if (!arrived) {
          arrived = true;
          onArrived();
        }
      }
    }
    if (s.finale === "seated") drawPerson(ctx, me, seatMe, L.log.y + 4, "sit", t % 5.1 < 0.14);
    drawPerson(ctx, her, seatHer, L.log.y + 4, "sit", blink);
    if (s.finale === "seated") {
      // one blanket for two
      const bx = L.log.x - 17;
      const by = L.log.y - 6;
      for (let y = 0; y < 7; y++)
        for (let x = 0; x < 33; x++) {
          const a = x % 6 < 2;
          const b = y % 4 === 1;
          ctx.fillStyle = a && b ? "#fff1d6" : a || b ? "#a02c3c" : "#c8434c";
          ctx.fillRect(bx + x, by + y, 1, 1);
        }
      for (let i = 0; i < (calm ? 1 : 3); i++) {
        const p = calm ? 0.3 : (t * 0.16 + i / 3) % 1;
        ctx.globalAlpha = Math.min(1, (1 - p) * 2);
        drawHeart(Math.round(L.log.x - 3 + Math.sin(p * 6 + i * 2) * 6), Math.round(L.log.y - 27 - p * 26));
        ctx.globalAlpha = 1;
      }
    }
    drawCat(ctx, L.cat.x, L.cat.y, t % 5 < 0.5, s.hover === "cat");
    drawFire(calm ? Math.floor(t) : t);

    // light
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = flick;
    ctx.drawImage(fireCore, L.fire.x - 16, L.fire.y - 22);
    ctx.globalAlpha = 1;
    if (lit > 0) {
      ctx.globalAlpha = lit * 0.75;
      ctx.drawImage(treePool, T.x - treePool.width / 2, T.base - T.h * 0.95);
      for (const b of tree.bulbs) {
        if (lit <= b.rank * 0.85 + 0.02) continue;
        ctx.globalAlpha = calm ? 0.8 : 0.6 + 0.4 * Math.sin(t * 1.8 + b.phase);
        ctx.drawImage(bulbGlow[b.color], T.x + b.x - 5, top + b.y - 5);
      }
      if (starOn) {
        ctx.globalAlpha = calm ? 0.9 : 0.85 + Math.sin(t * 2) * 0.15;
        ctx.drawImage(starGlow, T.x - 26, top - 22);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    // snow in three depths, falling in front of everything
    const wind = Math.sin(t * 0.13) * 5;
    for (const f of flakes) {
      const near = f.depth > 0.93;
      const speed = (near ? 26 : 8 + f.depth * 12) * f.v * (calm ? 0.35 : 1);
      f.y += speed * dt;
      f.x += (wind * (0.4 + f.depth) + Math.sin(t * 0.9 + f.phase) * 4) * dt;
      if (f.y > H + 2) {
        f.y = -3;
        f.x = Math.random() * W;
      }
      if (f.x < -2) f.x = W + 1;
      if (f.x > W + 2) f.x = -1;
      ctx.fillStyle = near ? "#ffffff" : f.depth > 0.5 ? "#dfe8ff" : "#98a6dc";
      const size = near ? 2 : 1;
      ctx.fillRect(Math.round(f.x), Math.round(f.y), size, size);
    }
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  raf = requestAnimationFrame(frame);

  const inTree = (u: number, v: number) => tree.solid(u * L.tree.h, v * L.tree.h);
  return {
    treeSpot(clientX, clientY) {
      const r = canvas.getBoundingClientRect();
      const u = ((clientX - r.left) / scale - L.tree.x) / L.tree.h;
      const v = ((clientY - r.top) / scale - (L.tree.base - L.tree.h)) / L.tree.h;
      return inTree(u, v) ? { u, v } : null;
    },
    randomSpot() {
      for (let i = 0; i < 200; i++) {
        const u = (Math.random() - 0.5) * 0.7;
        const v = 0.15 + Math.random() * 0.75;
        if (inTree(u, v)) return { u, v };
      }
      return { u: 0, v: 0.5 };
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
    },
  };
}
