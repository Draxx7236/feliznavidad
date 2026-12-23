import { mix, type Ctx } from "./sprites";

/* Static scenery, drawn once per resize onto offscreen canvases. */

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bayer = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)];

export function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (x: number, y: number) => rng(x * 7349 + y * 9151 + 17)();

export function makeCanvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return [c, c.getContext("2d", { willReadFrequently: true })!];
}

export type Point = { x: number; y: number };
export type Layout = {
  W: number;
  H: number;
  horizon: number;
  tree: { x: number; base: number; h: number };
  gifts: Point[];
  log: Point;
  fire: Point;
  cat: Point;
  cabin: Point;
  snowman: Point;
  moon: Point;
};

/** Places everything for a given virtual size. reserve = rows kept free for the text box. */
export function makeLayout(W: number, H: number, reserve: number): Layout {
  const floor = H - reserve;
  const wide = W >= 280;
  if (wide) {
    const base = floor - 22;
    const h = Math.max(84, Math.min(150, base - 10));
    const x = Math.round(W * 0.45);
    const lx = Math.round(Math.min(W - 62, x + Math.max(100, W * 0.29)));
    return {
      W, H,
      horizon: base - 24,
      tree: { x, base, h },
      gifts: [-52, -27, 0, 27, 52].map((d, i) => ({ x: x + d, y: base + [4, 9, 12, 9, 4][i] })),
      log: { x: lx, y: base + 14 },
      fire: { x: lx + 40, y: base + 16 },
      cat: { x: lx - 47, y: base + 17 },
      cabin: { x: Math.round(W * 0.15), y: base - 14 },
      snowman: { x: Math.min(Math.round(W * 0.15) + 46, x - 77), y: base - 1 },
      moon: { x: Math.round(W * 0.82), y: Math.max(22, Math.round(H * 0.17)) },
    };
  }
  const logY = floor - 8;
  const base = logY - 48;
  const h = Math.max(90, Math.min(150, base - 34));
  const x = Math.round(W / 2);
  const step = Math.min(31, Math.floor((W - 26) / 5));
  return {
    W, H,
    horizon: base - 24,
    tree: { x, base, h },
    gifts: [-2, -1, 0, 1, 2].map((d, i) => ({ x: x + d * step, y: base + [4, 9, 12, 9, 4][i] })),
    log: { x: x - 6, y: logY },
    fire: { x: x + 36, y: logY + 2 },
    cat: { x: x + 54, y: logY + 1 },
    cabin: { x: 14, y: base - 15 },
    snowman: { x: W - 15, y: base - 8 },
    moon: { x: W - 36, y: Math.max(24, Math.round((base - h) * 0.5)) },
  };
}

/** A soft pool of light with visible pixel steps. Draw it with "lighter". */
export function makeGlow(rx: number, ry: number, color: string, strength: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(rx * 2, ry * 2);
  const img = ctx.createImageData(c.width, c.height);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const steps = 7;
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++) {
      const d = Math.hypot((x + 0.5 - rx) / rx, (y + 0.5 - ry) / ry);
      if (d >= 1) continue;
      const v = Math.pow(1 - d, 1.6) * steps;
      const q = Math.floor(v) + (v % 1 > bayer(x, y) ? 1 : 0);
      const i = (y * c.width + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = (q / steps) * strength * 255;
    }
  ctx.putImageData(img, 0, 0);
  return c;
}

function gradient(ctx: Ctx, x: number, y0: number, y1: number, stops: string[], top = y0) {
  // One dithered column between y0 and y1, coloured by height from `top`.
  for (let y = y0; y < y1; y++) {
    const t = Math.max(0, Math.min(0.9999, (y - top) / Math.max(1, y1 - top))) * (stops.length - 1);
    const i = Math.floor(t);
    ctx.fillStyle = stops[t - i > bayer(x, y) ? i + 1 : i];
    ctx.fillRect(x, y, 1, 1);
  }
}

