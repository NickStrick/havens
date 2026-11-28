"use client";
import { memo } from "react";
import type { Actor } from "@/lib/life";
import type { TownState } from "@/lib/ellora";
import { HEX } from "@/lib/hex";
import { benderSprite, type Pose, type Sprite } from "@/lib/sprites";
import { ElementFx } from "./ElementFx";

// Look of each placeholder person (matches the character brief for Claude Design).
const LOOK: Record<string, { skin: string; hair: string; robe: string; trim: string; long?: boolean; wrap?: boolean; beard?: boolean }> = {
  scholar: { skin: "#6b4430", hair: "#1d1410", robe: "#2a8a8f", trim: "#e9d9b0" },
  coach: { skin: "#b07a52", hair: "#c9c4bb", robe: "#f1dca7", trim: "#e3a72f", long: true },
  ledger: { skin: "#e3b896", hair: "#8f8a84", robe: "#4b4f57", trim: "#a5793c", beard: true },
  foreman: { skin: "#a0704c", hair: "#1b1714", robe: "#5f7d36", trim: "#7c6a52" },
  herald: { skin: "#d39a6f", hair: "#3b2416", robe: "#b8321e", trim: "#f2e6c9" },
  scout: { skin: "#b9805a", hair: "#2a1c14", robe: "#c79a4f", trim: "#7a5a32", wrap: true },
  runner: { skin: "#e2b48c", hair: "#22202a", robe: "#5d3fa3", trim: "#d6c9ff" },
};

const POSE_ANIM: Partial<Record<Pose, string>> = {
  walk: "anim-bob", work: "anim-sway", practice: "anim-sway", meditate: "anim-float",
  guard: "anim-breathe", talk: "anim-nod", celebrate: "anim-jump", sleep: "anim-breathe-slow", read: "anim-breathe",
};
// Real art animates itself (sheet frames). These pivot-free moves are the only extras it gets:
// rotate and scale animations pivot on the whole sheet's box and swing the figure around.
const SPRITE_ANIM: Partial<Record<Pose, string>> = { meditate: "anim-float", celebrate: "anim-jump" };
const FX_POSES = new Set<Pose>(["work", "practice"]);
const ICON: Partial<Record<Pose, string>> = { read: "📖", guard: "🛡", meditate: "☯", talk: "💬", sleep: "z", celebrate: "✓" };

// A small dot above the head for states worth noticing; the task itself lives in the side panel.
const PIP: Partial<Record<TownState, string>> = { working: "#3987e5", failed: "#d03b3b", review: "#eda100" };

/** One loop of a frame strip, by pose: a slow idle breath, a brisk walk, a full bend, slow sleep. */
// For ping-pong poses (idle breathing, sleep) this is one pass; a full breath takes twice as long.
const STRIP_MS: Partial<Record<Pose, number>> = { stand: 1100, walk: 640, practice: 1300, work: 1300, sleep: 1800, meditate: 2400 };
const PINGPONG = new Set<Pose>(["stand", "sleep", "read", "guard", "talk", "meditate", "celebrate", "slump"]);

/** Bender size on the map: 64 px at hex size 56, scaled with the hex. */
const SPRITE = Math.round((64 * HEX) / 56);
const U = HEX / 56;

/**
 * A bender on the map: real sprite if one exists in public/assets, otherwise a placeholder person.
 * Plain HTML on its own GPU layer: walking is a composited transform and sprite frames step by
 * moving an image inside a clipped box, so neither redraws the map. (0, 0) is the feet.
 */
