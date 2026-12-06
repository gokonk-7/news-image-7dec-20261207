// news-image-7dec-20261207 — draws a newspaper front page summing up
// Monday 7 December 2026 world news, entirely in code.
// Node 22 standard library only. No network, no clock, no randomness:
// two runs write byte-identical PNGs to /output/entry.png.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;

// ---- canvas: RGB buffer -------------------------------------------------
const px = new Uint8Array(W * H * 3);

type RGB = [number, number, number];

function fillAll(c: RGB): void {
  for (let i = 0; i < W * H; i++) {
    px[i * 3] = c[0];
    px[i * 3 + 1] = c[1];
    px[i * 3 + 2] = c[2];
  }
}

function setPx(x: number, y: number, c: RGB): void {
  x = Math.floor(x);
  y = Math.floor(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  const x0 = Math.max(0, Math.floor(x));
  const y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(W, Math.ceil(x + w));
  const y1 = Math.min(H, Math.ceil(y + h));
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) setPx(xx, yy, c);
  }
}

function hline(x0: number, x1: number, y: number, c: RGB, t = 1): void {
  for (let yy = y; yy < y + t; yy++)
    for (let xx = Math.min(x0, x1); xx <= Math.max(x0, x1); xx++) setPx(xx, yy, c);
}

function vline(x: number, y0: number, y1: number, c: RGB, t = 1): void {
  for (let xx = x; xx < x + t; xx++)
    for (let yy = Math.min(y0, y1); yy <= Math.max(y0, y1); yy++) setPx(xx, yy, c);
}

// Bresenham line with square thickness.
function line(x0i: number, y0i: number, x1i: number, y1i: number, c: RGB, t = 1): void {
  let x0 = Math.round(x0i);
  let y0 = Math.round(y0i);
  const x1 = Math.round(x1i);
  const y1 = Math.round(y1i);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    rect(x - Math.floor(t / 2), y - Math.floor(t / 2), t, t, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

function circle(cx: number, cy: number, r: number, c: RGB): void {
  for (let yy = -r; yy <= r; yy++) {
    const span = Math.floor(Math.sqrt(r * r - yy * yy));
    for (let xx = -span; xx <= span; xx++) setPx(cx + xx, cy + yy, c);
  }
}

function ring(cx: number, cy: number, r0: number, r1: number, c: RGB): void {
  for (let yy = -r1; yy <= r1; yy++) {
    for (let xx = -r1; xx <= r1; xx++) {
      const d = Math.sqrt(xx * xx + yy * yy);
      if (d >= r0 && d <= r1) setPx(cx + xx, cy + yy, c);
    }
  }
}

// Filled triangle (scanline).
function tri(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, c: RGB): void {
  const minY = Math.max(0, Math.floor(Math.min(ay, by, cy)));
  const maxY = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    const edges: [number, number, number, number][] = [
      [ax, ay, bx, by],
      [bx, by, cx, cy],
      [cx, cy, ax, ay],
    ];
    for (const [x0, y0, x1, y1] of edges) {
      if ((y0 <= y && y < y1) || (y1 <= y && y < y0)) {
        xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
      }
    }
    if (xs.length >= 2) {
      const lo = Math.floor(Math.min(...xs));
      const hi = Math.ceil(Math.max(...xs));
      for (let x = lo; x <= hi; x++) setPx(x, y, c);
    }
  }
}

// ---- palette ------------------------------------------------------------
const PAPER: RGB = [246, 241, 229];
const INK: RGB = [26, 26, 26];
const NAVY: RGB = [22, 38, 77];
const NAVY2: RGB = [30, 52, 102];
const NIGHT: RGB = [13, 22, 48];
const RED: RGB = [178, 34, 30];
const RED2: RGB = [205, 60, 50];
const GOLD: RGB = [216, 164, 65];
const WHITE: RGB = [255, 255, 255];
const GREY: RGB = [120, 118, 110];
const LGREY: RGB = [210, 206, 196];
const CARD: RGB = [255, 253, 247];
const SKY1: RGB = [168, 205, 228];
const SEA1: RGB = [31, 95, 139];
const SEA2: RGB = [20, 69, 107];
const SAND: RGB = [196, 164, 120];
const CREAM: RGB = [232, 214, 178];
const ORANGE: RGB = [232, 116, 30];
const YELLOW: RGB = [244, 196, 60];
const PALE: RGB = [245, 230, 170];
const GREEN: RGB = [46, 110, 70];
const DARK: RGB = [40, 40, 44];
const BLUE: RGB = [46, 110, 190];

// ---- hand-written 5x7 bitmap font (uppercase, digits, punctuation) -----
const FONT: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#..##", "#.#.#", "##..#", "#...#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  ",": [".....", ".....", ".....", ".....", ".##..", ".##..", ".#..."],
  ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
  ";": [".....", ".##..", ".##..", ".....", ".##..", ".##..", ".#..."],
  "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
  ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
  "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
  "%": ["##..#", "##.#.", "...#.", "..#..", ".#...", "#.##.", "#..##"],
  $: ["..#..", ".####", "#.#.#", ".###.", "..#.#", "####.", "..#.."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "=": [".....", ".....", "#####", ".....", "#####", ".....", "....."],
  "&": [".###.", "#...#", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
  "'": ["..#..", "..#..", "..#..", ".....", ".....", ".....", "....."],
  '"': [".#.#.", ".#.#.", ".#.#.", ".....", ".....", ".....", "....."],
  "\u2022": [".....", ".....", ".###.", ".###.", ".###.", ".....", "....."],
};

// ---- text drawing --------------------------------------------------------
function textWidth(s: string, scale: number): number {
  if (s.length === 0) return 0;
  return s.length * 6 * scale - scale;
}

function drawText(x: number, y: number, s: string, scale: number, c: RGB): void {
  let cx = x;
  for (const ch of s) {
    const g = FONT[ch] ?? FONT["?"];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (g[row][col] === "#") rect(cx + col * scale, y + row * scale, scale, scale, c);
      }
    }
    cx += 6 * scale;
  }
}

