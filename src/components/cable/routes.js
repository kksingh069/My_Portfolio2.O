// Where the cable runs. It is in two parts: from the hero into the Code × Craft panel, and out of
// that panel down to the end of "The work speaks". Every part is a list of points, for a wide
// screen and for a phone. All places are measured from the top left of the part's first section.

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

/** Where an element is. `left` and `right` are as wide as its words, not as their column. */
function place(layer, name) {
  const el = layer.section.querySelector(name);
  const from = layer.box.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let [left, right] = [Infinity, 0];
  while (text.nextNode()) {
    range.selectNodeContents(text.currentNode);
    const words = range.getBoundingClientRect();
    if (words.width) [left, right] = [Math.min(left, words.left), Math.max(right, words.right)];
  }
  return { left: left - from.left, right: right - from.left, top: r.top - from.top + layer.top, bottom: r.bottom - from.top + layer.top };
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
    const right = Math.min(w - r * 2.4, Math.max(list.left + w * 0.86, w * 0.88));
    const gap = (intro.bottom + list.top) / 2;
    const over = Math.max(r * 1.3, eyebrow.top - r * 2.4);
    points = [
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
  } else {
    // The hero's cable came in from the right edge, so it comes back from there.
    const [left, right] = [r * 2.1, w - r * 2.1];
    const x = w * (w > 600 ? 0.64 : 0.83);
    points = [
      [w + r * 5, eyebrow.top * 0.2],
      [w * 0.72, eyebrow.top * 0.42],
      [w * 0.3, eyebrow.top * 0.5],
      [left, eyebrow.top + r * 2],
      [left, (eyebrow.top + a) / 2],
      [left, a - r * 12],
      [w * 0.3, a + (title.top - a) * 0.2],
      [w * 0.75, a + (title.top - a) * 0.4],
      [right, title.top],
      [right, (title.top + list.bottom) / 2],
      [right, list.bottom - r * 2],
      [x, b + r * 2],
      [x, door - r * 7],
      [x, door - r * 3.6],
    ];
  }
  return {
    layers, points,
    lights: [[list.bottom - r * 6, 0], [door - r * 6, 1]],
    scrolled: () => -about.section.getBoundingClientRect().top,
    reach: ([, y]) => y - innerHeight * AHEAD,
  };
}