function pine(ctx: Ctx, x: number, base: number, h: number, color: string, snow: string | null) {
  for (let i = 0; i < h; i++) {
    const seg = Math.max(5, Math.round(h / 4));
    const hw = Math.round((i / h) * h * 0.24 + ((i % seg) / seg) * 2.5);
    ctx.fillStyle = color;
    ctx.fillRect(x - hw, base - h + i, hw * 2 + 1, 1);
    if (snow && i % seg === seg - 1) {
      ctx.fillStyle = snow;
      ctx.fillRect(x - hw, base - h + i, Math.max(1, hw - 1), 1);
    }
  }
}

function cabin(ctx: Ctx, cx: number, base: number) {
  const x = cx - 24;
  const r = (c: string, dx: number, dy: number, w: number, h: number) => {
    ctx.fillStyle = c;
    ctx.fillRect(x + dx, base + dy, w, h);
  };
  // chimney
  r("#5b4450", 34, -46, 7, 16);
  r("#3f3044", 39, -46, 2, 16);
  r("#eef3ff", 33, -48, 9, 3);
  // walls
  for (let i = 0; i < 24; i++) r(i % 4 === 3 ? "#3a2433" : i % 4 === 0 ? "#7d4f3f" : "#69402f", 5, -24 + i, 38, 1);
  r("#3a2433", 5, -24, 38, 3);
  // roof
  for (let i = 0; i < 18; i++) {
    const hw = 4 + Math.round(i * 1.35);
    r(i > 13 ? "#a9b9e2" : i > 9 ? "#cfdcf6" : "#eef3ff", 24 - hw, -40 + i, hw * 2, 1);
  }
  for (let i = -3; i < 51; i += 5) r("#cfdcf6", i, -22, 3, 1 + (Math.abs(i * 7) % 3));
  // gable window
  r("#ffcf70", 22, -31, 5, 4);
  // door and wreath
  r("#3a2433", 10, -17, 11, 17);
  r("#8f3340", 11, -16, 9, 16);
  r("#2f6b4d", 13, -13, 5, 5);
  r("#8f3340", 15, -11, 1, 1);
  r("#ffc34d", 18, -7, 1, 2);
  // window
  r("#3a2433", 25, -18, 14, 12);
  r("#ffc765", 26, -17, 12, 10);
  r("#ffe6a8", 27, -16, 4, 3);
  r("#3a2433", 31, -17, 2, 10);
  r("#3a2433", 26, -12, 12, 1);
  r("#eef3ff", 24, -6, 16, 2);
  r("#cfdcf6", 3, -1, 42, 2);
}

export type Backdrop = { canvas: HTMLCanvasElement; stars: (Point & { phase: number; big: boolean })[] };

