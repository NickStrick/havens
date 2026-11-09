// Scans public/assets/ and writes lib/asset-manifest.json, so dropping a file in
// the right folder is all it takes for Ellora to use it. Runs before dev and build.
//
//   public/assets/benders/<agent>/<pose>.png|svg        one still pose (code animates it)
//   public/assets/benders/<agent>/<pose>@8.png          optional 8-frame horizontal strip
//   public/assets/benders/<agent>/sheet.svg|png         8 x 11 animation sheet (layout in lib/sprites.ts)
//   public/assets/benders/<agent>/portrait.png          side panel portrait
//   public/assets/districts/<agent>-<tier>.png|svg      tier 1, 2 or 3
//   public/assets/districts/<agent>-<tier>-night.png|svg  optional night version
//   public/assets/terrain/<type>.png|svg [-night]       hex tile: dunes, rocky, crystal, palm, acacia, mesa,
//                                                       deep, lagoon, oasis, mountain, dunemountain, ruins,
//                                                       giantcrystal, ocean, coast-<edges> (e.g. coast-e-ne)
//   public/assets/overlays/<name>.png|svg [-night]      on top of a hex: gate-ew|nesw|nwse, wall-hub, wall-e, road-hub, road-e, ...
//   public/assets/emblems/<element>.svg|png
//
// When both exist, a painted .png/.webp wins over the .svg from Claude Design.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = path.resolve("public/assets");

// Every URL carries a short content hash, so browsers can cache art for good and still
// pick up a re-import the moment a file changes (see the /assets cache header in next.config).
const v = (rel) => {
  const h = crypto.createHash("sha1").update(fs.readFileSync(path.join(root, rel))).digest("hex").slice(0, 10);
  return `/assets/${rel.replaceAll("\\", "/")}?v=${h}`;
};
const out = { benders: {}, districts: {}, districtsNight: {}, terrain: {}, overlays: {}, emblems: [] };
const RANK = { svg: 0, png: 1, webp: 1 };
// svg first, so a png/webp with the same name overwrites it below
const list = (dir) =>
  (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
    .sort((a, b) => (RANK[path.extname(a).slice(1).toLowerCase()] ?? 1) - (RANK[path.extname(b).slice(1).toLowerCase()] ?? 1));

for (const agent of list(path.join(root, "benders"))) {
  const dir = path.join(root, "benders", agent);
  if (!fs.statSync(dir).isDirectory()) continue;
  out.benders[agent] = {};
  for (const f of list(dir)) {
    const m = f.match(/^([a-z]+)(?:@(\d+))?\.(png|webp|svg)$/i);
    if (m) out.benders[agent][m[1].toLowerCase()] = { src: v(`benders/${agent}/${f}`), frames: Number(m[2] ?? 1) };
  }
}
for (const f of list(path.join(root, "districts"))) {
  const m = f.match(/^([a-z]+)-([123])(-night)?\.(png|webp|svg)$/i);
  if (m) (out[m[3] ? "districtsNight" : "districts"][m[1]] ??= {})[m[2]] = v(`districts/${f}`);
}
for (const f of list(path.join(root, "terrain"))) {
  const m = f.match(/^([a-z-]+?)(-night)?\.(png|webp|svg)$/i);
  if (m) (out.terrain[m[1].toLowerCase()] ??= {})[m[2] ? "night" : "day"] = v(`terrain/${f}`);
}
for (const f of list(path.join(root, "overlays"))) {
  const m = f.match(/^([a-z-]+?)(-night)?\.(png|webp|svg)$/i);
  if (m) (out.overlays[m[1].toLowerCase()] ??= {})[m[2] ? "night" : "day"] = v(`overlays/${f}`);
}
for (const f of list(path.join(root, "emblems"))) {
  const m = f.match(/^([a-z]+)\.(svg|png)$/i);
  if (m) out.emblems.push({ element: m[1].toLowerCase(), src: `/assets/emblems/${f}` });
}

fs.writeFileSync(path.resolve("lib/asset-manifest.json"), JSON.stringify(out, null, 2) + "\n");
const poses = Object.values(out.benders).reduce((n, b) => n + Object.keys(b).length, 0);
console.log(`[assets] ${poses} bender images, ${Object.keys(out.districts).length} districts (${Object.keys(out.districtsNight).length} with night), ${Object.keys(out.terrain).length} terrain tiles, ${Object.keys(out.overlays).length} overlays`);
