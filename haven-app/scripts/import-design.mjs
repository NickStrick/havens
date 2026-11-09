// Imports boards from the "Ellora Art Direction" Claude Design canvas into public/assets.
//
//   node scripts/import-design.mjs <folder with the canvas's .dc.html files>
//
// Each board is a self-contained SVG, so it is saved as .svg (sharp at any zoom).
// A painted .png with the same name later takes priority over the .svg.
import fs from "node:fs";
import path from "node:path";

const src = process.argv[2];
if (!src || !fs.existsSync(src)) {
  console.error("usage: node scripts/import-design.mjs <folder with .dc.html files>");
  process.exit(1);
}

const DISTRICTS = {
  TideLibrary: "scholar", WindTemple: "coach", HallOfRecords: "ledger", TownHall: "foreman",
  HeraldsSquare: "herald", DuneWatch: "scout", PostHouse: "runner",
};
const BENDERS = {
  BenderWater: "scholar", BenderAir: "coach", BenderMetal: "ledger", BenderEarth: "foreman",
  BenderFire: "herald", BenderSand: "scout", BenderLightning: "runner",
};

// Terrain boards: TileDesertDunes -> terrain/dunes.svg (and -night).
const TILES = {
  TileDesertDunes: "dunes", TileDesertRocky: "rocky", TileDesertCrystal: "crystal",
  TileForestPalm: "palm", TileForestAcacia: "acacia", TileForestMesa: "mesa",
  TileWaterDeep: "deep", TileWaterLagoon: "lagoon", TileWaterOasis: "oasis",
  TileDesertMountain: "mountain", TileDesertDuneMountain: "dunemountain",
  TileDesertRuins: "ruins", TileGiantCrystal: "giantcrystal",
  // seamless water: open ocean, and coast tiles named by the screen edges that touch land
  WaterOcean: "ocean",
  WaterCoastE: "coast-e", WaterCoastNE: "coast-ne", WaterCoastNW: "coast-nw",
  WaterCoastW: "coast-w", WaterCoastSW: "coast-sw", WaterCoastSE: "coast-se",
  WaterCoastENE: "coast-e-ne", WaterCoastNENW: "coast-ne-nw", WaterCoastNWW: "coast-nw-w",
  WaterCoastWSW: "coast-w-sw", WaterCoastSWSE: "coast-sw-se", WaterCoastSEE: "coast-se-e",
};
// Overlays drawn on top of a terrain hex: TownGate -> overlays/gate.svg, RoadNE -> overlays/road-ne.svg.
const OVERLAYS = {
  TownGate: "gate-ew", TownGateNESW: "gate-nesw", TownGateNWSE: "gate-nwse",
  WallHub: "wall-hub", WallE: "wall-e", WallNE: "wall-ne", WallNW: "wall-nw",
  WallW: "wall-w", WallSW: "wall-sw", WallSE: "wall-se",
  RoadHub: "road-hub", RoadE: "road-e", RoadNE: "road-ne", RoadNW: "road-nw",
  RoadW: "road-w", RoadSW: "road-sw", RoadSE: "road-se",
};
// Animation sheets (8 x 11 frames of 256 px) are kept whole as benders/<key>/sheet.svg.
// lib/sprites.ts knows which cell holds which pose and direction.

const assets = path.resolve("public/assets");

function target(stem) {
  const night = stem.endsWith("Night");
  const base = night ? stem.slice(0, -5) : stem;
  const n = night ? "-night" : "";
  if (DISTRICTS[base]) return path.join(assets, "districts", `${DISTRICTS[base]}-1${n}.svg`);
  if (TILES[base]) return path.join(assets, "terrain", `${TILES[base]}${n}.svg`);
  if (OVERLAYS[base]) return path.join(assets, "overlays", `${OVERLAYS[base]}${n}.svg`);
  if (BENDERS[stem]) return path.join(assets, "benders", BENDERS[stem], "work.svg");
  return null;
}

/** Drop the long cast shadows drawn into bender art. They trail down-right past the frame and
 *  showed up as stray shapes on the map; the small contact shadow under the feet stays. */