function drawTextCentered(cx: number, y: number, s: string, scale: number, c: RGB): void {
  drawText(cx - Math.floor(textWidth(s, scale) / 2), y, s, scale, c);
}

// Greedy word wrap to a max pixel width. Returns lines.
function wrap(s: string, scale: number, maxW: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const cand = cur === "" ? w : cur + " " + w;
    if (textWidth(cand, scale) <= maxW) {
      cur = cand;
    } else {
      if (cur !== "") lines.push(cur);
      cur = w;
    }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

function drawLines(x: number, y: number, lines: string[], scale: number, c: RGB, leading: number): void {
  let yy = y;
  for (const ln of lines) {
    drawText(x, yy, ln, scale, c);
    yy += 7 * scale + leading;
  }
}

// ---- PNG encoder (filter 0 scanlines, zlib) ------------------------------
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t.push(c >>> 0);
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- pictograms (each drawn in a square box) -----------------------------
// 1. Gaza: building silhouette under an explosion starburst.
function picBlast(x: number, y: number, s: number): void {
  const cx = x + s * 0.5;
  const cy = y + s * 0.42;
  rect(x + s * 0.08, y + s * 0.62, s * 0.22, s * 0.3, DARK);
  rect(x + s * 0.36, y + s * 0.7, s * 0.26, s * 0.22, DARK);
  rect(x + s * 0.68, y + s * 0.56, s * 0.24, s * 0.36, DARK);
  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    const r1 = s * 0.3;
    const x2 = cx + Math.cos(ang) * r1;
    const y2 = cy + Math.sin(ang) * r1;
    tri(cx, cy, x2 + Math.cos(ang + 0.35) * s * 0.09, y2 + Math.sin(ang + 0.35) * s * 0.09,
      x2 + Math.cos(ang - 0.35) * s * 0.09, y2 + Math.sin(ang - 0.35) * s * 0.09,
      a % 2 === 0 ? ORANGE : YELLOW);
  }
  circle(cx, cy, s * 0.15, YELLOW);
  circle(cx, cy, s * 0.08, ORANGE);
  circle(cx - s * 0.22, cy - s * 0.28, s * 0.08, GREY);
  circle(cx + s * 0.2, cy - s * 0.32, s * 0.1, GREY);
}

