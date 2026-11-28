// Copies files the forge owns into the app, so there is one source of truth.
//   ../forge/personalities.json -> lib/personalities.json  (shown in the side panel)
// The copy is committed too, so the app still builds without the forge folder.
import fs from "node:fs";
import path from "node:path";

const pairs = [["../forge/personalities.json", "lib/personalities.json"]];
for (const [from, to] of pairs) {
  const src = path.resolve(from);
  if (!fs.existsSync(src)) { console.warn(`[shared] ${from} not found, keeping lib copy`); continue; }
  const text = fs.readFileSync(src, "utf8");
  if (!fs.existsSync(to) || fs.readFileSync(to, "utf8") !== text) {
    fs.writeFileSync(to, text);
    console.log(`[shared] ${from} -> ${to}`);
  }
}