export function paintBackdrop(L: Layout): Backdrop {
  const { W, H, horizon } = L;
  const [canvas, ctx] = makeCanvas(W, H);
  const rand = rng(24);

  const sky = ["#090d26", "#0e1436", "#161e4b", "#232a60", "#38366f", "#564680"];
  for (let x = 0; x < W; x++) gradient(ctx, x, 0, horizon + 14, sky);

  // moon
  const m = L.moon;
  ctx.globalCompositeOperation = "lighter";
  ctx.drawImage(makeGlow(46, 46, "#5a6cc0", 0.5), m.x - 46, m.y - 46);
  ctx.globalCompositeOperation = "source-over";
  for (let y = -11; y <= 11; y++)
    for (let x = -11; x <= 11; x++) {
      const d = Math.hypot(x, y);
      if (d > 11.2) continue;
      const crater = Math.hypot(x + 3, y + 3) < 2.4 || Math.hypot(x - 4, y - 1) < 1.8 || Math.hypot(x + 1, y - 6) < 2.1;
      const shade = Math.hypot(x + 3, y + 3) > 11;
      ctx.fillStyle = crater ? "#d3cfe0" : shade ? "#dcd6dc" : "#fdf3d7";
      ctx.fillRect(m.x + x, m.y + y, 1, 1);
    }

  const stars: Backdrop["stars"] = [];
  const count = Math.round((W * horizon) / 520);
  for (let i = 0; i < count; i++) {
    const s = { x: Math.floor(rand() * W), y: Math.floor(rand() * horizon * 0.85), phase: rand() * 6.28, big: rand() > 0.88 };
    if (Math.hypot(s.x - m.x, s.y - m.y) > 18) stars.push(s);
  }

  // tree lines, far to near
  for (let x = -4; x < W + 8; x += 5 + Math.floor(rand() * 5)) pine(ctx, x, horizon + 6, 18 + rand() * 18, "#34356f", null);
  for (let x = -4; x < W + 10; x += 8 + Math.floor(rand() * 9)) pine(ctx, x, horizon + 10, 24 + rand() * 24, "#1d2352", "#4a548f");

  // snowy ground: a back hill, then the clearing
  const back = ["#8b9bd0", "#7484bf", "#6474b0"];
  const front = ["#c9d6f3", "#aebde6", "#8fa0d2", "#7081ba", "#54639d", "#414d84"];
  for (let x = 0; x < W; x++) {
    const y1 = Math.round(horizon + 1 + Math.sin(x / 34 + 1) * 3 + Math.sin(x / 13) * 1);
    gradient(ctx, x, y1, H, back);
  }
  cabin(ctx, L.cabin.x, L.cabin.y);
  for (let x = 0; x < W; x++) {
    const y2 = Math.round(horizon + 11 + Math.sin(x / 41 + 4) * 3 + Math.sin(x / 17 + 2) * 1);
    gradient(ctx, x, y2, H, front);
  }
  // sparkles and little drifts
  for (let i = 0; i < W * 0.7; i++) {
    const x = Math.floor(rand() * W);
    const y = Math.floor(horizon + 18 + rand() * (H - horizon - 18));
    ctx.fillStyle = rand() > 0.5 ? "#dfe8ff" : "#7f90c8";
    ctx.fillRect(x, y, rand() > 0.6 ? 3 : 1, 1);
  }
  // soft shadow under the tree and the log
  shadow(ctx, L.tree.x, L.tree.base + 1, Math.round(L.tree.h * 0.36), 6);
  shadow(ctx, L.log.x, L.log.y + 2, 30, 4);
  return { canvas, stars };
}

function shadow(ctx: Ctx, cx: number, cy: number, rx: number, ry: number) {
  ctx.fillStyle = "#4b5894";
  for (let y = -ry; y <= ry; y++)
    for (let x = -rx; x <= rx; x++) {
      const d = Math.hypot(x / rx, y / ry);
      if (d < 1 && 1.25 - d > bayer(cx + x + 8, cy + y + 8)) ctx.fillRect(cx + x, cy + y, 1, 1);
    }
}

export type Bulb = Point & { color: string; rank: number; phase: number };
export type Tree = { canvas: HTMLCanvasElement; ox: number; bulbs: Bulb[]; solid: (x: number, y: number) => boolean };

const GREENS = ["#0e2a2e", "#143a36", "#1d4f40", "#2a6749", "#3d8453"];
const BULBS = ["#ffd76a", "#ff6b6b", "#7cc7ff", "#ff9ecb", "#8ff0a4"];