// 2. Hormuz: tanker on the sea with a jet overhead.
function picTanker(x: number, y: number, s: number): void {
  rect(x, y + s * 0.5, s, s * 0.42, SEA1);
  rect(x, y + s * 0.72, s, s * 0.2, SEA2);
  hline(x + s * 0.06, x + s * 0.4, y + s * 0.6, WHITE, 2);
  hline(x + s * 0.55, x + s * 0.92, y + s * 0.82, WHITE, 2);
  // jet: fuselage + swept wings
  const jx = x + s * 0.5;
  const jy = y + s * 0.2;
  tri(jx - s * 0.3, jy + s * 0.06, jx + s * 0.28, jy, jx - s * 0.18, jy + s * 0.14, DARK);
  line(jx - s * 0.1, jy, jx + s * 0.05, jy + s * 0.12, DARK, 3);
  line(jx - s * 0.1, jy, jx + s * 0.05, jy - s * 0.12, DARK, 3);
  // tanker hull
  rect(x + s * 0.1, y + s * 0.62, s * 0.8, s * 0.2, DARK);
  rect(x + s * 0.62, y + s * 0.44, s * 0.2, s * 0.18, DARK);
  rect(x + s * 0.18, y + s * 0.54, s * 0.14, s * 0.08, RED2);
  // flame on the tanker
  tri(x + s * 0.72, y + s * 0.26, x + s * 0.62, y + s * 0.44, x + s * 0.82, y + s * 0.44, ORANGE);
  tri(x + s * 0.72, y + s * 0.34, x + s * 0.66, y + s * 0.44, x + s * 0.78, y + s * 0.44, YELLOW);
}

// 3. MI6 warning: podium + microphone + rising red bars.
function picPodium(x: number, y: number, s: number): void {
  rect(x + s * 0.06, y + s * 0.68, s * 0.13, s * 0.24, RED2);
  rect(x + s * 0.26, y + s * 0.52, s * 0.13, s * 0.4, RED2);
  rect(x + s * 0.46, y + s * 0.36, s * 0.13, s * 0.56, RED2);
  // podium
  rect(x + s * 0.62, y + s * 0.6, s * 0.3, s * 0.32, NAVY);
  tri(x + s * 0.6, y + s * 0.6, x + s * 0.94, y + s * 0.6, x + s * 0.77, y + s * 0.48, NAVY2);
  line(x + s * 0.77, y + s * 0.48, x + s * 0.77, y + s * 0.24, DARK, 3);
  circle(x + s * 0.77, y + s * 0.22, s * 0.06, DARK);
  // small globe
  circle(x + s * 0.14, y + s * 0.2, s * 0.11, SEA1);
  line(x + s * 0.05, y + s * 0.2, x + s * 0.23, y + s * 0.2, WHITE, 2);
}

// 4. Tunnel fire: dark tunnel mouth + flames.
function picFire(x: number, y: number, s: number): void {
  rect(x + s * 0.08, y + s * 0.34, s * 0.84, s * 0.58, LGREY);
  circle(x + s * 0.5, y + s * 0.62, s * 0.3, DARK);
  rect(x + s * 0.2, y + s * 0.62, s * 0.6, s * 0.3, DARK);
  tri(x + s * 0.5, y + s * 0.1, x + s * 0.3, y + s * 0.62, x + s * 0.7, y + s * 0.62, ORANGE);
  tri(x + s * 0.5, y + s * 0.26, x + s * 0.38, y + s * 0.62, x + s * 0.62, y + s * 0.62, YELLOW);
  circle(x + s * 0.5, y + s * 0.56, s * 0.08, YELLOW);
}

