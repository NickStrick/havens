"use client";
import { useEffect, useRef, useState, type RefObject } from "react";

// Zoom and pan for the Ellora map. The whole map lives in one "world" element sized in map
// units; the camera is a CSS transform on it, so the GPU moves and scales the finished picture
// instead of the browser redrawing the map. While the camera moves, the world is promoted to its
// own layer (fast, briefly soft); when it settles, it is redrawn sharp at the new scale.
// Camera updates skip React entirely: they write the transform straight to the element.

/** The whole map at 1x, in map units. */
export const BASE = { x: -560, y: -330, w: 1120, h: 660 };
export const MIN_ZOOM = 1, MAX_ZOOM = 3.5;
const DRAG_PX = 4;        // a press that moves less than this is still a click
const EASE_MS = 90;       // zoom easing time constant
const SETTLE_MS = 160;    // quiet time before the map is redrawn sharp

type Cam = { z: number; cx: number; cy: number }; // zoom and the map point at the center of the view
const HOME: Cam = { z: 1, cx: BASE.x + BASE.w / 2, cy: BASE.y + BASE.h / 2 };
const reduceMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Keep the zoom in range and the view inside the map. */
function clamp({ z, cx, cy }: Cam): Cam {
  const zz = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));
  const w = BASE.w / zz, h = BASE.h / zz;
  const lim = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  return { z: zz, cx: lim(cx, BASE.x + w / 2, BASE.x + BASE.w - w / 2), cy: lim(cy, BASE.y + h / 2, BASE.y + BASE.h - h / 2) };
}

/** The camera itself: a plain object that owns the two elements and writes their style. */
class Camera {
  private cam: Cam = HOME;      // what is on screen
  private target: Cam = HOME;   // where the camera is easing to
  private size = { w: 0, h: 0 };
  private raf: number | null = null;
  private settle: ReturnType<typeof setTimeout> | null = null;
  private drag: { x: number; y: number; cam: Cam; moved: boolean; id: number } | null = null;
  private swallowClick = false;
  private ro: ResizeObserver;

  constructor(private box: HTMLDivElement, private world: HTMLDivElement, private onSettle: (z: number) => void) {
    this.ro = new ResizeObserver(([e]) => {
      this.size = { w: e.contentRect.width, h: e.contentRect.height };
      this.cam = this.target = clamp(this.target);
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

  /** Screen scale (px per map unit) and offset for a camera. */
  private frame(c: Cam) {
    const { w, h } = this.size;
    const s = (w && h ? Math.min(w / BASE.w, h / BASE.h) : 1) * c.z;
    return { s, tx: w / 2 - (c.cx - BASE.x) * s, ty: h / 2 - (c.cy - BASE.y) * s };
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
    this.target = clamp(next);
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
    return { x: BASE.x + (clientX - r.left - tx) / s, y: BASE.y + (clientY - r.top - ty) / s };
  }

  /** Zoom by `f` toward a screen point (the view center if omitted). */
  zoomBy(f: number, clientX?: number, clientY?: number) {
    const t = this.target;
    const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, t.z * f));
    if (clientX === undefined || clientY === undefined) return this.goTo({ ...t, z });
    const at = this.toMap(clientX, clientY), k = t.z / z;
    this.goTo({ z, cx: at.x - (at.x - t.cx) * k, cy: at.y - (at.y - t.cy) * k });
  }

  panBy(dx: number, dy: number) { this.goTo({ ...this.target, cx: this.target.cx + dx, cy: this.target.cy + dy }); }
  reset() { this.goTo(HOME); }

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
      "+": () => this.zoomBy(1.25), "=": () => this.zoomBy(1.25), "-": () => this.zoomBy(0.8), "0": () => this.reset(),
      ArrowLeft: () => this.panBy(-step, 0), ArrowRight: () => this.panBy(step, 0),
      ArrowUp: () => this.panBy(0, -step), ArrowDown: () => this.panBy(0, step),
    };
    if (keys[e.key]) { e.preventDefault(); keys[e.key](); }
  }
}

/** Camera for the map: spread `bind` and `onKeyDown` onto the container. */
export function useCamera(container: RefObject<HTMLDivElement | null>, world: RefObject<HTMLDivElement | null>) {
  const [zoom, setZoom] = useState(1); // for the controls; updated when the camera settles
  const cam = useRef<Camera | null>(null);
  useEffect(() => {
    if (!container.current || !world.current) return;
    const c = new Camera(container.current, world.current, setZoom);
    cam.current = c;
    return () => { c.destroy(); cam.current = null; };
  }, [container, world]);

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
  };
}
