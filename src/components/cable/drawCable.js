// Draws the cable on a 2D canvas, with the same light and colours as the rendered one in the hero.

/** A smooth line through the points, in steps of about 10 pixels, or in exactly `steps` between two points. */
export function smooth(points, steps) {
  const all = [points[0], ...points, points[points.length - 1]];
  const out = [];
  for (let i = 1; i < all.length - 2; i++) {
    const [a, b, c, d] = [all[i - 1], all[i], all[i + 1], all[i + 2]];
    const gap = (p, q) => Math.max(1e-3, Math.hypot(q[0] - p[0], q[1] - p[1]) ** 0.5);
    const tb = gap(a, b);
    const tc = tb + gap(b, c);
    const td = tc + gap(c, d);
    const n = steps || Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 10));
    const mix = (u, v, tu, tv, t) => [0, 1].map((k) => (u[k] * (tv - t) + v[k] * (t - tu)) / (tv - tu));
    for (let k = 0; k < n; k++) {
      const t = tb + ((tc - tb) * k) / n;
      const [p, q, r] = [mix(a, b, 0, tb, t), mix(b, c, tb, tc, t), mix(c, d, tc, td, t)];
      out.push(mix(mix(p, q, 0, tc, t), mix(q, r, tb, td, t), tb, tc, t));
    }
  }
  return [...out, points[points.length - 1]];
}

// Widths and moves in parts of the cable's radius. Moved up a little, a narrower and brighter
// stroke makes a flat line look round.
const SHADOW = [[3.6, 0, 0.3, 0.02], [3, 0, 0.3, 0.03], ...[2.9, 2.65, 2.4, 2.15, 1.9, 1.65, 1.4].map((wide) => [wide, 0.62, 1.15, 0.062])]; // many thin layers: a soft edge
const BODY = [[2, 0, "#4149cf"], [1.82, -0.06, "#3340d6"], [1.45, -0.2, "#3644ea"], [0.95, -0.36, "#3a49fb"]];

// On dark ground the blue turns into the colours of the Code × Craft panel's moving border.
const LIGHTS = [[43, 75, 255], [138, 61, 255], [255, 46, 126], [255, 90, 54], [255, 176, 46]];
// The same light as BODY: how much darker or lighter each layer is than the plain colour.
const TONES = [-0.06, -0.2, 0, 0.16];

/** The colour at height `y`, or null where the cable is blue. `stops` are [height, 0 (blue) to 1 (amber)]. */
function lightAt(y, stops) {
  const n = stops.findIndex(([at]) => at > y);
  const [a, b] = n < 0 ? [stops.at(-1), stops.at(-1)] : [stops[Math.max(n - 1, 0)], stops[n]];
  const t = (a[1] + (b[1] - a[1]) * (a === b ? 0 : (y - a[0]) / (b[0] - a[0]))) * (LIGHTS.length - 1);
  if (t <= 0) return null;
  const i = Math.min(Math.floor(t), LIGHTS.length - 2);
  return LIGHTS[i].map((v, k) => v + (LIGHTS[i + 1][k] - v) * Math.min(t - i, 1));
}
const toned = (rgb, tone) => `rgb(${rgb.map((v) => Math.round(tone < 0 ? v * (1 + tone) : v + (255 - v) * tone)).join(",")})`;

function stroke(c, points, wide, dx, dy) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy)));
  c.lineWidth = wide;
  c.stroke();
}

/** The plug at the end: a grip, black or on dark ground white, and two steel pins. `turn` is the way it points. */
function plug(c, [x, y], turn, r, dark) {
  const [collar, shine, grip, gleam, low] = dark ? ["#c9c8c2", "#ffffff", "#e4e3dd", "#ffffff", "#8b8a86"] : ["#26262a", "#55555c", "#1b1b1e", "#4c4c53", "#0a0a0a"];
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  const box = (x0, half, long, round, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x0, -half, long, half * 2, round);
    c.fill();
  };
  const round = (a, b, half) => {
    const g = c.createLinearGradient(0, -half, 0, half);
    g.addColorStop(0, b);
    g.addColorStop(0.35, a);
    g.addColorStop(1, low);
    return g;
  };
  c.save();
  c.rotate(-turn);
  c.translate(r * 0.6, r * 1.15);
  c.rotate(turn);
  for (const grow of [0.45, 0.33, 0.21, 0.09, -0.03, -0.15]) box(-r * (0.4 + grow), r * (1.4 + grow), r * (3 + grow * 2), r * (0.6 + grow), "rgba(0,0,0,0.06)");
  c.restore();
  for (const side of [-0.62, 0.62]) {
    c.save();
    c.translate(0, side * r);
    box(r * 2.6, r * 0.2, r * 1.5, r * 0.14, round("#c9ccd0", "#ffffff", r * 0.2));
    c.restore();
  }
  box(-r * 1.1, r * 1.12, r * 1.5, r * 0.4, round(collar, shine, r * 1.12));
  box(0, r * 1.45, r * 2.8, r * 0.55, round(grip, gleam, r * 1.45));
  c.restore();
}

