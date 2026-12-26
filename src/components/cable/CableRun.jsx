"use client";
// The hero's cable goes on down the page. Every section it goes through has a <CableLayer/>.
// routes.js says where it runs; this part lets it grow along that way as you scroll.
import { useEffect } from "react";
import { gsap } from "gsap";
import HERO from "../hero/cable.json";
import { drawTile, smooth } from "./drawCable";
import { firstPart, isWide, secondPart } from "./routes";
import "./cable.css";

const RADIUS = 1.6; // in the hero's units, like the rendered cable
const TILE = 200; // px. The cable is painted on small canvases, and only the ones that change
const OVER = 4; // px that a tile lies over the next one. Sizes in fours fit the pixels of a 125% screen too
const HEAD = 24; // steps between two points of the moving first part, always as many

// The part of the hero's cable that comes in from below, from the bottom to its highest point.
const RISE = HERO.wide.points.slice(0, HERO.wide.points.findIndex(([, y], i, all) => i && all[i + 1][1] > y) + 1);

/** Where that part is at height `y`: the next section's edge hides the rest. */
function heroAt(y) {
  const i = RISE.findIndex((p) => p[1] <= y);
  if (i < 0) return RISE[RISE.length - 1][0];
  if (i === 0) return RISE[0][0];
  const [a, b] = [RISE[i - 1], RISE[i]];
  return a[0] + ((b[0] - a[0]) * (a[1] - y)) / (a[1] - b[1]);
}

export function CableLayer() {
  return <div className="kks-cable" aria-hidden="true" />;
}

/** On a wide screen the hero's cable goes on into About. About slides over the hero, so the place
    where the two meet moves. Returns that moving beginning, for the first points of the route. */
function heroJoin([a, b, c]) {
  const s = document.querySelector(".kks-hero-stage").getBoundingClientRect();
  const unit = s.width / 100;
  const top = s.top - document.querySelector(".kks-hero").getBoundingClientRect().top;
  const far = s.left + RISE[RISE.length - 1][0] * unit; // as far right as it gets
  const join = (scrolled) => {
    const cut = (-scrolled - top) / unit;
    const x = s.left + heroAt(cut) * unit;
    const under = s.left + heroAt(cut + 6) * unit; // a little higher on the hero's cable
    return smooth([[under, -6 * unit], [x, 0], [x + (a[0] - x) * 0.3, a[1] * 0.52], a, b, c], HEAD).slice(0, HEAD * 4);
  };
  return { join, far };
}

/** Small canvases along the line, each just as big as the cable needs there. */
function cutTiles(layers, line, r, start) {
  const ratio = Math.min(devicePixelRatio, isWide() ? 1.25 : 2);
  const room = r * 5;
  const tiles = [];
  for (const l of layers) {
    // The way the tiles follow each other: down the page (1), or sideways (0)
    const k = l.across ? 0 : 1;
    const [low, high] = [l.top, l.top + l.section.offsetHeight];
    const size = k ? high - low : l.box.offsetWidth;
    const inside = (p, from, to, way) => p[way] > from - room && p[way] < to + room;
    const first = line.findIndex((p) => inside(p, low, high, 1));
    const last = line.findLastIndex((p) => inside(p, low, high, 1));
    for (let at = 0; at < size; at += TILE) {
      const begin = at + (k ? low : 0);
      let [from, to] = [first, last];
      while (from <= last && !inside(line[from], begin, begin + TILE, k)) from++;
      while (to > from && !inside(line[to], begin, begin + TILE, k)) to--;
      if (from > last) continue;
      const seen = line.slice(from, to + 1).map((p) => p[1 - k]);
      const moves = start && from < HEAD * 4;
      if (moves) seen.push(start.far);
      const [min, max] = k ? [l.left, l.left + innerWidth] : [low, high];
      const side = Math.floor(clampTo(Math.min(...seen) - room, min, max) / 4) * 4;
      const thick = Math.ceil((clampTo(Math.max(...seen) + room, min, max) - side) / 4) * 4;
      if (thick <= 0) continue;
      const long = Math.min(TILE + OVER, size - at);
      const [x, y, w, h] = k ? [side, begin, thick, long] : [begin, side, long, thick];
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      canvas.style.cssText = `left:${x - l.left}px;top:${y - l.top}px;width:${w}px;height:${h}px`;
      canvas.hidden = true;
      l.box.append(canvas);
      const over = Math.max(0, long - TILE);
      const overlap = k ? [0, over] : [over, 0];
      tiles.push({ canvas, x, y, w, h, ratio, from, to, moves, overlap, dark: l.dark, was: "" });
    }
  }
  return tiles;
}
const clampTo = (v, a, b) => Math.min(Math.max(v, a), b);