const noCastShadows = (svg) =>
  svg.replace(/<polygon [^>]*fill="#5a1448" opacity="[0-9.]+" stroke="#5a1448"[^>]*><\/polygon>/g, "");

/** Clip every frame of an animation sheet to its own 256 px cell. The art casts long shadows
 *  down and to the right; unclipped, a frame's shadow spills into the top of the cell below. */
function clipFrames(svg) {
  let n = 0;
  const out = svg.replace(/<g transform="translate\((\d+),(\d+)\)"/g, (m) => { n++; return `${m} clip-path="url(#cell)"`; });
  if (n !== 88) console.warn(`[design] expected 88 frames in a sheet, found ${n}`);
  // the clip rect is in each frame's own coordinates, so one definition serves every frame
  return out.replace(/(<svg[^>]*>)/, '$1<defs><clipPath id="cell"><rect width="256" height="256"/></clipPath></defs>');
}

/** Water tiles join into one sea: drop the plinth side faces and the hex outline that land tiles keep. */
function seamlessWater(svg) {
  return svg
    .replace(/<polygon points="69\.8,363\.9 256,452[^>]*><\/polygon>/, "")
    .replace(/<polygon points="256,452 442\.2,363\.9[^>]*><\/polygon>/, "")
    .replace(/(<polygon points="442\.2,356\.8 442\.2,180\.7 256,92\.6 69\.8,180\.7 69\.8,356\.8 256,444\.8"[^>]*?) stroke="[^"]*" stroke-width="[^"]*" stroke-opacity="[^"]*"/, "$1");
}

/** The board's outer <svg>, with {{holes}} filled from data-props defaults and an xmlns added. */
function extractSvg(html) {
  const start = html.indexOf("<svg"), end = html.lastIndexOf("</svg>");
  if (start < 0 || end < 0) return null;
  let svg = html.slice(start, end + 6);
  const props = html.match(/data-props='([^']*)'/);
  const defaults = {};
  if (props) for (const [k, v] of Object.entries(JSON.parse(props[1]))) if (v && "default" in v) defaults[k] = v.default;
  svg = svg.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, k) => defaults[k] ?? m);
  if (/\{\{/.test(svg)) throw new Error("unfilled template hole");
  if (!/^<svg[^>]*xmlns=/.test(svg)) svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  if (/xlink:href/.test(svg) && !/xmlns:xlink=/.test(svg))
    svg = svg.replace("<svg", '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
  return svg + "\n";
}

let n = 0;
for (const f of fs.readdirSync(src)) {
  if (!f.endsWith(".dc.html")) continue;
  const stem = f.replace(".dc.html", "");
  if (stem.endsWith("Sheet") && BENDERS[stem.slice(0, -5)]) {
    const dir = path.join(assets, "benders", BENDERS[stem.slice(0, -5)]);
    fs.mkdirSync(dir, { recursive: true });
    // strips cut from older sheet layouts would shadow the sheet, so remove them
    for (const old of fs.readdirSync(dir)) if (/@\d+\.svg$/.test(old)) fs.rmSync(path.join(dir, old));
    fs.writeFileSync(path.join(dir, "sheet.svg"), clipFrames(noCastShadows(extractSvg(fs.readFileSync(path.join(src, f), "utf8")))));
    console.log(`[design] ${f} -> ${path.relative(process.cwd(), dir)}${path.sep}sheet.svg`);
    n++;
    continue;
  }
  const out = target(stem);
  if (!out) continue;
  let svg = extractSvg(fs.readFileSync(path.join(src, f), "utf8"));
  if (svg && /^Water(Ocean|Coast)/.test(stem)) svg = seamlessWater(svg);
  if (svg && BENDERS[stem]) svg = noCastShadows(svg);
  if (!svg) { console.warn(`[design] no <svg> in ${f}, skipped`); continue; }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, svg);
  console.log(`[design] ${f} -> ${path.relative(process.cwd(), out)}`);
  n++;
}
console.log(`[design] imported ${n} boards. Run "npm run assets" (or restart npm run dev).`);