export const BenderActor = memo(function BenderActor({ agent, actor, ox, oy, element, color, state, selected, z, onClick, title }: {
  agent: string; actor: Actor; ox: number; oy: number; element: string; color: string; state: TownState; selected: boolean;
  z: number; onClick: (e: React.MouseEvent) => void; title: string;
}) {
  const sheet = benderSprite(agent, actor.pose, actor.dir, actor.facing);
  // real art draws its own element; the code effects only dress up the placeholder
  const showFx = !sheet && (FX_POSES.has(actor.pose) || (actor.pose === "meditate" && element === "air"));
  const mirror = sheet ? !sheet.directional && actor.facing < 0 : actor.facing < 0;
  const rx = (actor.pose === "sleep" ? 20 : 11) * U, ry = 3.5 * U;

  return (
    <div className="absolute left-0 top-0 cursor-pointer" onClick={onClick} title={title}
      style={{
        transform: `translate3d(${actor.x - ox}px, ${actor.y - oy}px, 0)`,
        transition: `transform ${actor.moveMs}ms linear`, willChange: "transform", zIndex: z,
        opacity: state === "asleep" ? 0.55 : 1,
      }}>
      {/* the one shadow every bender gets (the art has none); wider under the bedroll */}
      <div className="pointer-events-none absolute rounded-[50%] bg-black/30"
        style={{ left: -rx, top: 1 - ry, width: rx * 2, height: ry * 2 }} />
      {selected && (
        <div className="sel-pulse pointer-events-none absolute rounded-[50%] border-2 border-white"
          style={{ left: -16 * U, top: 1 - 6 * U, width: 32 * U, height: 12 * U }} />
      )}
      <div className={`absolute ${(sheet ? (sheet.native ? {} : SPRITE_ANIM) : POSE_ANIM)[actor.pose] ?? ""}`}
        style={{ left: -SPRITE / 2, top: -SPRITE + 4, width: SPRITE, height: SPRITE, transformOrigin: "bottom" }}>
        <div className="h-full w-full" style={mirror ? { transform: "scaleX(-1)" } : undefined}>
          {sheet ? <SpriteImage sprite={sheet} ms={STRIP_MS[actor.pose] ?? 1100} pingpong={sheet.pingpong ?? PINGPONG.has(actor.pose)} /> : (
            <svg width={SPRITE} height={SPRITE} overflow="visible" aria-hidden>
              <g transform={`translate(${SPRITE / 2} ${SPRITE - 4}) scale(${U})`}>
                <Person look={LOOK[agent]} pose={actor.pose} />
                {showFx && <ElementFx element={element} color={color} strong={actor.pose === "work"} />}
              </g>
            </svg>
          )}
        </div>
      </div>
      {((!sheet && ICON[actor.pose]) || PIP[state]) && (
        <svg className="pointer-events-none absolute overflow-visible" style={{ left: 0, top: 0 }} width={1} height={1} aria-hidden>
          {/* activity icon for the placeholder (real art shows it in the pose) */}
          {!sheet && ICON[actor.pose] && (
            <text x={10} y={-46 * U} fontSize={11} fill="#fff" stroke="#000" strokeWidth={2.5} paintOrder="stroke">{ICON[actor.pose]}</text>
          )}
          {PIP[state] && (
            <circle cy={-SPRITE * 0.74} r={3.5} fill={PIP[state]} stroke="#fff" strokeWidth={1.2}
              className={state === "working" ? "sel-pulse" : undefined} />
          )}
        </svg>
      )}
    </div>
  );
});

/** One cell (or a run of `frames` cells) of a sprite sheet. The image slides inside a clipped
 *  box with a stepped, composited transform: no repaint per frame. */
function SpriteImage({ sprite, ms, pingpong }: { sprite: Sprite; ms: number; pingpong: boolean }) {
  const w = SPRITE, h = SPRITE;
  const { src, cols, rows, col, row, frames } = sprite;
  // a loop steps through all frames and wraps; ping-pong lands on the first and last frame and turns around
  const shift = -w * (pingpong ? frames - 1 : frames);
  const x0 = -col * w, y0 = -row * h;
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" draggable={false} decoding="sync"
        className={frames > 1 ? (pingpong ? "sheet-pingpong" : "sheet") : undefined}
        style={{
          position: "absolute", left: 0, top: 0, width: w * cols, height: h * rows, maxWidth: "none",
          transform: `translate(${x0}px, ${y0}px)`,
          ...(frames > 1 ? { ["--x0" as string]: `${x0}px`, ["--y0" as string]: `${y0}px`, ["--shift" as string]: `${shift}px`,
            ["--n" as string]: frames, animationDuration: `${ms}ms` } : {}),
        }} />
    </div>
  );
}

