// Cutest Cat Photo Contest — make.fun bounty
// u-mfnakmal-cutest-cat-photo-contest-a8f65d39
//
// A program that draws one cute cat picture, entirely in code: shapes,
// pixels and procedural shading. No photo, no copied artwork — every pixel
// below is computed here. Run: `node main.ts` (Node 22+).
// Writes /output/entry.png (or $OUTPUT_PATH), 1024x1024 PNG.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const W = 1024;
const H = 1024;
const px = new Uint8Array(W * H * 3);

// ---- tiny drawing helpers -------------------------------------------------
type RGB = [number, number, number];

function setPixel(x: number, y: number, c: RGB): void {
  const xi = Math.round(x);
  const yi = Math.round(y);
  if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
  const i = (yi * W + xi) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function blend(x: number, y: number, c: RGB, a: number): void {
  const xi = Math.round(x);
  const yi = Math.round(y);
  if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
  const i = (yi * W + xi) * 3;
  px[i] = Math.round(px[i] * (1 - a) + c[0] * a);
  px[i + 1] = Math.round(px[i + 1] * (1 - a) + c[1] * a);
  px[i + 2] = Math.round(px[i + 2] * (1 - a) + c[2] * a);
}

function fillCircle(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r * r) setPixel(x, y, c);
    }
  }
}

function fillEllipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) setPixel(x, y, c);
    }
  }
}

function fillTriangle(
  ax: number, ay: number, bx: number, by: number,
  cx: number, cy: number, c: RGB,
): void {
  const minX = Math.floor(Math.min(ax, bx, cx));
  const maxX = Math.ceil(Math.max(ax, bx, cx));
  const minY = Math.floor(Math.min(ay, by, cy));
  const maxY = Math.ceil(Math.max(ay, by, cy));
  const d = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const w0 = ((bx - x) * (cy - y) - (by - y) * (cx - x)) / d;
      const w1 = ((cx - x) * (ay - y) - (cy - y) * (ax - x)) / d;
      const w2 = 1 - w0 - w1;
      if (w0 >= 0 && w1 >= 0 && w2 >= 0) setPixel(x, y, c);
    }
  }
}

function drawLine(
  x0: number, y0: number, x1: number, y1: number, c: RGB, w = 2,
): void {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    for (let dy = -w; dy <= w; dy++) {
      for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w) blend(x + dx, y + dy, c, 0.85);
      }
    }
  }
}

function drawArc(
  cx: number, cy: number, r: number, a0: number, a1: number, c: RGB, w = 3,
): void {
  const steps = Math.ceil(Math.abs(a1 - a0) * r);
  for (let s = 0; s <= steps; s++) {
    const a = a0 + ((a1 - a0) * s) / steps;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    for (let dy = -w; dy <= w; dy++) {
      for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w) blend(x + dx, y + dy, c, 0.9);
      }
    }
  }
}

function heart(cx: number, cy: number, s: number, c: RGB): void {
  // Two lobes + a point, drawn as overlapping circles and a triangle.
  fillCircle(cx - s * 0.38, cy - s * 0.18, s * 0.42, c);
  fillCircle(cx + s * 0.38, cy - s * 0.18, s * 0.42, c);
  fillTriangle(
    cx - s * 0.72, cy - s * 0.05,
    cx + s * 0.72, cy - s * 0.05,
    cx, cy + s * 0.85, c,
  );
}

// ---- palette --------------------------------------------------------------
const CREAM: RGB = [255, 244, 224];
const PEACH: RGB = [255, 226, 196];
const SUN: RGB = [255, 214, 130];
const FUR: RGB = [244, 164, 96];
const FUR_DARK: RGB = [214, 128, 58];
const FUR_LIGHT: RGB = [255, 214, 160];
const WHITE: RGB = [255, 255, 255];
const PINK: RGB = [255, 150, 170];
const PINK_DARK: RGB = [232, 110, 135];
const BROWN: RGB = [96, 62, 42];
const INK: RGB = [58, 38, 28];
const GREEN: RGB = [106, 168, 92];
const YARN: RGB = [226, 74, 92];

// ---- background: warm morning gradient, sun, polka dots -------------------
for (let y = 0; y < H; y++) {
  const t = y / H;
  const r = Math.round(255 - 18 * t);
  const g = Math.round(244 - 40 * t);
  const b = Math.round(224 - 18 * t);
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    px[i] = r;
    px[i + 1] = g;
    px[i + 2] = b;
  }
}
// soft sun glow, top-left
for (let y = 0; y < 420; y++) {
  for (let x = 0; x < 420; x++) {
    const d = Math.hypot(x - 130, y - 120);
    if (d < 300) {
      const a = Math.max(0, 1 - d / 300) * 0.35;
      blend(x, y, SUN, a);
    }
  }
}
fillCircle(130, 120, 62, SUN);
fillCircle(130, 120, 48, [255, 228, 160]);
// gentle polka dots
const dots: Array<[number, number, number]> = [
  [880, 130, 16], [920, 300, 12], [120, 830, 14], [880, 850, 18],
  [60, 420, 10], [950, 560, 12], [300, 90, 10], [700, 60, 12],
];
for (const [dx, dy, dr] of dots) fillCircle(dx, dy, dr, PEACH);

