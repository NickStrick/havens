"use client";
import { useEffect, useRef, useState, type RefObject } from "react";

// Zoom and pan for the Ellora map. The whole map lives in one "world" element sized in map
// units; the camera is a CSS transform on it, so the GPU moves and scales the finished picture
// instead of the browser redrawing the map. While the camera moves, the world is promoted to its
// own layer (fast, briefly soft); when it settles, it is redrawn sharp at the new scale.
// Camera updates skip React entirely: they write the transform straight to the element.

/** A box in map units. The whole map is shown at zoom 1. */
export type Box = { x: number; y: number; w: number; h: number };
export const MIN_ZOOM = 1;
const CLOSEST = 300;      // at most zoom, the view is this many map units wide (a district fills it)
const DRAG_PX = 4;        // a press that moves less than this is still a click
const EASE_MS = 90;       // zoom easing time constant
const SETTLE_MS = 160;    // quiet time before the map is redrawn sharp

type Cam = { z: number; cx: number; cy: number }; // zoom and the map point at the center of the view
/** Most zoom for a map: close enough that the view is CLOSEST map units across. */
export const maxZoom = (base: Box) => Math.max(2, base.w / CLOSEST);
const reduceMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Keep the zoom in range and the view inside the map. */
function clamp({ z, cx, cy }: Cam, base: Box): Cam {
  const zz = Math.min(maxZoom(base), Math.max(MIN_ZOOM, z));
  const w = base.w / zz, h = base.h / zz;
  const lim = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
  return { z: zz, cx: lim(cx, base.x + w / 2, base.x + base.w - w / 2), cy: lim(cy, base.y + h / 2, base.y + base.h - h / 2) };
}

/** The camera itself: a plain object that owns the two elements and writes their style. */
class Camera {
  private cam: Cam;             // what is on screen
  private target: Cam;          // where the camera is easing to
  private home: Cam;            // the opening view: the town
  private size = { w: 0, h: 0 };
  private raf: number | null = null;
  private settle: ReturnType<typeof setTimeout> | null = null;
  private drag: { x: number; y: number; cam: Cam; moved: boolean; id: number } | null = null;
  private swallowClick = false;
  private ro: ResizeObserver;

  constructor(private box: HTMLDivElement, private world: HTMLDivElement, private base: Box, private focus: Box,
    private onSettle: (z: number) => void) {
    this.home = this.cam = this.target = { z: 1, cx: focus.x + focus.w / 2, cy: focus.y + focus.h / 2 };
    let first = true;
    this.ro = new ResizeObserver(([e]) => {
      this.size = { w: e.contentRect.width, h: e.contentRect.height };
      if (first && this.size.w && this.size.h) { // open on the town, framed with a little room around it
        first = false;
        const fit = Math.min(this.size.w / this.focus.w, this.size.h / this.focus.h) / this.fitScale();
        this.home = clamp({ ...this.home, z: fit }, this.base);
        this.target = this.home;
        this.onSettle(this.home.z);
      }
      this.cam = this.target = clamp(this.target, this.base);
      this.apply();
    });
    this.ro.observe(box);
    box.addEventListener("wheel", this.onWheel, { passive: false }); // non-passive: the page must not scroll
  }

  destroy() {
    this.ro.disconnect();
    this.box.removeEventListener("wheel", this.onWheel);
    if (this.raf !== null) cancelAnimationFrame(this.raf);
    if (this.settle) clearTimeout(this.settle);
  }

  /** Screen px per map unit at zoom 1 (the whole map fits). */
  private fitScale() {
    const { w, h } = this.size;
    return w && h ? Math.min(w / this.base.w, h / this.base.h) : 1;
  }

  /** Screen scale (px per map unit) and offset for a camera. */
  private frame(c: Cam) {
    const { w, h } = this.size;
    const s = this.fitScale() * c.z;
    return { s, tx: w / 2 - (c.cx - this.base.x) * s, ty: h / 2 - (c.cy - this.base.y) * s };
  }

  private apply() {
    const { s, tx, ty } = this.frame(this.cam);
    this.world.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
  }

  /** Promote the world to a GPU layer while moving; drop it when quiet so it redraws sharp. */
  private moving() {
    if (this.world.style.willChange !== "transform") this.world.style.willChange = "transform";
    if (this.settle) clearTimeout(this.settle);
    this.settle = setTimeout(() => { this.world.style.willChange = "auto"; this.onSettle(this.cam.z); }, SETTLE_MS);
  }

