// Where the cable runs. It is in two parts: from the hero into the Code × Craft panel, and out of
// that panel down to the footer. There a third, short cable comes from the side with a socket, and
// the two join. Every part is a list of corners, for a wide screen and for a phone; drawCable.js
// makes round arcs of them. All places are measured from the top left of the part's first section.
import HERO from "../hero/cable.json";

const AHEAD = 0.76; // the plug stays about this far down the screen
const AHEAD_X = 0.62; // and this far across it, where the page moves sideways

export const isWide = () => matchMedia("(min-width: 901px) and (min-aspect-ratio: 1/1)").matches;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

/** The sections of one part, each with its <CableLayer/> and its place under the one before. */
function stack(names) {
  let top = 0;
  return names.map((name) => {
    const section = document.querySelector(name);
    const layer = { section, box: section.querySelector(".kks-cable"), top, left: 0, dark: section.dataset.header === "dark" };
    top += section.offsetHeight;
    return layer;
  });
}

/** How far the page has to be for the plug to get to height `y`. Where a part comes out of an edge
    it starts together with that edge, or there would be a cable with a piece missing. */
const reachY = (y) => y - innerHeight * (AHEAD + 0.28 * clamp(1 - y / (innerHeight * 0.4), 0, 1));

// The part of the hero's cable that comes in from below, from the bottom to its highest point.
const RISE = HERO.wide.points.slice(0, HERO.wide.points.findIndex(([, y], i, all) => i && all[i + 1][1] > y) + 1);

/** The hero's cable where the hero ends: a point a little above the edge, and the one on the edge. */
function heroEnd(about) {
  const s = document.querySelector(".kks-hero-stage").getBoundingClientRect();
  const unit = s.width / 100;
  const edge = about.section.getBoundingClientRect().top;
  const at = (y) => {
    const i = clamp(RISE.findIndex((p) => p[1] <= y), 1, RISE.length - 1);
    const [a, b] = [RISE[i - 1], RISE[i]];
    return s.left + (a[0] + ((b[0] - a[0]) * (a[1] - y)) / (a[1] - b[1])) * unit;
  };
  const cut = (edge - s.top) / unit;
  return [[at(cut - 5), -5 * unit], [at(cut), 0]];
}

/** Where an element is. `left` and `right` are as wide as its words, not as their column. */
function place(layer, name) {
  const el = layer.section.querySelector(name);
  const from = layer.box.getBoundingClientRect();
  const down = layer.top + layer.box.offsetTop - from.top;
  const r = el.getBoundingClientRect();
  const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let [left, right] = [Infinity, 0];
  while (text.nextNode()) {
    range.selectNodeContents(text.currentNode);
    const words = range.getBoundingClientRect();
    if (words.width) [left, right] = [Math.min(left, words.left), Math.max(right, words.right)];
  }
  return { left: left - from.left, right: right - from.left, top: r.top + down, bottom: r.bottom + down };
}

/** From the hero to the panel. `lights`: at which height the cable has how much of the panel's colours. */
export function firstPart(r) {
  const layers = stack(["#about", "#capabilities", ".kks-story-section"]);
  const [about, cap, story] = layers;
  const [w, a, b] = [innerWidth, cap.top, story.top];
  const [eyebrow, head] = [".kks-about-eyebrow", ".kks-about-headline"].map((q) => place(about, q));
  const [title, intro, list] = [".kks-cap-title", ".kks-cap-intro", ".kks-cap-list"].map((q) => place(cap, q));
  const wide = isWide();
  const door = b + innerHeight * (wide ? 0.35 : 0.3); // the top edge of the closed panel
  let points;
  if (wide) {
    const lane = head.left * 0.52; // the empty margin left of the words
    const middle = (title.right + intro.left) / 2;
    const right = clamp(list.right + r * 4, w * 0.9, w - r * 2.4);
    const [above, over, under] = [eyebrow.top * 0.56, a + (title.top - a) * 0.36, (intro.bottom + list.top) / 2];
    const low = Math.max(list.bottom + r * 2.4, (list.bottom + b) / 2);
    const hero = heroEnd(about);
    points = [
      ...hero,
      [hero[1][0], above],
      [lane, above],
      [lane, over],
      [middle, over],
      [middle, under],
      [right, under],
      [right, low],
      [w * 0.6, low],
      [w * 0.6, door - r * 3.6],
    ];
  } else {
    // The hero's cable came in from the right edge, so it comes back from there.
    const [left, right] = [r * 2.1, w - r * 2.1];
    const x = w * (w > 600 ? 0.64 : 0.83);
    points = [
      [w + r * 8, eyebrow.top * 0.45],
      [left, eyebrow.top * 0.45],
      [left, a + (title.top - a) * 0.3],
      [right, a + (title.top - a) * 0.3],
      [right, (list.bottom + b) / 2],
      [x, (list.bottom + b) / 2],
      [x, door - r * 3.6],
    ];
  }
  return {
    layers, points,
    lights: [[list.bottom - r * 6, 0], [door - r * 6, 1]],
    scrolled: () => -about.section.getBoundingClientRect().top,
    reach: ([, y]) => reachY(y),
  };
}