// ---- the kitten -----------------------------------------------------------
// ground shadow
fillEllipse(512, 930, 330, 42, [232, 200, 168]);

// tail curling up on the right
drawArc(760, 780, 150, -0.4, 2.4, FUR, 26);
drawArc(760, 780, 150, -0.4, 2.4, FUR_DARK, 10);
fillCircle(872, 668, 34, FUR);
fillCircle(872, 668, 20, FUR_LIGHT);

// body (sitting, fluffy)
fillEllipse(512, 800, 250, 185, FUR);
fillEllipse(512, 845, 175, 120, FUR_LIGHT); // chest patch
// little paws at the bottom
fillEllipse(410, 905, 62, 38, FUR);
fillEllipse(614, 905, 62, 38, FUR);
fillEllipse(410, 905, 40, 24, FUR_LIGHT);
fillEllipse(614, 905, 40, 24, FUR_LIGHT);

// ears (drawn before the head so they peek out behind it)
fillTriangle(285, 340, 385, 140, 455, 360, FUR);
fillTriangle(739, 340, 639, 140, 569, 360, FUR);
fillTriangle(322, 330, 388, 190, 435, 340, PINK);
fillTriangle(702, 330, 636, 190, 589, 340, PINK);

// head
fillCircle(512, 520, 295, FUR);
// forehead stripes
for (const [sx, sy, ex, ey] of [
  [470, 250, 462, 300], [512, 238, 512, 292], [554, 250, 562, 300],
] as Array<[number, number, number, number]>) {
  drawLine(sx, sy, ex, ey, FUR_DARK, 9);
}
// cheek fur tufts
fillTriangle(235, 560, 285, 600, 240, 640, FUR);
fillTriangle(789, 560, 739, 600, 784, 640, FUR);
// muzzle patch
fillEllipse(512, 640, 150, 105, FUR_LIGHT);
fillEllipse(512, 660, 105, 70, WHITE);

// eyes — big, round, sparkling (the cute part)
for (const ex of [392, 632]) {
  fillCircle(ex, 500, 74, WHITE);
  fillCircle(ex, 505, 52, GREEN);
  fillCircle(ex, 505, 50, [88, 148, 76]);
  fillCircle(ex, 508, 26, INK);
  fillCircle(ex - 14, 488, 16, WHITE); // sparkle
  fillCircle(ex + 12, 522, 7, WHITE);
  // eyelashes
  drawLine(ex - 52, 440, ex - 66, 414, INK, 4);
  drawLine(ex + 52, 440, ex + 66, 414, INK, 4);
  drawLine(ex, 428, ex, 400, INK, 4);
}
// blush
fillEllipse(330, 610, 46, 26, PINK);
fillEllipse(694, 610, 46, 26, PINK);

// nose + mouth
fillEllipse(512, 610, 34, 22, PINK_DARK);
drawArc(512, 618, 26, 0.15, Math.PI - 0.15, BROWN, 5);
drawLine(512, 632, 512, 652, BROWN, 4);
drawArc(478, 652, 34, 0.15, Math.PI - 0.15, BROWN, 5);
drawArc(546, 652, 34, 0.15, Math.PI - 0.15, BROWN, 5);

// whiskers
for (const [sx, sy, ex, ey] of [
  [330, 620, 180, 590], [330, 650, 185, 650], [330, 680, 195, 710],
  [694, 620, 844, 590], [694, 650, 839, 650], [694, 680, 829, 710],
] as Array<[number, number, number, number]>) {
  drawLine(sx, sy, ex, ey, [255, 250, 240], 3);
}

// ---- yarn ball + floating hearts ------------------------------------------
fillCircle(830, 880, 58, YARN);
fillCircle(830, 880, 58, YARN);
drawArc(830, 880, 44, 0.3, 2.6, [178, 44, 62], 5);
drawArc(830, 880, 30, 2.2, 4.6, [178, 44, 62], 5);
drawLine(830, 880, 700, 930, YARN, 4);
drawLine(700, 930, 660, 905, YARN, 4);

heart(180, 240, 34, PINK);
heart(880, 380, 26, PINK_DARK);
heart(150, 700, 22, PINK_DARK);
heart(905, 700, 30, PINK);

// ---- PNG encoder (no dependencies) ----------------------------------------
const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0; // filter: none
  raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // colour type: RGB
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

const outPath = process.env.OUTPUT_PATH ?? "/output/entry.png";
mkdirSync(outPath.split("/").slice(0, -1).join("/") || ".", { recursive: true });
writeFileSync(outPath, png);
console.log(JSON.stringify({ wrote: outPath, bytes: png.length, size: `${W}x${H}` }));