  /** Ease the camera toward the target, one animation frame at a time. */
  private run() {
    if (this.raf !== null) return;
    let last = performance.now();
    const tick = (now: number) => {
      const k = 1 - Math.exp(-(now - last) / EASE_MS);
      last = now;
      const c = this.cam, t = this.target;
      const z = Math.exp(Math.log(c.z) + (Math.log(t.z) - Math.log(c.z)) * k); // even steps in zoom
      this.cam = { z, cx: c.cx + (t.cx - c.cx) * k, cy: c.cy + (t.cy - c.cy) * k };
      const done = Math.abs(t.z - z) < 0.001 && Math.abs(t.cx - this.cam.cx) < 0.05 && Math.abs(t.cy - this.cam.cy) < 0.05;
      if (done) this.cam = t;
      this.apply();
      this.moving();
      this.raf = done ? null : requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  private goTo(next: Cam, smooth = true) {
    this.target = clamp(next, this.base);
    if (!smooth || reduceMotion()) {
      if (this.raf !== null) { cancelAnimationFrame(this.raf); this.raf = null; }
      this.cam = this.target;
      this.apply();
      this.moving();
    } else this.run();
  }

  /** Map point under a screen point, for the camera on screen now. */
  private toMap(clientX: number, clientY: number) {
    const r = this.box.getBoundingClientRect();
    const { s, tx, ty } = this.frame(this.cam);
    return { x: this.base.x + (clientX - r.left - tx) / s, y: this.base.y + (clientY - r.top - ty) / s };
  }

  /** Zoom by `f` toward a screen point (the view center if omitted). */
  zoomBy(f: number, clientX?: number, clientY?: number) {
    const t = this.target;
    const z = Math.min(maxZoom(this.base), Math.max(MIN_ZOOM, t.z * f));
    if (clientX === undefined || clientY === undefined) return this.goTo({ ...t, z });
    const at = this.toMap(clientX, clientY), k = t.z / z;
    this.goTo({ z, cx: at.x - (at.x - t.cx) * k, cy: at.y - (at.y - t.cy) * k });
  }

  panBy(dx: number, dy: number) { this.goTo({ ...this.target, cx: this.target.cx + dx, cy: this.target.cy + dy }); }
  /** Back to the town. */
  reset() { this.goTo(this.home); }
  /** The whole map. */
  overview() { this.goTo({ z: 1, cx: this.base.x + this.base.w / 2, cy: this.base.y + this.base.h / 2 }); }

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    // trackpads send many small deltas, mouse wheels a few large ones; both feel even
    this.zoomBy(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0022), e.clientX, e.clientY);
  };

  down(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    this.drag = { x: e.clientX, y: e.clientY, cam: this.target, moved: false, id: e.pointerId };
  }
  move(e: React.PointerEvent<HTMLDivElement>) {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < DRAG_PX) return;
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId); // only once it's a drag, so clicks still land
    }
    const s = this.frame(this.cam).s;
    this.goTo({ ...d.cam, cx: d.cam.cx - dx / s, cy: d.cam.cy - dy / s }, false); // follow the pointer exactly
  }
  up(e: React.PointerEvent<HTMLDivElement>) {
    if (this.drag?.moved) this.swallowClick = true;
    this.drag = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  }
  cancel() { this.drag = null; }
  /** The click that ends a drag must not select or deselect anything. */
  clickCapture(e: React.MouseEvent) {
    if (this.swallowClick) { this.swallowClick = false; e.stopPropagation(); e.preventDefault(); }
  }
  key(e: React.KeyboardEvent) {
    const step = 60 / this.target.z;
    const keys: Record<string, () => void> = {
      "+": () => this.zoomBy(1.25), "=": () => this.zoomBy(1.25), "-": () => this.zoomBy(0.8), "0": () => this.reset(), "9": () => this.overview(),
      ArrowLeft: () => this.panBy(-step, 0), ArrowRight: () => this.panBy(step, 0),
      ArrowUp: () => this.panBy(0, -step), ArrowDown: () => this.panBy(0, step),
    };
    if (keys[e.key]) { e.preventDefault(); keys[e.key](); }
  }
}

/** Camera for the map: spread `bind` and `onKeyDown` onto the container. `base` is the whole map,
 *  `focus` the opening view. Pass stable objects: a new map builds a new camera. */
export function useCamera(container: RefObject<HTMLDivElement | null>, world: RefObject<HTMLDivElement | null>, base: Box, focus: Box) {
  const [zoom, setZoom] = useState(1); // for the controls; updated when the camera settles
  const cam = useRef<Camera | null>(null);
  useEffect(() => {
    if (!container.current || !world.current) return;
    const c = new Camera(container.current, world.current, base, focus, setZoom);
    cam.current = c;
    return () => { c.destroy(); cam.current = null; };
  }, [container, world, base, focus]);

  const bind = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => cam.current?.down(e),
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => cam.current?.move(e),
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => cam.current?.up(e),
    onPointerCancel: () => cam.current?.cancel(),
    onClickCapture: (e: React.MouseEvent) => cam.current?.clickCapture(e),
  };
  return {
    zoom, bind,
    onKeyDown: (e: React.KeyboardEvent) => cam.current?.key(e),
    zoomBy: (f: number) => cam.current?.zoomBy(f),
    reset: () => cam.current?.reset(),
    overview: () => cam.current?.overview(),
  };
}