// 5. Mine attack: mountain + crossed pickaxes + gold nuggets.
function picMine(x: number, y: number, s: number): void {
  tri(x + s * 0.04, y + s * 0.92, x + s * 0.5, y + s * 0.18, x + s * 0.96, y + s * 0.92, GREY);
  tri(x + s * 0.5, y + s * 0.18, x + s * 0.66, y + s * 0.5, x + s * 0.38, y + s * 0.5, WHITE);
  line(x + s * 0.2, y + s * 0.86, x + s * 0.78, y + s * 0.3, DARK, 5);
  line(x + s * 0.78, y + s * 0.86, x + s * 0.2, y + s * 0.3, DARK, 5);
  circle(x + s * 0.18, y + s * 0.86, s * 0.07, GOLD);
  circle(x + s * 0.82, y + s * 0.86, s * 0.07, GOLD);
  circle(x + s * 0.5, y + s * 0.94, s * 0.07, GOLD);
}

// 6. Markets: gold coin + rising chart arrow.
function picCoin(x: number, y: number, s: number): void {
  circle(x + s * 0.3, y + s * 0.55, s * 0.32, GOLD);
  ring(x + s * 0.3, y + s * 0.55, s * 0.26, s * 0.32, [176, 128, 40]);
  drawText(x + s * 0.3 - 8, y + s * 0.55 - 12, "B", 3, [120, 84, 20]);
  // chart arrow: up and to the right
  line(x + s * 0.58, y + s * 0.78, x + s * 0.72, y + s * 0.55, GREEN, 4);
  line(x + s * 0.72, y + s * 0.55, x + s * 0.82, y + s * 0.68, GREEN, 4);
  line(x + s * 0.82, y + s * 0.68, x + s * 0.96, y + s * 0.4, GREEN, 4);
  tri(x + s * 0.96, y + s * 0.4, x + s * 0.86, y + s * 0.4, x + s * 0.94, y + s * 0.28, GREEN);
}

// ---- lead illustration: the Knesset at midnight --------------------------
// Fixed star positions (deterministic, no randomness).
const STARS: [number, number][] = [
  [0.06, 0.1], [0.16, 0.05], [0.3, 0.12], [0.44, 0.06], [0.58, 0.1],
  [0.7, 0.05], [0.88, 0.14], [0.94, 0.05], [0.1, 0.24], [0.24, 0.2],
  [0.82, 0.26], [0.96, 0.3], [0.36, 0.22], [0.64, 0.2],
];

function drawLeadScene(x: number, y: number, w: number, h: number): void {
  // night sky
  rect(x, y, w, Math.floor(h * 0.55), NIGHT);
  rect(x, y + Math.floor(h * 0.55), w, h - Math.floor(h * 0.55), NAVY2);
  // stars
  for (const [fx, fy] of STARS) {
    circle(x + Math.floor(w * fx), y + Math.floor(h * fy), 2, WHITE);
  }
  // moon
  circle(x + Math.floor(w * 0.86), y + Math.floor(h * 0.14), 24, PALE);
  circle(x + Math.floor(w * 0.86) - 8, y + Math.floor(h * 0.14) - 5, 5, [220, 200, 140]);
  circle(x + Math.floor(w * 0.86) + 6, y + Math.floor(h * 0.14) + 7, 4, [220, 200, 140]);
  // Knesset building: dome first, then base covers its lower half,
  // then columns on top, so the dome sits on the roof.
  const by = y + Math.floor(h * 0.52);
  circle(x + Math.floor(w * 0.5), by, Math.floor(w * 0.11), GOLD);
  rect(x + Math.floor(w * 0.06), by, Math.floor(w * 0.88), Math.floor(h * 0.3), CREAM);
  // columns
  for (let i = 0; i < 6; i++) {
    rect(x + Math.floor(w * (0.14 + i * 0.13)), by + 8, 12, Math.floor(h * 0.3) - 16, WHITE);
  }
  // flag on the dome
  const dtop = by - Math.floor(w * 0.11);
  line(x + Math.floor(w * 0.5), dtop, x + Math.floor(w * 0.5), dtop - 30, DARK, 3);
  rect(x + Math.floor(w * 0.5), dtop - 30, 30, 16, WHITE);
  rect(x + Math.floor(w * 0.5), dtop - 24, 30, 4, BLUE);
  // big clock, hands at twelve (midnight)
  const ccx = x + Math.floor(w * 0.82);
  const ccy = by + Math.floor(h * 0.15);
  circle(ccx, ccy, 34, WHITE);
  ring(ccx, ccy, 30, 34, INK);
  line(ccx, ccy, ccx, ccy - 24, INK, 4);
  line(ccx, ccy, ccx, ccy - 16, INK, 4);
  circle(ccx, ccy, 4, RED);
  // ground shadow
  rect(x, y + h - 30, w, 30, NIGHT);
  drawText(x + 12, y + h - 24, "THE KNESSET, JERUSALEM - MIDNIGHT", 2, WHITE);
}

