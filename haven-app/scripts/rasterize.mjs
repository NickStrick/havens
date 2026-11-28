// Renders every SVG asset in public/assets to a WebP next to it. Browsers redraw vector art
// from scratch whenever its size changes, which made zooming and walking stutter; bitmaps draw
// almost for free. The manifest prefers the .webp when both exist. Only stale files are redone.
//
//   tiles, buildings, overlays (512 px boards)  ->  768 px, sharp up to ~3.5x zoom on hi-dpi
//   animation sheets (2048 x 2816)              ->  native size (256 px frames)
//   single poses (256 px)                       ->  512 px
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import sharp from "sharp";

const root = path.resolve("public/assets");
const QUALITY = 82;

function targetWidth(file, width) {
  if (/benders[\\/][^\\/]+[\\/]sheet\.svg$/.test(file)) return width; // native
  if (/wildlife[\\/]/.test(file)) return width;                      // creature sheets: native
  if (/(fx|ambient|weather|ui)[\\/]/.test(file)) return width;        // effects, loops, weather, interface: native
  if (width <= 256) return width * 2;                                 // single poses
  return 768;                                                         // 512 boards
}

function* svgs(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "emblems") yield* svgs(p); }
    else if (e.name.endsWith(".svg")) yield p;
  }
}

async function render(svgPath) {
  const out = svgPath.replace(/\.svg$/, ".webp");
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(svgPath).mtimeMs) return false;
  const src = fs.readFileSync(svgPath);
  const { width } = await sharp(src).metadata();
  const w = targetWidth(svgPath, width ?? 512);
  await sharp(src, { density: (72 * w) / (width ?? 512), limitInputPixels: false })
    .resize({ width: w })
    .webp({ quality: QUALITY, alphaQuality: 90, effort: 5 })
    .toFile(out);
  return true;
}

const files = [...svgs(root)];
const started = Date.now();
let done = 0, i = 0;
const workers = Array.from({ length: Math.max(2, os.cpus().length - 1) }, async () => {
  while (i < files.length) {
    const f = files[i++];
    try { if (await render(f)) done++; }
    catch (e) { console.warn(`[raster] ${path.relative(root, f)}: ${e.message}`); }
  }
});
await Promise.all(workers);
console.log(`[raster] ${done} rendered, ${files.length - done} up to date (${((Date.now() - started) / 1000).toFixed(1)}s)`);