/** Paints the tree. Row 0 is the star tip, row h is the ground. */
export function paintTree(h: number): Tree {
  const maxHW = Math.round(h * 0.36);
  const ox = maxHW + 4;
  const [canvas, ctx] = makeCanvas(ox * 2 + 1, h + 4);
  const dot = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(ox + x, y, 1, 1);
  };
  const starH = 7;
  const body = h - starH - 9;
  const tiers = 5;
  const bulbs: Bulb[] = [];

  for (let y = h - 14; y < h; y++)
    for (let x = -5; x <= 5; x++) dot(x, y, x < -2 ? "#7a4b3a" : x > 2 ? "#3a2433" : "#5b372e");

  for (let i = tiers - 1; i >= 0; i--) {
    const yt = starH + body * (Math.max(0, i - 0.6) / tiers);
    const yb = starH + body * ((i + 1) / tiers);
    const prev = i === 0 ? yt : starH + body * (i / tiers);
    const hw = Math.round(maxHW * (0.26 + (0.74 * (i + 1)) / tiers) * (i === 0 ? 0.92 : 1));
    for (let x = -hw; x <= hw; x++) {
      const a = Math.abs(x) / hw;
      const tri = Math.abs((((x + i * 3) % 8) + 8) % 8 - 4);
      const top = Math.round(yt + Math.pow(a, 1.15) * (yb - yt - 3));
      const bottom = Math.round(yb + tri * 0.9 - a * a * 2);
      for (let y = top; y <= bottom; y++) {
        const depth = Math.max(0, Math.min(1, (y - prev + 2) / (yb - prev)));
        // branches fan out from the trunk
        const branch = Math.sin((y * 1.1 - Math.abs(x) * 0.55 + i) * 1.05) * 0.5;
        let v = depth * 2.7 + branch - (x / hw) * 0.7 + 0.35;
        if (y >= bottom) v = 0.2;
        const k = Math.floor(v) + (v - Math.floor(v) > bayer(x + 64, y) ? 1 : 0);
        dot(x, y, GREENS[Math.max(0, Math.min(4, k))]);
      }
      // snow resting on the branch tips
      const clump = hash(Math.floor((x + 200) / 5), i);
      if (a > 0.12 && clump > 0.42) {
        const n = clump > 0.75 ? 3 : 2;
        for (let s = 0; s < n; s++) dot(x, bottom - 2 - s, s === n - 1 ? "#eef3ff" : s === 0 ? "#9fb0de" : "#cfdcf6");
      }
      if (a > 0.3 && hash(Math.floor((x + 200) / 4), i + 40) > 0.35) dot(x, top, "#dbe5fb");
    }
    // a string of lights that sags across each tier
    const n = Math.max(2, Math.round((hw * 1.7) / 9));
    for (let b = 0; b <= n; b++) {
      const u = (b / n) * 2 - 1;
      const x = Math.round(u * hw * 0.8);
      const y = Math.round(yb - 7 + (1 - u * u) * 2.5 - Math.abs(u) * 1.5 + (b % 2));
      bulbs.push({ x, y, color: BULBS[(b + i * 2) % BULBS.length], rank: 1 - y / h, phase: (b * 1.7 + i * 2.3) % 6.28 });
    }
  }
  const px = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const solid = (x: number, y: number) => {
    const cx = Math.round(ox + x);
    const cy = Math.round(y);
    if (cx < 0 || cy < starH + 6 || cx >= canvas.width || cy > h - 12) return false;
    return px.data[(cy * canvas.width + cx) * 4 + 3] > 0;
  };
  return { canvas, ox, bulbs, solid };
}

export type GiftStyle = { w: number; h: number; box: string; ribbon: string };

export function drawGift(ctx: Ctx, g: GiftStyle, x: number, y: number, open: boolean) {
  const l = Math.round(x - g.w / 2);
  const t = y - g.h;
  const dark = mix(g.box, "#141034", 0.35);
  const light = mix(g.box, "#ffffff", 0.22);
  const rd = mix(g.ribbon, "#141034", 0.25);
  const r = (c: string, dx: number, dy: number, w: number, h: number) => {
    ctx.fillStyle = c;
    ctx.fillRect(l + dx, t + dy, w, h);
  };
  const mid = Math.floor(g.w / 2) - 1;
  r(g.box, 0, 4, g.w, g.h - 4);
  r(dark, g.w - 4, 4, 4, g.h - 4);
  r(dark, 0, g.h - 1, g.w, 1);
  r(g.ribbon, mid, 4, 3, g.h - 4);
  if (open) {
    r("#141034", 1, 3, g.w - 2, 2);
    r("#fff1c4", 3, 2, 3, 2);
    r("#fff1c4", g.w - 7, 1, 3, 3);
    r("#ffe07a", mid, 1, 2, 3);
    return;
  }
  r(light, -1, 1, g.w + 2, 4);
  r(g.box, -1, 3, g.w + 2, 2);
  r(dark, g.w - 3, 1, 4, 4);
  r(dark, 0, 5, g.w, 1);
  r(g.ribbon, mid, 1, 3, 5);
  // bow
  r(g.ribbon, mid - 4, -2, 4, 3);
  r(g.ribbon, mid + 3, -2, 4, 3);
  r(rd, mid - 3, -1, 2, 1);
  r(rd, mid + 4, -1, 2, 1);
  r(rd, mid, -1, 3, 2);
}