// ---- page layout ---------------------------------------------------------
function drawMasthead(): void {
  rect(0, 0, W, 120, NAVY);
  drawTextCentered(512, 12, "THE MONDAY EDITION", 6, GOLD);
  drawTextCentered(512, 62, "MONDAY 7 DECEMBER 2026", 5, WHITE);
  hline(40, 984, 106, GOLD, 3);
  // thin gold frame around the whole page
  hline(8, 1015, 8, GOLD, 2);
  hline(8, 1015, 1015, GOLD, 2);
  vline(8, 8, 1015, GOLD, 2);
  vline(1015, 8, 1015, GOLD, 2);
}

function drawLead(): void {
  // red banner
  rect(24, 126, 976, 28, RED);
  drawTextCentered(512, 131, "MIDNIGHT IN JERUSALEM", 3, WHITE);
  // scene on the left
  drawLeadScene(24, 162, 440, 266);
  // text on the right
  const tx = 488;
  const tw = 512;
  drawText(tx, 168, "LEAD STORY - ISRAEL", 3, RED);
  const head = wrap("EISENKOT FACES MIDNIGHT DEADLINE", 4, tw);
  drawLines(tx, 196, head, 4, INK, 6);
  hline(tx, tx + tw, 268, RED, 4);
  const p1 = wrap(
    "OPPOSITION LEADER GADI EISENKOT HAS UNTIL MIDNIGHT SUNDAY TO TELL PRESIDENT HERZOG HE CAN FORM A GOVERNMENT OUSTING PM NETANYAHU, OR ASK FOR A 14-DAY EXTENSION.",
    2,
    tw,
  );
  drawLines(tx, 280, p1, 2, INK, 3);
  const p2 = wrap(
    "NEITHER BLOC WON THE 61 SEATS NEEDED AFTER THE 27 OCT ELECTION. NETANYAHU HOLDS 53 SEATS.",
    2,
    tw,
  );
  drawLines(tx, 356, p2, 2, INK, 3);
  drawText(tx, 412, "SOURCES: AP, CNN, FOX NEWS - 6 DEC 2026", 2, GREY);
}

type PicFn = (x: number, y: number, s: number) => void;

function drawCard(
  x: number,
  y: number,
  w: number,
  h: number,
  accent: RGB,
  kicker: string,
  title: string,
  body: string,
  pic: PicFn,
): void {
  rect(x, y, w, h, CARD);
  rect(x, y, w, 8, accent);
  hline(x, x + w - 1, y + h - 1, LGREY, 2);
  vline(x, y, y + h - 1, LGREY, 2);
  vline(x + w - 2, y, y + h - 1, LGREY, 2);
  drawText(x + 16, y + 14, kicker, 2, RED);
  drawText(x + 16, y + 34, title, 3, INK);
  pic(x + 16, y + 58, 56);
  const lines = wrap(body, 2, w - 100);
  drawLines(x + 84, y + 58, lines, 2, INK, 1);
}