/** Where plug and socket meet in the footer, measured from the footer's top. `out` is the height at
    which the socket's own cable leaves the screen. */
function joint(footer, r) {
  const top = footer.section.getBoundingClientRect().top;
  const [line, eyebrow] = [".kks-ft-hl-clip", ".kks-ft-top .kks-eyebrow"].map((q) => place(footer, q));
  const badge = footer.section.querySelector(".kks-ft-badge").getBoundingClientRect();
  const [lineTop, lineBottom, badgeBottom] = [line.top - footer.top, line.bottom - footer.top, badge.bottom - top];
  if (isWide()) {
    const out = Math.max(badgeBottom + r * 2.6, (lineTop + lineBottom) / 2);
    return { x: Math.min(Math.max(line.right + r * 7, innerWidth * 0.7), badge.left - r * 4), y: out - r * 10, out };
  }
  const out = (badgeBottom + lineTop) / 2;
  return { x: (eyebrow.right + badge.left) / 2, y: out - r * 11, out };
}
export const GRIP = 2.8; // how long plug and socket are, in parts of the cable's radius

/** From the panel to the footer. */
export function secondPart(r) {
  const layers = stack(["#work", "#process", ".kks-stats-section", ".kks-tk-section", ".kks-footer"]);
  const [work, process, stats, tools, footer] = layers;
  const [w, h, c, d, f] = [innerWidth, innerHeight, process.top, stats.top, footer.top];
  const end = tools.top;
  const wide = isWide();
  const meet = joint(footer, r);
  const track = process.box.parentElement;
  const across = wide ? track.scrollWidth - w : 0; // how far the process section moves sideways
  const steps = [...track.querySelectorAll(".kks-process-panel")].map((panel, i) => ({
    left: panel.offsetLeft, wide: panel.offsetWidth, top: c + panel.offsetTop, bottom: c + panel.offsetTop + panel.offsetHeight,
    text: place(process, `.kks-process-panel:nth-of-type(${i + 1}) .kks-pp-body`),
  }));
  const [title, cards, job, idea, speaks, count] = [
    [work, ".kks-works-title"], [work, ".kks-works-grid"], [work, ".kks-works-job"],
    [process, ".kks-process-title"], [stats, ".kks-stats-headline"], [stats, ".kks-stats-grid"],
  ].map(([layer, name]) => place(layer, name));
  let points;
  if (wide) {
    process.across = true;
    for (const l of [stats, tools, footer]) l.left = across; // the page has moved on by this much when they come
    const sub = place(work, ".kks-works-sub");
    const grid = work.section.querySelector(".kks-works-grid").getBoundingClientRect();
    const side = clamp((grid.right + w) / 2, grid.right + r * 2, w - r * 2.4); // the empty side, right of the cards
    const between = (title.right + sub.left) / 2;
    const over = (Math.max(title.bottom, sub.bottom) + cards.top) / 2;
    const under = (job.bottom + c) / 2;
    const turn = (idea.right + steps[0].left) / 2;
    const low = c + h * 0.88;
    const last = place(stats, ".kks-stat-item:last-child");
    const lane = across + clamp((last.right + w) / 2, w * 0.9, w - r * 2.4);
    const gap = (speaks.bottom + count.top) / 2;
    points = [
      [between, -r * 6],
      [between, over],
      [side, over],
      [side, under],
      [turn, under],
      [turn, low],
      // Under the words, and over the free space between two steps in a round arch
      ...steps.slice(0, -1).flatMap((s, i) => {
        const [from, to] = [Math.max(s.text.right, s.left + r * 4), steps[i + 1].text.left];
        const half = clamp((to - from) / 2 - r * 1.6, r * 2.6, r * 6);
        const middle = (from + to) / 2;
        const top = low - h * 0.42;
        return [[middle - half, low], [middle - half, top], [middle + half, top], [middle + half, low]];
      }),
      [across + w * 0.88, low],
      [across + w * 0.88, speaks.top + r],
      [across + w * 0.6, speaks.top + r],
      [across + w * 0.6, gap],
      [lane, gap],
      [lane, (count.bottom + end) / 2],
      [across + meet.x, (count.bottom + end) / 2],
      [across + meet.x, f + meet.y - r * GRIP],
    ];
  } else {
    const [left, right] = [r * 2.1, w - r * 2.1];
    const side = (step) => ((steps.length - step) % 2 ? left : right); // right after the last step
    const all = [...work.section.querySelectorAll(".kks-work-card")];
    const alone = all.length % 2 && w <= 640 && all.at(-1).getBoundingClientRect();
    const top = work.box.getBoundingClientRect().top;
    const x = w * (w > 600 ? 0.64 : 0.83);
    const under = (job.bottom + c) / 2;
    points = [
      [x, -r * 6],
      [x, title.top * 0.6],
      [right, title.top * 0.6],
      ...(alone ? [
        [right, alone.top - top + alone.height * 0.12],
        [w * 0.72, alone.top - top + alone.height * 0.12],
        [w * 0.72, alone.top - top + alone.height * 0.85],
        [right, alone.top - top + alone.height * 0.85],
      ] : []),
      [right, under],
      [side(0), under],
      // From one side to the other, always in the space between two steps
      ...steps.flatMap((s, i) => [[side(i), s.bottom], [side(i + 1), s.bottom]]),
      [right, (speaks.bottom + count.top) / 2],
      [w * 0.74, (speaks.bottom + count.top) / 2],
      [w * 0.74, end - r * 10],
      [meet.x, end - r * 10],
      [meet.x, f + meet.y - r * GRIP],
    ];
  }
  // The very end waits a little before the socket, and then jumps in.
  const [join, last] = [f + meet.y - r * GRIP, footer.top + footer.section.offsetHeight + across - h - 4];
  return {
    layers, points,
    // Never plain blue on dark ground: the change is right at the edge
    lights: [[r * 4, 1], [c - r * 8, 0.32], [c + r * 3, 0], [d - r * 5, 0], [d + r * 6, 0.28], [end - r * 8, 1]],
    // While the process section is held and moves sideways, that way counts too.
    scrolled: () => {
      const s = -work.section.getBoundingClientRect().top;
      if (!across) return s;
      const moved = process.section.getBoundingClientRect().left - track.getBoundingClientRect().left;
      return s - clamp(s - c, 0, across) + moved;
    },
    reach: ([x, y]) => {
      if (y > f) {
        const at = y > join - r * 7 ? join : y;
        return Math.min(at - h * (AHEAD - 0.24 * ((at - f) / (join - f))) + across, last);
      }
      const at = reachY(y);
      if (!across || y < c) return at;
      return y < d ? Math.min(at, c) + clamp(x - w * AHEAD_X, 0, across) : at + across;
    },
  };
}

/** The short cable with the socket: from the right edge of the footer up to where the two meet. */
export function thirdPart(r) {
  const layers = stack([".kks-footer"]);
  const [footer] = layers;
  const meet = joint(footer, r);
  const h = innerHeight;
  const last = footer.section.offsetHeight - h - 8;
  return {
    layers, meet, socket: true,
    points: [[innerWidth + r * 9, meet.out], [meet.x, meet.out], [meet.x, meet.y + r * GRIP]],
    lights: [[meet.y, 1], [meet.out + r, 0.45]],
    scrolled: () => -footer.section.getBoundingClientRect().top,
    // It is there before the plug comes
    reach: (_, part) => Math.min(meet.out - h * (1.02 - part * 0.14), last),
  };
}