/** One part of the cable: call `tick` on every frame, and `remove` at the end. */
function createPart(plan, r, fromHero) {
  const { layers, points, lights, scrolled, reach } = plan;
  const start = fromHero && heroJoin(points);
  let rest = smooth(points);
  if (start) rest = rest.slice(rest.findIndex(([, y]) => y >= points[1][1] - 0.01));
  const whole = (s) => (start ? [...start.join(s), ...rest] : rest);
  const tiles = cutTiles(layers, whole(0), r, start);
  // How far the page has to be for the plug to get to each point
  let most = -Infinity;
  const when = whole(0).map((p) => (most = Math.max(most, reach(p))));
  let seen = false;
  return {
    remove: () => tiles.forEach((t) => t.canvas.remove()),
    tick(tip, still) {
      const s = scrolled();
      const near = s > -innerHeight && s < most + innerHeight * 2;
      if (!near && !seen) return tip;
      seen = near;
      const line = whole(s);
      // The plug follows the scroll, and glides instead of jumping where the cable runs across.
      let want = when.findIndex((at) => at > s);
      if (want < 0) want = line.length - 1;
      tip += still || !near ? want - tip : (want - tip) * 0.14;
      if (Math.abs(want - tip) < 0.4) tip = want;
      const end = Math.round(tip);
      for (const t of tiles) {
        // `from` and `to` already lie a plug's length outside the tile
        const empty = end < t.from || end < 1;
        const now = `${empty ? "" : end > t.to ? "full" : end}${t.moves && !empty ? ` ${Math.round(line[HEAD][0])}` : ""}`;
        if (now === t.was) continue;
        t.was = now;
        t.canvas.hidden = empty;
        if (!empty) drawTile(t, line, end, r, lights);
      }
      return tip;
    },
  };
}

export default function CableRun() {
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let parts = [];
    let tips = [0, 0];
    let wide = isWide();
    let width = innerWidth;

    const plan = () => {
      parts.forEach((p) => p.remove());
      if (wide !== isWide()) tips = [0, 0];
      wide = isWide();
      width = innerWidth;
      const stage = document.querySelector(".kks-hero-stage");
      const r = wide ? (RADIUS * stage.getBoundingClientRect().width) / 100 : Math.min(innerWidth * 0.0135, 7);
      parts = [createPart(firstPart(r), r, wide), createPart(secondPart(r), r, false)];
    };
    const tick = () => parts.forEach((p, i) => { tips[i] = p.tick(tips[i], still); });

    let timer;
    const again = () => { clearTimeout(timer); timer = setTimeout(plan, 150); };
    // A phone's address bar changes the height all the time: that is no reason to plan again.
    const resized = () => { if (isWide() || wide || innerWidth !== width) again(); };
    const size = new ResizeObserver(again);
    document.querySelectorAll(".kks-cable").forEach((box) => size.observe(box));
    window.addEventListener("resize", resized);
    window.addEventListener("kks:loaded", again);
    document.fonts.ready.then(again);
    gsap.ticker.add(tick);
    return () => {
      clearTimeout(timer);
      size.disconnect();
      window.removeEventListener("resize", resized);
      window.removeEventListener("kks:loaded", again);
      gsap.ticker.remove(tick);
      parts.forEach((p) => p.remove());
    };
  }, []);
  return null;
}