function drawGrid(): void {
  const cw = 488;
  const ch = 130;
  const rows = [438, 572, 706];
  drawCard(24, rows[0], cw, ch, RED, "GAZA - AP, 6 DEC 2026", "ISRAEL KILLS HAMAS CHIEF",
    "ISRAEL SAYS IT KILLED HAMAS MILITARY WING CHIEF NAFIZ SABIH IN A PRE-DAWN GAZA CITY AIRSTRIKE. 6 KILLED, 8 WOUNDED.",
    picBlast);
  drawCard(512, rows[0], cw, ch, NAVY, "HORMUZ - BACKGROUND, 4-5 DEC", "TANKERS HIT OFF UAE COAST",
    "FOUR TANKERS HIT BY UNKNOWN PROJECTILES OFF THE UAE COAST SINCE FRIDAY. A US F-16 WENT DOWN NEARBY; ITS PILOT WAS RESCUED.",
    picTanker);
  drawCard(24, rows[1], cw, ch, NAVY2, "DOHA FORUM - 5 DEC 2026", "600,000 RUSSIANS KILLED",
    "UK SPY CHIEF BLAISE METREWELI SAYS MORE THAN 600,000 RUSSIAN TROOPS HAVE BEEN KILLED IN UKRAINE SINCE THE 2022 INVASION.",
    picPodium);
  drawCard(512, rows[1], cw, ch, ORANGE, "FUJIAN, CHINA - BACKGROUND, 4 DEC", "26 KILLED IN TUNNEL FIRE",
    "A TRUCK CAUGHT FIRE IN THE JIKENG TUNNEL IN FUJIAN PROVINCE, KILLING 26 PEOPLE, CHINESE STATE MEDIA REPORTS.",
    picFire);
  drawCard(24, rows[2], cw, ch, GOLD, "BALOCHISTAN - BACKGROUND, 6 DEC", "GOLD MINE ATTACKED",
    "MILITANTS ATTACKED THE REKO DIQ GOLD AND COPPER MINE IN BALOCHISTAN. 5+ KILLED, INCLUDING FOREIGN NATIONALS; HOSTAGES TAKEN.",
    picMine);
  drawCard(512, rows[2], cw, ch, GREEN, "MARKETS - CME FEDWATCH, 2-3 DEC", "FED DECIDES WEDNESDAY",
    "BITCOIN NEAR $53,000 AFTER A 10% SLIDE ON 3 DEC. THE FED MEETS TUE-WED; MARKETS PRICE A 25BP HIKE AT 91% ODDS.",
    picCoin);
}

function drawWeekAhead(): void {
  const y = 844;
  const h = 96;
  rect(24, y, 976, h, CARD);
  rect(24, y, 976, 8, GOLD);
  hline(24, 999, y + h - 1, LGREY, 2);
  vline(24, y, y + h - 1, LGREY, 2);
  vline(998, y, y + h - 1, LGREY, 2);
  drawText(40, y + 14, "WEEK AHEAD", 3, NAVY);
  const colW = 300;
  const items = [
    "TUE-WED 8-9 DEC - US FED DECIDES. 91% ODDS OF A 25BP HIKE (CME FEDWATCH)",
    "INDIA RAISED ITS REPO RATE 50BP TO 6% (RBI, 5 DEC)",
    "EL NINO PEAKS DEC-JAN: RECORD +3.6C PACIFIC WARMING (WMO, 6 DEC)",
  ];
  items.forEach((it, i) => {
    const lines = wrap(it, 2, colW);
    drawLines(40 + i * 328, y + 40, lines, 2, INK, 2);
  });
}

function drawTicker(): void {
  const t = wrap(
    "SPORT: CHELSEA BEAT LIVERPOOL 3-0. CANADA WON THE CONCACAF WOMEN'S TITLE 3-1 OVER JAMAICA. GUKESH DREW GAME 8, WORLD CHESS. ALSO: NIDAL HASAN EXECUTED BY FIRING SQUAD - FIRST US MILITARY EXECUTION SINCE 1961 (BACKGROUND, 5 DEC).",
    2,
    976,
  );
  drawLines(24, 948, t, 2, INK, 3);
}

function drawFooter(): void {
  rect(0, 1000, W, 24, NAVY);
  drawTextCentered(
    512,
    1005,
    "SOURCES: AP, CNN, FOX NEWS, UKMTO, CENTCOM, WMO, RBI, CME FEDWATCH",
    2,
    WHITE,
  );
}

function main(): void {
  fillAll(PAPER);
  drawMasthead();
  drawLead();
  drawGrid();
  drawWeekAhead();
  drawTicker();
  drawFooter();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(`${outDir}/entry.png`, encodePNG());
}

main();