function Person({ look, pose }: { look: (typeof LOOK)[string]; pose: Pose }) {
  if (pose === "sleep") {
    return (
      <g>
        <rect x={-16} y={-8} width={30} height={8} rx={3} fill="#7a5a3a" />
        <rect x={-12} y={-12} width={22} height={7} rx={3} fill={look.robe} stroke="#00000055" />
        <circle cx={-14} cy={-11} r={5} fill={look.skin} stroke="#00000055" />
        <text x={-4} y={-20} fontSize={10} fill="#fff" stroke="#000" strokeWidth={2} paintOrder="stroke" className="anim-zz">z</text>
      </g>
    );
  }
  const sit = pose === "meditate";
  const slump = pose === "slump";
  const lift = sit ? 10 : 0;
  const tilt = slump ? 12 : 0;
  // arms: [shoulder to hand] for left and right, by pose
  const arms: Record<string, [number, number, number, number]> = {
    stand: [-6, -12, 6, -12], walk: [-8, -14, 7, -12], work: [-12, -34, 13, -30], practice: [-5, -14, 14, -28],
    read: [-3, -22, 5, -22], meditate: [-9, -14, 9, -14], guard: [-6, -12, 10, -26], talk: [-6, -12, 13, -26],
    celebrate: [-12, -40, 12, -40], slump: [-4, -8, 6, -8],
  };
  const [lx, ly, rx, ry] = arms[pose] ?? arms.stand;
  return (
    <g transform={`translate(0 ${lift}) rotate(${tilt})`}>
      {/* legs */}
      {sit ? (
        <ellipse cx={0} cy={-6} rx={11} ry={4} fill={look.trim} stroke="#00000055" />
      ) : (
        <g className={pose === "walk" ? "anim-legs" : ""}>
          <rect x={-5} y={-12} width={4} height={12} rx={1.5} fill="#3a2e24" />
          <rect x={1} y={-12} width={4} height={12} rx={1.5} fill="#3a2e24" />
        </g>
      )}
      {/* robe */}
      <path d="M-9,-10 L-7,-30 Q0,-34 7,-30 L9,-10 Q0,-7 -9,-10Z" fill={look.robe} stroke="#00000066" strokeWidth={0.8} />
      <path d="M-7,-20 L7,-20" stroke={look.trim} strokeWidth={2.2} />
      {/* arms */}
      <path d={`M-6,-28 L${lx},${ly}`} stroke={look.robe} strokeWidth={3.6} strokeLinecap="round" />
      <path d={`M6,-28 L${rx},${ry}`} stroke={look.robe} strokeWidth={3.6} strokeLinecap="round" />
      <circle cx={lx} cy={ly} r={1.9} fill={look.skin} />
      <circle cx={rx} cy={ry} r={1.9} fill={look.skin} />
      {/* props */}
      {pose === "read" && <rect x={-4} y={-26} width={10} height={7} rx={1} fill="#7c3b22" stroke="#2b140b" strokeWidth={0.6} />}
      {pose === "guard" && <path d="M12,-4 L12,-46 M12,-46 L10,-41 M12,-46 L14,-41" stroke="#5a4632" strokeWidth={1.6} />}
      {/* head */}
      <g transform={slump ? "translate(2 3)" : undefined}>
        <circle cx={0} cy={-36} r={6} fill={look.skin} stroke="#00000055" strokeWidth={0.8} />
        {look.wrap ? (
          <path d="M-6.5,-37 Q0,-46 6.5,-37 L6,-33 Q0,-35 -6,-33Z" fill={look.trim} />
        ) : (
          <path d={look.long ? "M-6.5,-36 Q0,-46 6.5,-36 L7,-26 L4,-30 L4,-37 Q0,-40 -4,-37 Z" : "M-6.2,-37 Q0,-45 6.2,-37 Q3,-39.5 0,-39 Q-3,-39.5 -6.2,-37Z"} fill={look.hair} />
        )}
        {look.beard && <path d="M-4,-33 Q0,-27 4,-33 Q0,-31 -4,-33Z" fill={look.hair} />}
      </g>
    </g>
  );
}
