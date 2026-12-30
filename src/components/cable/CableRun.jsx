"use client";
// The hero's cable goes on down the page. Every section it goes through has a <CableLayer/>.
// routes.js says where it runs; this part lets it grow along that way as you scroll. In the footer
// its plug goes into a socket: then signal.js sends a ripple of code over the footer, and it lights up.
import { useEffect } from "react";
import { gsap } from "gsap";
import { curve, drawTile } from "./drawCable";
import { firstPart, GRIP, isWide, secondPart, thirdPart } from "./routes";
import { signal } from "./signal";
import "./cable.css";

const RADIUS = 1.6; // in the hero's units, like the rendered cable
const TILE = 200; // px. The cable is painted on small canvases, and only the ones that change
const OVER = 4; // px that a tile lies over the next one. Sizes in fours fit the pixels of a 125% screen too

export function CableLayer() {
  return <div className="kks-cable" aria-hidden="true" />;
}

const clampTo = (v, a, b) => Math.min(Math.max(v, a), b);

/** Small canvases along the line, each just as big as the cable needs there. */
function cutTiles({ layers, socket }, line, r) {
  const ratio = Math.min(devicePixelRatio, isWide() ? 1.25 : 2);
  const room = r * 5;
  const tiles = [];
  for (const l of layers) {
    // The way the tiles follow each other: down the page (1), or sideways (0)
    const k = l.across ? 0 : 1;
    const low = l.top + l.box.offsetTop; // the footer's layer begins above the footer
    const high = low + l.box.offsetHeight;
    const size = k ? high - low : l.box.offsetWidth;
    const inside = (p, from, to, way) => p[way] > from - room && p[way] < to + room;
    const first = line.findIndex((p) => inside(p, low, high, 1));
    const last = line.findLastIndex((p) => inside(p, low, high, 1));
    if (first < 0) continue;
    for (let at = 0; at < size; at += TILE) {
      const begin = at + (k ? low : 0);
      let [from, to] = [first, last];
      while (from <= last && !inside(line[from], begin, begin + TILE, k)) from++;
      while (to > from && !inside(line[to], begin, begin + TILE, k)) to--;
      if (from > last) continue;
      const seen = line.slice(from, to + 1).map((p) => p[1 - k]);
      const [min, max] = k ? [l.left, l.left + innerWidth] : [low, high];
      const side = Math.floor(clampTo(Math.min(...seen) - room, min, max) / 4) * 4;
      const thick = Math.ceil((clampTo(Math.max(...seen) + room, min, max) - side) / 4) * 4;
      if (thick <= 0) continue;
      const long = Math.min(TILE + OVER, size - at);
      const [x, y, w, h] = k ? [side, begin, thick, long] : [begin, side, long, thick];
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      canvas.style.cssText = `left:${x - l.left}px;top:${y - low}px;width:${w}px;height:${h}px`;
      canvas.hidden = true;
      l.box.append(canvas);
      const over = Math.max(0, long - TILE);
      tiles.push({ canvas, x, y, w, h, ratio, from, to, socket, overlap: k ? [0, over] : [over, 0], dark: l.dark, was: "" });
    }
  }
  return tiles;
}

/** One part of the cable: call `tick` on every frame, and `remove` at the end. */
function createPart(plan, r) {
  const { points, lights, scrolled, reach } = plan;
  const line = curve(points, r * (plan.socket ? 4 : 8));
  const tiles = cutTiles(plan, line, r);
  const end = line.length - 1;
  // How far the page has to be for the plug to get to each point
  let most = -Infinity;
  const when = line.map((p, i) => (most = Math.max(most, reach(p, i / end))));
  let seen = false;
  return {
    line, end,
    remove: () => tiles.forEach((t) => t.canvas.remove()),
    tick(tip, still) {
      const s = scrolled();
      const near = s > -innerHeight * 1.2 && s < most + innerHeight * 2;
      if (!near && !seen) return tip;
      seen = near;
      // The plug follows the scroll, and glides instead of jumping where the cable runs across.
      let want = when.findIndex((at) => at > s);
      if (want < 0) want = end;
      tip += still || !near ? want - tip : (want - tip) * 0.14;
      if (Math.abs(want - tip) < 0.4) tip = want;
      const now = Math.round(tip);
      for (const t of tiles) {
        // `from` and `to` already lie a plug's length outside the tile
        const empty = now < t.from || now < 1;
        const state = empty ? "" : now > t.to ? "full" : `${now}`;
        if (state === t.was) continue;
        t.was = state;
        t.canvas.hidden = empty;
        if (!empty) drawTile(t, line, now, r, lights);
      }
      return tip;
    },
  };
}

export default function CableRun() {
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const footer = document.querySelector(".kks-footer");
    let parts = [];
    let tips = [0, 0, 0];
    let wide = isWide();
    let width = innerWidth;
    let radius = 0;
    let meet;
    let stop = () => {};
    footer.dataset.power = "off";

    const plan = () => {
      parts.forEach((p) => p.remove());
      if (wide !== isWide()) tips = [0, 0, 0];
      wide = isWide();
      width = innerWidth;
      const stage = document.querySelector(".kks-hero-stage");
      radius = wide ? (RADIUS * stage.getBoundingClientRect().width) / 100 : Math.min(innerWidth * 0.0135, 7);
      const plans = [firstPart, secondPart, thirdPart].map((part) => part(radius));
      meet = plans[2].meet;
      footer.style.setProperty("--joint-x", `${meet.x}px`);
      footer.style.setProperty("--joint-y", `${meet.y}px`);
      parts = plans.map((p) => createPart(p, radius));
      tips = tips.map((t, i) => Math.min(t, parts[i].end));
    };

    // Plug and socket are together: the current is on.
    const power = (on) => {
      if ((footer.dataset.power === "on") === on) return;
      footer.dataset.power = on ? "on" : "off";
      stop();
      if (!on || still) return;
      // Both cables, seen from the place where they meet
      const from = ({ line }, way) => {
        const [endX, endY] = line.at(-1);
        return line.slice(-160).reverse().map(([x, y]) => [x - endX, y - endY + way * GRIP * radius]);
      };
      const words = footer.querySelector(".kks-ft-headline");
      const [f, h] = [footer.getBoundingClientRect(), words.getBoundingClientRect()];
      words.style.setProperty("--x", `${meet.x - h.left}px`);
      words.style.setProperty("--y", `${meet.y - (h.top - f.top)}px`);
      stop = signal({
        r: radius,
        runs: [from(parts[1], -1), from(parts[2], 1)],
        where: () => { const { top } = footer.getBoundingClientRect(); return [meet.x, top + meet.y, top]; },
        // The words light up where the ripple has been
        onWave: (far) => (far === null ? words.style.removeProperty("--lit") : words.style.setProperty("--lit", `${far}px`)),
      });
    };
    const tick = () => {
      parts.forEach((p, i) => { tips[i] = p.tick(tips[i], still); });
      if (parts.length) power(tips[1] >= parts[1].end - 0.5 && tips[2] >= parts[2].end - 0.5);
    };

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
      stop();
      delete footer.dataset.power;
    };
  }, []);
  return null;
}
