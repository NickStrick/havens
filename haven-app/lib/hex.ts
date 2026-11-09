// Pointy-top hexes, axial coordinates (q, r). TILT squashes the grid vertically
// for the Civ-style angled look without any 3D.
export const HEX = 46; // hex radius in px (the map is 5 rings of land + coast)
// Vertical squash. 0.82 matches the Claude Design tiles exactly, so their hexes tessellate.
export const TILT = 0.82;

// Every Claude Design tile and building board is 512 px with the same hex plaza:
// centered at (256, 268.7), radius 215 px. tileArt() places a board so its hex
// lands exactly on the map hex centered at (x, y).
const ART_PLAZA_Y = 268.7, ART_HEX = 215;
export const tileArt = (x: number, y: number) => {
  const k = HEX / ART_HEX;
  return { x: x - 256 * k, y: y - ART_PLAZA_Y * k, width: 512 * k, height: 512 * k };
};
const SQ3 = Math.sqrt(3);

export const hexToPixel = (q: number, r: number) => ({
  x: HEX * SQ3 * (q + r / 2),
  y: HEX * 1.5 * r * TILT,
});

/** The hex (axial q, r) that contains screen point (x, y). */
export function pixelToHex(x: number, y: number) {
  const fr = y / (HEX * 1.5 * TILT);
  const fq = x / (HEX * SQ3) - fr / 2;
  let q = Math.round(fq), r = Math.round(fr);
  const s = Math.round(-fq - fr);
  const dq = Math.abs(q - fq), dr = Math.abs(r - fr), ds = Math.abs(s - (-fq - fr));
  if (dq > dr && dq > ds) q = -r - s;
  else if (dr > ds) r = -q - s;
  return { q, r };
}

export const hexPoints = (cx: number, cy: number, s = HEX) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 30);
    return `${(cx + s * Math.cos(a)).toFixed(1)},${(cy + s * Math.sin(a) * TILT).toFixed(1)}`;
  }).join(" ");

// every hex within `radius` steps of the center
export const hexDisk = (radius: number) => {
  const out: { q: number; r: number }[] = [];
  for (let q = -radius; q <= radius; q++)
    for (let r = Math.max(-radius, -q - radius); r <= Math.min(radius, -q + radius); r++)
      out.push({ q, r });
  return out;
};

export const ring = (q: number, r: number) => Math.max(Math.abs(q), Math.abs(r), Math.abs(-q - r));

/** Deterministic 0..1 noise per tile, so terrain is the same on every render. */
export const tileNoise = (q: number, r: number) => {
  const s = Math.sin(q * 127.1 + r * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
