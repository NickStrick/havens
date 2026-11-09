import { ELEMENT_COLOR } from "./elements";

export type District = {
  label: string; q: number; r: number; element: string; color: string;
  name: string; role: string; // fallback when the forge is offline
};

type Base = Omit<District, "color">;

// One district tile per bender. Tide Library sits at the center of town.
const BASE: Record<string, Base> = {
  scholar: { label: "Tide Library", q: 0, r: 0, element: "water", name: "Mirelle Tidecall", role: "Scholar" },
  coach: { label: "Wind Temple", q: 2, r: -2, element: "air", name: "Suri Windquill", role: "Coach" },
  ledger: { label: "Hall of Records", q: -2, r: 0, element: "metal", name: "Brannoc Ironvein", role: "Scorekeeper" },
  foreman: { label: "Town Hall", q: 0, r: -2, element: "earth", name: "Tovan Stoneward", role: "Foreman" },
  herald: { label: "Herald's Square", q: 2, r: 0, element: "fire", name: "Kael Emberline", role: "Herald" },
  scout: { label: "Dune Watch", q: 1, r: 2, element: "sand", name: "Dara Sandseer", role: "Scout" },
  runner: { label: "Post House", q: -2, r: 2, element: "lightning", name: "Zeph Sparkrun", role: "Runner" },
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
};

export const DISTRICTS: Record<string, District> = Object.fromEntries(
  Object.entries(BASE).map(([k, d]) => [k, { ...d, color: ELEMENT_COLOR[d.element] }]),
);
