import type { Look } from "@/content";

export type Ctx = CanvasRenderingContext2D;
type Palette = Record<string, string>;

export function drawSprite(ctx: Ctx, rows: string[], pal: Palette, x: number, y: number) {
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      const color = pal[rows[r][c]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + c, y + r, 1, 1);
    }
  }
}

/** Mix a hex colour towards another one. */
export function mix(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

/* ---------------- people ---------------- */

const HEAD_SHORT = [
  "...HHHHHH...",
  "..HHHHHHHH..",
  ".HHHhhHHHHH.",
  ".HHHHHHHHHH.",
  ".HHSSHSSHHH.",
  ".HSSSSSSSSH.",
  ".HSESSSSESH.",
  ".SSESSSSESS.",
  ".SKSSSSSSKS.",
  "..SSSSSSSS..",
  "...SSSSSS...",
];
const HEAD_LONG = [
  "...HHHHHH...",
  "..HHHHHHHH..",
  ".HHHhhHHHHH.",
  ".HHHHHHHHHH.",
  ".HHHSSSSHHH.",
  "HHSSSSSSSSHH",
  "HHSESSSSESHH",
  "HhSESSSSESHH",
  "HhKSSSSSSKHH",
  "HHSSSSSSSSHH",
  "HHHSSSSSSHHH",
];
const HAT = [
  ".....PP.....",
  "....PPPP....",
  "...TTTTTT...",
  "..TTTTTTTT..",
  ".TTTTTTTTTT.",
  ".tttttttttt.",
];
const LONG_HAIR = ["HH........HH", "HH........HH", "HH........HH", "h..........h"];
const TORSO = ["..WWWWWWWW..", "..WwWWWWwW..", ".CCCCCCWWCC.", ".CCCCCCWwCC."];
const SIT = [
  "CCcCMMMMCcCC",
  "CCcSMmMMScCC",
  ".CCCMMMMCCC.",
  ".cCCCCCCCCc.",
  ".LLLLLLLLLL.",
  ".LLLL..LLLL.",
  "..LLL..LLL..",
  "..BBB..BBB..",
  ".BBBB..BBBB.",
];
const STAND = [
  "CCcCCCCCCcCC",
  "CCcCCCCCCcCC",
  "SScCCCCCCcSS",
  "..cCCCCCCc..",
  "..LLLLLLLL..",
];
const LEGS = [
  ["..LLL..LLL..", "..LLL..LLL..", "..BBB..BBB..", ".BBBB..BBBB."],
  ["..LLL..LLL..", "..LLL..BBB..", "..BBB..BBBB.", ".BBBB......."],
  ["..LLL..LLL..", "..LLL..LLL..", "..BBB..BBB..", ".BBBB..BBBB."],
  ["..LLL..LLL..", "..BBB..LLL..", ".BBBB..BBB..", ".......BBBB."],
];

export const PERSON_W = 12;
export const PERSON_H = 24;

/** Draws a person whose feet touch y. pose is "sit" or a walk frame 0-3. */
export function drawPerson(ctx: Ctx, look: Look, cx: number, y: number, pose: "sit" | number, blink: boolean) {
  const x = Math.round(cx - PERSON_W / 2);
  const top = Math.round(y - PERSON_H);
  const pal: Palette = {
    H: look.hair,
    h: mix(look.hair, "#ffffff", 0.22),
    S: look.skin,
    K: mix(look.skin, "#e0506a", 0.4),
    E: blink ? mix(look.skin, "#000000", 0.25) : "#1c1830",
    W: look.scarf,
    w: mix(look.scarf, "#1c1830", 0.25),
    C: look.coat,
    c: mix(look.coat, "#1c1830", 0.35),
    L: look.trousers,
    B: "#4a3230",
    M: "#f7f0e0",
    m: "#c8383f",
    T: look.hat ?? "",
    t: look.hat ? mix(look.hat, "#ffffff", 0.7) : "",
    P: "#f7f0e0",
  };
  // Body first, so hair can fall over the coat.
  drawSprite(ctx, TORSO, pal, x, top + 11);
  if (pose === "sit") drawSprite(ctx, SIT, pal, x, top + 15);
  else {
    drawSprite(ctx, STAND, pal, x, top + 15);
    drawSprite(ctx, LEGS[pose % 4], pal, x, top + 20);
  }
  if (look.longHair) drawSprite(ctx, LONG_HAIR, pal, x, top + 11);
  drawSprite(ctx, look.longHair ? HEAD_LONG : HEAD_SHORT, pal, x, top);
  if (look.hat) drawSprite(ctx, HAT, pal, x, top - 2);
}

/* ---------------- props ---------------- */

const CAT = [
  "..a..a..........",
  "..aaaa...aaaa...",
  ".aaaaaa.aaaaaaa.",
  ".aeaaeaaaabaabaa",
  ".aapaaaaabaabaaa",
  "..aaaaaaaaaaaaaa",
  "...wwaaaaaaaaaa.",
];
export function drawCat(ctx: Ctx, x: number, y: number, tail: boolean, awake: boolean) {
  drawSprite(ctx, CAT, { a: "#d98a4a", b: "#b3642f", e: awake ? "#1c1830" : "#a85a2c", p: "#e9a5a0", w: "#f7e6d0" }, x, y - 7);
  ctx.fillStyle = "#b3642f";
  if (tail) {
    ctx.fillRect(x + 15, y - 6, 1, 4);
    ctx.fillRect(x + 16, y - 8, 1, 3);
  } else ctx.fillRect(x + 8, y - 1, 7, 1);
}

const SNOWMAN = [
  "....kkkkk....",
  "....kkkkk....",
  "....rrrrr....",
  "...kkkkkkk...",
  "....wwwww....",
  "...wkwwkws...",
  "...wwwoooo...",
  "...wwwwwws...",
  "....rrrrr....",
  "b..wwwrwws..b",
  ".bwwwwrwwwsb.",
  "..wwwkwwwws..",
  "..wwwwwwwss..",
  "..wwwkwwwss..",
  "..wwwwwwsss..",
  "...wwwssss...",
];
export function drawSnowman(ctx: Ctx, x: number, y: number) {
  drawSprite(ctx, SNOWMAN, { k: "#262544", r: "#c8383f", w: "#eef3ff", s: "#a9b9e2", o: "#f08a3c", b: "#5a3d36" }, x - 6, y - 16);
}

export const STAR = [
  ".....y.....",
  ".....y.....",
  "....yYy....",
  "....yYy....",
  "yyyyYWYyyyy",
  ".yYYWWWYYy.",
  "..yYWWWYy..",
  "...yYWYy...",
  "..yYYyYYy..",
  "..yYy.yYy..",
  ".yy.....yy.",
];

/* ---------------- ornaments ---------------- */

export type OrnamentKind = "red" | "gold" | "blue" | "cane" | "heart" | "star" | "bell";

export const ORNAMENTS: Record<OrnamentKind, { name: string; rows: string[]; pal: Palette }> = {
  red: { name: "bola roja", rows: ["...g...", "..rrr..", ".rwrrr.", ".rrrrd.", ".rrrdd.", "..ddd.."], pal: { g: "#ffd98a", r: "#e2444c", w: "#ffd6d0", d: "#99263a" } },
  gold: { name: "bola dorada", rows: ["...g...", "..rrr..", ".rwrrr.", ".rrrrd.", ".rrrdd.", "..ddd.."], pal: { g: "#fff1c4", r: "#ffc34d", w: "#fff8dd", d: "#c97a26" } },
  blue: { name: "bola azul", rows: ["...g...", "..rrr..", ".rwrrr.", ".rrrrd.", ".rrrdd.", "..ddd.."], pal: { g: "#ffd98a", r: "#5fa8e8", w: "#e4f5ff", d: "#3563ad" } },
  cane: { name: "bastón de caramelo", rows: ["..rwr..", ".w...r.", ".r...w.", ".....r.", ".....w.", ".....r.", ".....w."], pal: { r: "#e2444c", w: "#fff6ea" } },
  heart: { name: "corazón", rows: [".......", ".pp.pp.", "pwppppp", "ppppppd", ".ppppd.", "..ppd..", "...d..."], pal: { p: "#ff7d9c", w: "#ffe1e8", d: "#c24468" } },
  star: { name: "estrella", rows: ["...y...", "...y...", "yyywyyy", ".yywyy.", "..yyy..", ".yy.yy.", ".y...y."], pal: { y: "#ffe07a", w: "#fffbe6" } },
  bell: { name: "campana", rows: ["...r...", "..yyy..", ".ywyyo.", ".yyyyo.", ".yyyyo.", "yyyyyoo", "...k..."], pal: { r: "#e2444c", y: "#ffc34d", w: "#fff3c9", o: "#c97a26", k: "#7a4522" } },
};