/** From the panel to the end of the numbers. */
export function secondPart(r) {
  const layers = stack(["#work", "#principles", "#process", ".kks-stats-section"]);
  const [work, principles, process, stats] = layers;
  const [w, h, b, c, d] = [innerWidth, innerHeight, principles.top, process.top, stats.top];
  const end = d + stats.section.offsetHeight;
  const wide = isWide();
  const track = process.box.parentElement;
  const across = wide ? track.scrollWidth - w : 0; // how far the process section moves sideways
  const steps = [...track.querySelectorAll(".kks-process-panel")].map((panel, i) => ({
    left: panel.offsetLeft, wide: panel.offsetWidth, top: c + panel.offsetTop, bottom: c + panel.offsetTop + panel.offsetHeight,
    text: place(process, `.kks-process-panel:nth-of-type(${i + 1}) .kks-pp-body`),
  }));
  const [title, cards, rules, foot, idea, speaks, count] = [
    [work, ".kks-works-title"], [work, ".kks-works-grid"], [principles, ".kks-sw-list"], [principles, ".kks-sw-foot"],
    [process, ".kks-process-title"], [stats, ".kks-stats-headline"], [stats, ".kks-stats-grid"],
  ].map(([layer, name]) => place(layer, name));
  let points;
  if (wide) {
    process.across = true;
    stats.left = across; // the page has moved on by this much when the numbers come
    const sub = place(work, ".kks-works-sub");
    const grid = work.section.querySelector(".kks-works-grid").getBoundingClientRect();
    const side = Math.max((grid.right + w) / 2, w - r * 2); // the empty side, right of the cards
    const between = (title.right + sub.left) / 2;
    const edge = w - r * 0.4; // along the right edge, half outside
    const turn = (idea.right + steps[0].left) / 2;
    const low = c + h * 0.88;
    const last = place(stats, ".kks-stat-item:last-child");
    const lane = across + Math.min((last.right + w) / 2, w - r * 2);
    points = [
      [w * 0.6, -r * 4],
      [w * 0.6, r * 2],
      [between, title.top + r * 2],
      [between + r, title.bottom - r * 4],
      [(between + side) / 2, (title.bottom + cards.top) / 2 + r * 0.4],
      [side - r * 2, cards.top + r * 3],
      [side + r, (cards.top * 2 + cards.bottom) / 3],
      [side - r * 3, cards.bottom - r * 3],
      [w * 0.83, b],
      [w * 0.79, b + (rules.top - b) * 0.42],
      [w * 0.86, b + (rules.top - b) * 0.78],
      [edge, rules.top + r * 2],
      [edge, (rules.top + foot.bottom) / 2],
      [edge - r * 0.6, foot.bottom - r * 2],
      [w * 0.76, c - r * 1.4],
      [turn + r * 5, c + r * 1.2],
      [turn, c + h * 0.3],
      [turn, c + h * 0.62],
      [turn + r * 4, low - r * 0.6],
      ...steps.flatMap((s, i) => {
        // Under the words, and up through the free space after them. The last time it goes down.
        const [from, to] = [Math.max(s.text.right, s.left + r * 4), s.left + s.wide];
        const middle = (from + to) / 2 + r;
        const up = clamp((to - from) / (r * 11), 0, 1) * h * 0.42;
        const under = [[s.left + s.wide * 0.22, low + r * 0.3], [from - r * 3.5, low]];
        return i < steps.length - 1
          ? [...under, [middle - r * 2.4, low - up * 0.62], [middle, low - up * 0.96], [middle + r * 2.6, low - up * 0.94], [middle + r * 4.6, low - up * 0.56], [to + r * 4.4, low - r * 0.5]]
          : [...under, [Math.min(middle, across + w - r * 3), d - r * 0.5]];
      }),
      [across + w * 0.86, d + (speaks.top - d) * 0.6],
      [across + w * 0.66, (speaks.top + speaks.bottom) / 2],
      [across + w * 0.72, (speaks.bottom + count.top) / 2],
      [lane, count.top + r * 3],
      [lane, count.bottom],
      [lane, end - r * 3.6],
    ];
  } else {
    const [left, right] = [r * 2.1, w - r * 2.1];
    const all = [...work.section.querySelectorAll(".kks-work-card")];
    const alone = all.length % 2 && w <= 640 && all.at(-1).getBoundingClientRect();
    const top = work.box.getBoundingClientRect().top;
    const x = w * (w > 600 ? 0.64 : 0.83);
    points = [
      [x, -r * 6],
      [x, r * 4],
      [right, title.top],
      [right, (title.top + cards.bottom) / 2],
      ...(alone ? [
        [right, alone.top - top - r * 2],
        [w * 0.68, alone.top - top + alone.height * 0.3],
        [w * 0.82, alone.top - top + alone.height * 0.75],
      ] : [[right, cards.bottom]]),
      [w * 0.76, b - r * 4],
      [w * 0.88, b + r * 14],
      [right, rules.top - r * 12],
      [right, (rules.top + foot.bottom) / 2],
      [right, foot.bottom],
      [w * 0.8, c + r * 2],
      [right, idea.top],
      // From one side to the other, always in the space between two steps
      ...steps.flatMap((s, i) => {
        const [from, to] = i % 2 ? [left, right] : [right, left];
        return [
          ...(i ? [] : [[from, s.text.top]]),
          [from, (s.text.top + s.text.bottom) / 2],
          [from, s.text.bottom],
          [w * 0.5, s.bottom],
          [to, s.bottom + r * 14],
        ];
      }),
      [right, speaks.top],
      [w * 0.7, speaks.bottom + r * 6],
      [w * 0.8, count.top + (count.bottom - count.top) * 0.25],
      [w * 0.68, count.top + (count.bottom - count.top) * 0.5],
      [w * 0.8, count.top + (count.bottom - count.top) * 0.75],
      [w * 0.74, end - r * 12],
      [w * 0.74, end - r * 3.6],
    ];
  }
  return {
    layers, points,
    // Never plain blue on dark ground: the change is right at the edge
    lights: [[r * 4, 1], [b - r * 8, 0.32], [b + r * 3, 0], [d - r * 5, 0], [d + r * 6, 0.28], [end - r * 8, 1]],
    // While the process section is held and moves sideways, that way counts too.
    scrolled: () => {
      const s = -work.section.getBoundingClientRect().top;
      if (!across) return s;
      const moved = process.section.getBoundingClientRect().left - track.getBoundingClientRect().left;
      return s - clamp(s - c, 0, across) + moved;
    },
    reach: ([x, y]) => {
      const at = y - h * AHEAD;
      if (!across || y < c) return at;
      return y < d ? Math.min(at, c) + clamp(x - w * AHEAD_X, 0, across) : at + across;
    },
  };
}
