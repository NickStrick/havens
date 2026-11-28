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
  HeraldsSquare: "herald", DuneWatch: "scout", PostHouse: "runner", MeditationSanctum: "aide",
  // town places (no bender lives there): districts/<key>-1.svg like the others
  DistrictNeighborhood: "neighborhood", DistrictMarket: "market", DistrictTrainingYard: "training",
  DistrictFarm: "farm", DistrictGarden: "garden", DistrictAnimalPen: "pen",
};
const BENDERS = {
  BenderWater: "scholar", BenderAir: "coach", BenderMetal: "ledger", BenderEarth: "foreman",
  BenderFire: "herald", BenderSand: "scout", BenderLightning: "runner", BenderAvatar: "aide",
};
// Side panel portraits: the 64 px boards are drawn for small sizes (thicker lines), so use those.
const PORTRAITS = Object.fromEntries(Object.entries(BENDERS).map(([b, k]) => [`Portrait${b.slice(6)}64`, k]));

// Terrain boards: TileDesertDunes -> terrain/dunes.svg (and -night).
const TILES = {
  TileDesertDunes: "dunes", TileDesertRocky: "rocky", TileDesertCrystal: "crystal",
  TileForestPalm: "palm", TileForestAcacia: "acacia", TileForestMesa: "mesa",
  TileWaterDeep: "deep", TileWaterLagoon: "lagoon", TileWaterOasis: "oasis",
  TileDesertMountain: "mountain", TileDesertDuneMountain: "dunemountain",
  TileDesertRuins: "ruins", TileGiantCrystal: "giantcrystal",
  // wilderness landmarks
  WildAbandonedWell: "well", WildCreatureDen: "den", WildFallenCaravan: "caravan", WildWindArch: "windarch",
  // seamless water: open ocean, and coast tiles named by the screen edges that touch land
  WaterOcean: "ocean",
};
// Overlays drawn on top of a terrain hex: TownGate -> overlays/gate.svg, RoadNE -> overlays/road-ne.svg.
// Wildlife lineups: one sheet per region, kept whole (lib/wildlife.ts knows the frame grid).
// Creature sheets (8 x 11 frames like the benders): wildlife/<species>.svg. The Harshlands lineup
// board is a design overview only and is not imported.
const WILDLIFE = {
  CreatureSandhornSheet: "sandhorn", CreatureHopperSheet: "hopper", CreatureFrillbackSheet: "frillback", CreatureMesaSnailSheet: "snail",
  CreatureDuskwingSheet: "duskwing", CreatureSerpentSheet: "serpent",
};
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

/** Any coast board, by the screen edges that touch land: WaterCoastENENW -> coast-e-ne-nw.
 *  New boards (three or four edges) work without touching this file. */
function coastName(base) {
  const m = base.match(/^WaterCoast((?:NE|NW|SE|SW|E|W)+)$/);
  return m ? "coast-" + m[1].match(/NE|NW|SE|SW|E|W/g).join("-").toLowerCase() : null;
}

// Boards not drawn on the map yet, kept for later work: bending effects, ambient loops,
// weather overlays and interface art.
const EXTRAS = {
  AmbientLoops: "ambient/loops", WeatherOverlays: "weather/overlays",
  UiBuildingIcons: "ui/building-icons", UiControls: "ui/controls", UiElementIcons: "ui/element-icons",
  UiPortraitFrames: "ui/portrait-frames", UiResourceIcons: "ui/resource-icons",
};

function target(stem) {
  // districts: <Name>[T2|T3][Night|Dawn|Dusk] -> districts/<key>-<tier>[-night|-dawn|-dusk].svg
  const dm = stem.match(/^(.*?)(T[23])?(Night|Dawn|Dusk)?$/);
  if (dm && DISTRICTS[dm[1]]) {
    const tier = dm[2] ? dm[2].slice(1) : "1", v = dm[3] ? `-${dm[3].toLowerCase()}` : "";
    return path.join(assets, "districts", `${DISTRICTS[dm[1]]}-${tier}${v}.svg`);
  }
  const fx = stem.match(/^Fx(\w+)Sheet$/);
  if (fx) return path.join(assets, "fx", `${fx[1].toLowerCase()}.svg`);
  if (EXTRAS[stem]) return path.join(assets, `${EXTRAS[stem]}.svg`);
  const night = stem.endsWith("Night");
  const base = night ? stem.slice(0, -5) : stem;
  const n = night ? "-night" : "";
  if (TILES[base]) return path.join(assets, "terrain", `${TILES[base]}${n}.svg`);
  if (coastName(base)) return path.join(assets, "terrain", `${coastName(base)}${n}.svg`);
  if (OVERLAYS[base]) return path.join(assets, "overlays", `${OVERLAYS[base]}${n}.svg`);
  if (WILDLIFE[stem]) return path.join(assets, "wildlife", `${WILDLIFE[stem]}.svg`);
  if (BENDERS[stem]) return path.join(assets, "benders", BENDERS[stem], "work.svg");
  if (PORTRAITS[stem]) return path.join(assets, "benders", PORTRAITS[stem], "portrait.svg");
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
  // 8 columns x 11 rows; a sheet may add rows below (Sahrin's row 12: meditation)
  if (n < 88 || n % 8) console.warn(`[design] expected 8 x 11+ frames in a sheet, found ${n}`);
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
  if (svg && (BENDERS[stem] || WILDLIFE[stem])) svg = noCastShadows(svg);
  if (!svg) { console.warn(`[design] no <svg> in ${f}, skipped`); continue; }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, svg);
  console.log(`[design] ${f} -> ${path.relative(process.cwd(), out)}`);
  n++;
}
console.log(`[design] imported ${n} boards. Run "npm run assets" (or restart npm run dev).`);
