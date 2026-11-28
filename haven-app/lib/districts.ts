import { ELEMENT_COLOR } from "./elements";

export type District = {
  label: string; element: string; color: string;
  name: string; role: string; // fallback when the forge is offline
};

type Base = Omit<District, "color">;

// One district per bender. Where each stands is up to the map: see the TownSpec in lib/maps.ts.
const BASE: Record<string, Base> = {
  scholar: { label: "Tide Library", element: "water", name: "Mirelle Tidecall", role: "Scholar" },
  coach: { label: "Wind Temple", element: "air", name: "Suri Windquill", role: "Coach" },
  ledger: { label: "Hall of Records", element: "metal", name: "Brannoc Ironvein", role: "Scorekeeper" },
  foreman: { label: "Town Hall", element: "earth", name: "Tovan Stoneward", role: "Foreman" },
  herald: { label: "Herald's Square", element: "fire", name: "Kael Emberline", role: "Herald" },
  scout: { label: "Dune Watch", element: "sand", name: "Dara Sandseer", role: "Scout" },
  runner: { label: "Post House", element: "lightning", name: "Zeph Sparkrun", role: "Runner" },
  aide: { label: "Meditation Sanctum", element: "all", name: "Sahrin", role: "Executive Assistant" },
};

/** What each district is and what happens there, for the side panel. */
export const ABOUT: Record<string, { what: string; happens: string }> = {
  scholar: {
    what: "Mirelle's library and study hall at the heart of town, with a reflecting pool out front.",
    happens: "Daily Aikido and AppSec lessons are written here, with quizzes and drills. Every road in Ellora starts at its steps.",
  },
  coach: {
    what: "Suri's hilltop temple, open to the wind, with bells and long banners.",
    happens: "Each night she reads the day's log and writes coaching notes. On Sundays she runs the Rep Review and gathers journal themes. Journal entries themselves are never touched.",
  },
  ledger: {
    what: "Brannoc's stone hall of numbers, with a round vault door.",
    happens: "Once a month he turns the logs into the Impact Ledger, resume bullets and a negotiation brief. Every figure comes from code, never from a guess.",
  },
  foreman: {
    what: "Tovan's town hall, with a clock tower and the week's notice board.",
    happens: "Each morning he turns Nick's own plan into a short brief for the day. The weekly targets hang on the board out front.",
  },
  herald: {
    what: "Kael's square, with a raised stage, a brazier and crimson banners.",
    happens: "He drafts tomorrow's video outline here: the hook, the points and the close. Outlines only, never full scripts.",
  },
  scout: {
    what: "Dara's sandstone watchtower, built into the town wall.",
    happens: "Once a week she studies what is working on YouTube and logs research and video ideas. At night she keeps watch over the dunes.",
  },
  runner: {
    what: "Zeph's courier station, with a pigeon loft and a lightning spire.",
    happens: "New notes land in the Inbox and he sorts each one to the right district. Quick work on the fast, low-cost model.",
  },
  aide: {
    what: "Sahrin's sanctum: a round courtyard ringed by seven element stones, with a column of spirit light at its center.",
    happens: "Sahrin checks everyone's work here and writes Nick a daily summary. When Nick changes something, she relays it to the team. When a task fails, she sets out to help.",
  },
};

export const DISTRICTS: Record<string, District> = Object.fromEntries(
  Object.entries(BASE).map(([k, d]) => [k, { ...d, color: ELEMENT_COLOR[d.element] }]),
);

/** A member of the brigade, with the district they call home. */
export type Member = { name: string; role: string; element: string; color: string; district: string };

/** Everyone who walks around Ellora: one bender per district. */
export const CREW: Record<string, Member> = Object.fromEntries(
  Object.entries(DISTRICTS).map(([k, d]) => [k, { name: d.name, role: d.role, element: d.element, color: d.color, district: k }]),
);

/** Town places: buildings with no bender. Every town has all six (placed by lib/town.ts). */
export const PLACES: Record<string, { label: string; what: string; happens: string }> = {
  neighborhood: {
    label: "Neighborhood",
    what: "Eight homes along two crossing lanes, with rooftop gardens, domes, laundry lines, a covered well and street lanterns.",
    happens: "Where the townsfolk live. Zeph runs deliveries down its lanes.",
  },
  market: {
    label: "Market",
    what: "A plaza with a tiered fountain, striped stalls selling fruit, pottery, cloth and grain, shopfronts and strings of lanterns.",
    happens: "The busiest square in town. Brannoc counts the stalls, and Kael tries out his hooks on the crowd.",
  },
  training: {
    label: "Training Yard",
    what: "A sand arena ringed in the seven element colors, an open training pavilion and a practice station for each element.",
    happens: "Tovan and Kael drill here. Any bender can come to practice.",
  },
  farm: {
    label: "Farm",
    what: "Wheat, pepper, melon and greens fed by an irrigation canal and a water wheel, with a farmhouse, two granaries and haystacks.",
    happens: "It feeds the town. Sahrin walks the rows on her rounds.",
  },
  garden: {
    label: "Garden",
    what: "A lily pond, flower beds, stepping-stone paths, a teal-domed gazebo and a vine-covered arch.",
    happens: "The quiet corner of town. Mirelle reads here and Suri comes to meditate.",
  },
  pen: {
    label: "Animal Pen",
    what: "Three fenced corrals with tame sandhorns, a mesa snail and dune hoppers, a red barn, a shepherd hut, troughs and hay.",
    happens: "Dara checks on the animals after her watch.",
  },
};
/** Ring and label color for town places. */
export const PLACE_COLOR = "#cdb68a";

