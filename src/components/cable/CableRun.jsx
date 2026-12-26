"use client";
// The hero's cable goes on down the page: through About and Capabilities, into the panel that opens.
// Each of those sections has a <CableLayer/>. This part plans one route over all of them and lets
// the cable grow along it as you scroll.
import { useEffect } from "react";
import { gsap } from "gsap";
import HERO from "../hero/cable.json";
import { drawCable, smooth } from "./drawCable";
import "./cable.css";

const WIDE = "(min-width: 901px) and (min-aspect-ratio: 1/1)"; // phones have no empty lane for it
const AHEAD = 0.76; // the plug stays about this far down the screen
const RADIUS = 1.6; // in the hero's units, like the rendered cable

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
  return <canvas className="kks-cable" aria-hidden="true" />;
}

export default function CableRun() {
  useEffect(() => {
    const find = (q) => document.querySelector(q);
    const layers = [...document.querySelectorAll(".kks-cable")].map((canvas) => ({ canvas, section: canvas.parentElement }));
    const about = find("#about");
    const stage = find(".kks-hero-stage");
    if (layers.length < 3 || !stage) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = matchMedia(WIDE);

    let route = null; // points below the first one, which moves
    let unit = 1;
    let stageAt = [0, 0];
    let tip = 0;
    let drawn = "";

    // All places are measured from the top of About, and from the left of the window.
    const plan = () => {
      route = null;
      drawn = "";
      if (!wide.matches) return;
      const base = about.getBoundingClientRect().top;
      const box = (q) => {
        const el = find(q);
        const r = el.getBoundingClientRect();
        // As wide as the words, not as their column
        const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        let [left, right] = [Infinity, 0];
        while (text.nextNode()) {
          range.selectNodeContents(text.currentNode);
          const words = range.getBoundingClientRect();
          if (words.width) [left, right] = [Math.min(left, words.left), Math.max(right, words.right)];
        }
        return { left, right, top: r.top - base, bottom: r.bottom - base };
      };
      const s = stage.getBoundingClientRect();
      const hero = find(".kks-hero").getBoundingClientRect();
      unit = s.width / 100;
      stageAt = [s.left, s.top - hero.top];
      let top = 0;
      const ratio = Math.min(devicePixelRatio, 1.5);
      for (const l of layers) {
        l.top = l === layers[0] ? 0 : top;
        top = l.top + l.section.offsetHeight;
        l.canvas.width = Math.round(l.canvas.clientWidth * ratio);
        l.canvas.height = Math.round(l.canvas.clientHeight * ratio);
      }
      const r = RADIUS * unit;
      const w = innerWidth;
      const [eyebrow, head, title, intro, list] = [".kks-about-eyebrow", ".kks-about-headline", ".kks-cap-title", ".kks-cap-intro", ".kks-cap-list"].map(box);
      const [a, b] = [layers[1].top, layers[2].top]; // tops of Capabilities and of the panel's section
      const lane = head.left * 0.52; // the empty margin left of the words
      const middle = (title.right + intro.left) / 2;
      const right = Math.min(w - r * 2.4, Math.max(list.left + w * 0.86, w * 0.88));
      const gap = (intro.bottom + list.top) / 2;
      const over = Math.max(r * 1.3, eyebrow.top - r * 2.4);
      const door = b + innerHeight * 0.35; // the top edge of the closed panel
      route = [
        [head.left + r, over * 0.8],
        [lane + r * 1.3, over + r * 0.9],
        [lane, head.top + r],
        [lane * 1.02, (head.bottom + a) / 2],
        [lane * 1.3, a - r * 1.5],
        [title.left + (title.right - title.left) * 0.42, a + (title.top - a) * 0.3],
        [middle - r * 2.6, a + (title.top - a) * 0.52],
        [middle, title.top + r],
        [middle, title.bottom - r * 3.5],
        [middle + r * 3.2, gap - r * 0.6],
        [right - r * 8, gap + r * 0.2],
        [right, list.top + r * 5],
        [right + r * 0.4, (list.top + list.bottom) / 2],
        [right - r * 2.2, list.bottom - r * 3],
        [w * 0.74, b - r * 2.8],
        [w * 0.62, b + r * 1.6],
        [w * 0.6, door - r * 7],
        [w * 0.6, door - r * 3.6],
      ];
    };

    const tick = () => {
      if (!route) return;
      const top = about.getBoundingClientRect().top;
      if (top > innerHeight || top < -(layers[2].top + innerHeight * 1.2)) return;
      // About slides over the hero, so the place where the two parts meet moves along the hero's cable.
      const cut = (top - stageAt[1]) / unit;
      const x = stageAt[0] + heroAt(cut) * unit;
      const under = stageAt[0] + heroAt(cut + 6) * unit;
      const next = route[0];
      const line = smooth([[under, -6 * unit], [x, 0], [x + (next[0] - x) * 0.3, next[1] * 0.52], ...route]);

      // The plug follows the scroll, and glides instead of jumping where the cable runs across.
      const goal = innerHeight * AHEAD - top;
      let want = line.findIndex((p) => p[1] > goal);
      if (want < 0) want = line.length;
      tip += still ? want - tip : (want - tip) * 0.14;
      if (Math.abs(want - tip) < 0.4) tip = want;
      const n = Math.max(0, Math.round(tip));

      const now = `${n} ${Math.round(x * 2)}`;
      if (now === drawn) return;
      drawn = now;
      const points = line.slice(0, n);
      for (const l of layers) drawCable(l.canvas, points, { top: l.top, r: RADIUS * unit, end: true });
    };

    let timer;
    const again = () => { clearTimeout(timer); timer = setTimeout(plan, 150); };
    const size = new ResizeObserver(again);
    layers.forEach((l) => size.observe(l.section));
    window.addEventListener("resize", again);
    window.addEventListener("kks:loaded", again);
    document.fonts.ready.then(again);
    gsap.ticker.add(tick);
    return () => {
      clearTimeout(timer);
      size.disconnect();
      window.removeEventListener("resize", again);
      window.removeEventListener("kks:loaded", again);
      gsap.ticker.remove(tick);
    };
  }, []);
  return null;
}