/** Paints the points `from` to `to` of the cable, without the plug. `lights`: see lightAt. */
function paint(canvas, { x, y, w, h, ratio, overlap }, line, from, to, r, lights) {
  const c = canvas.getContext("2d");
  c.setTransform(ratio, 0, 0, ratio, -x * ratio, -y * ratio);
  c.clearRect(x, y, w, h);
  const seen = line.slice(Math.max(0, from), to + 1);
  if (seen.length > 1) {
    c.lineJoin = c.lineCap = "round";
    // Tiles overlap a little, or a thin line shows between them. A see-through shadow must not lie there twice.
    c.save();
    c.beginPath();
    c.rect(x, y, w - overlap[0], h - overlap[1]);
    c.clip();
    for (const [wide, dx, dy, dark] of SHADOW) {
      c.strokeStyle = `rgba(0,0,0,${dark})`;
      stroke(c, seen, wide * r, dx * r, dy * r);
    }
    c.restore();
    const lit = lightAt(y, lights) || lightAt(y + h, lights);
    BODY.forEach(([wide, dy, blue], layer) => {
      c.strokeStyle = blue;
      if (lit) {
        const blend = c.createLinearGradient(0, y, 0, y + h);
        for (let i = 0; i <= 12; i++) {
          const rgb = lightAt(y + (h * i) / 12, lights);
          blend.addColorStop(i / 12, rgb ? toned(rgb, TONES[layer]) : blue);
        }
        c.strokeStyle = blend;
      }
      stroke(c, seen, wide * r, 0, dy * r);
    });
    // The shine is strong where the cable runs down the page, and gone where it runs across.
    c.lineCap = "butt";
    for (let i = 0; i + 2 < seen.length; i += 2) {
      const part = seen.slice(i, i + 3);
      const [a, b] = [part[0], part[2]];
      const steep = Math.abs(b[1] - a[1]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1);
      const shine = Math.max(0, (steep - 0.3) / 0.7) ** 1.5;
      if (shine < 0.02) continue;
      const rgb = lightAt(a[1], lights);
      const glint = rgb ? rgb.map((v) => Math.round(v + (255 - v) * 0.7)) : [186, 192, 255];
      for (const [wide, light] of [[0.52, 0.28], [0.22, 0.75]]) {
        c.strokeStyle = `rgba(${glint},${light * shine})`;
        stroke(c, part, wide * r, -0.2 * r, -0.2 * r * (1 - steep));
      }
    }
  }
}

/** Draws one tile. `end` is where the cable ends now, with its plug.
    The tile's piece of cable is painted once, in `tile.whole`. While the plug is on the tile, that
    picture is only uncovered up to the plug: painting it again on every frame was too slow. */
export function drawTile(tile, line, end, r, lights) {
  const { canvas, x, y, w, h, ratio, from, to, moves, dark } = tile;
  if (end > to || moves) {
    tile.whole = null;
    paint(canvas, tile, line, from - 2, Math.min(to + 2, end), r, lights);
  }
  if (end > to) return;
  const c = canvas.getContext("2d");
  if (!moves) {
    if (!tile.whole) {
      tile.whole = document.createElement("canvas");
      [tile.whole.width, tile.whole.height] = [canvas.width, canvas.height];
      paint(tile.whole, tile, line, from - 2, to + 2, r, lights);
    }
    c.setTransform(ratio, 0, 0, ratio, -x * ratio, -y * ratio);
    c.clearRect(x, y, w, h);
    c.lineJoin = "round";
    c.lineCap = "butt";
    c.strokeStyle = "#000";
    stroke(c, line.slice(Math.max(0, from - 2), end + 1), r * 7, 0, 0);
    c.globalCompositeOperation = "source-in";
    c.drawImage(tile.whole, x, y, canvas.width / ratio, canvas.height / ratio);
    c.globalCompositeOperation = "source-over";
  }
  if (end > 3) {
    const [p, q] = [line[end - 3], line[end]];
    plug(c, q, Math.atan2(q[1] - p[1], q[0] - p[0]), r, dark);
  }
}
