// The panel's three soft blobs, and the light that runs around the edge of the screen.
// Both are drawn very small on a 2D canvas and stretched: soft light needs no detail, so this
// stays cheap (three blurred, blended layers in CSS ran at 19 frames a second) and needs no 3D.
const COLOURS = [[255, 176, 46], [255, 90, 54], [255, 46, 126], [138, 61, 255], [43, 75, 255], [88, 176, 255]]; // amber, red, pink, violet, blue, sky
const W = 160;
const H = 90;

const loop = (n) => n - Math.floor(n);
const bell = (d, wide) => Math.exp(-(d * d) / (wide * wide));
const apart = (a, b) => Math.abs(loop(a - b + 0.5) - 0.5); // between two places on a loop

// Sizes and places are in parts of the screen's width (w) or height (h).
const BLOBS = [
  { size: 0.46, x: 0.17, y: (h) => 0.1 * h + 0.23, colour: [43, 75, 255], time: 14, late: 0, back: false },
  { size: 0.34, x: 0.79, y: (h) => -0.06 * h + 0.17, colour: [255, 90, 54], time: 11, late: 3, back: true },
  { size: 0.28, x: 0.54, y: (h) => 1.1 * h - 0.14, colour: [125, 147, 255], time: 16, late: 6, back: false },
];
const PATH = [[0, 0, 1], [0.06, -0.04, 1.15], [-0.04, 0.06, 0.9]]; // moved right, moved down, scale
const easeInOut = (t) => t * t * (3 - 2 * t);

// Where a blob is now: there and back along its path, like the CSS animation it was.
function blobAt({ size, x, y, time, late, back }, now, h) {
  const turn = (now + late) / time;
  const there = (Math.floor(turn) % 2 === 0) !== back;
  const t = there ? turn % 1 : 1 - (turn % 1);
  const leg = t < 0.5 ? 0 : 1;
  const k = easeInOut(t * 2 - leg);
  const [dx, dy, scale] = PATH[leg].map((from, i) => from + (PATH[leg + 1][i] - from) * k);
  return { x: x + dx, y: y(h) + dy * h, r: (size / 2) * scale };
}

function colourAt(place, out) {
  const s = loop(place) * COLOURS.length;
  const i = Math.floor(s);
  const f = s - i;
  const k = f * f * (3 - 2 * f);
  const a = COLOURS[i];
  const b = COLOURS[(i + 1) % COLOURS.length];
  for (let c = 0; c < 3; c++) out[c] = a[c] + (b[c] - a[c]) * k;
}

// Where a point is on its way around the screen: 0 at the middle of the bottom, once round to 1.
const placeOf = (x, y) => loop(Math.atan2(x - 0.5, y - 0.5) / (Math.PI * 2));

/** `glow` is the soft picture, `lines` are four thin canvases: top, right, bottom, left. */
export function createSoftLight(glow, lines) {
  glow.width = W;
  glow.height = H;
  const soft = glow.getContext("2d");
  const pixels = soft.createImageData(W, H);
  const place = new Float32Array(W * H);
  const edge = new Float32Array(W * H);
  const grain = new Float32Array(W * H); // hides the steps between two close shades
  const base = new Float32Array(W * H); // how blue the ground is: most at the bottom
  let ratio = 0;

  const measure = () => {
    ratio = innerWidth / innerHeight;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
      const u = (x + 0.5) / W;
      const v = (y + 0.5) / H;
      place[i] = placeOf(u, v);
      const short = Math.min(1, ratio); // distances in parts of the shorter side
      edge[i] = Math.min(Math.min(u, 1 - u) * ratio, Math.min(v, 1 - v)) / short;
      grain[i] = Math.random() - 0.5;
      base[i] = Math.max(0, 1 - Math.hypot((u - 0.5) / 1.2, (v - 1.1) / 0.9) / 0.6);
    }
  };

  const strips = lines.map((canvas, side) => {
    const long = 160;
    const lying = side % 2 === 0;
    canvas.width = lying ? long : 1;
    canvas.height = lying ? 1 : long;
    const c = canvas.getContext("2d");
    const at = Float32Array.from({ length: long }, (_, i) => {
      const n = (i + 0.5) / long;
      return placeOf(...[[n, 0], [1, n], [n, 1], [0, n]][side]);
    });
    return { c, at, image: c.createImageData(canvas.width, canvas.height) };
  });

  const rgb = [0, 0, 0];
  // Two brighter lights walk around the border. `shown` opens it from the bottom to the top, 0 to 1.
  const strength = (at, time, shown) => {
    const open = Math.min(1, Math.max(0, (shown * 1.2 - Math.min(at, 1 - at) * 2) / 0.2));
    return open * (0.5 + 0.55 * bell(apart(at, time * 0.09), 0.13) + 0.45 * bell(apart(at, 0.5 + time * 0.09), 0.1));
  };

  const draw = (time, shown) => {
    const now = innerWidth / innerHeight;
    if (now !== ratio) measure();
    const turn = time * 0.06;
    const h = 1 / ratio;
    const soften = 60 / innerWidth; // the blur, as wide as it was
    const blobs = BLOBS.map((b) => ({ ...blobAt(b, time, h), colour: b.colour }));
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
      let red = 10 + 17 * base[i];
      let green = 10 + 32 * base[i];
      let blue = 10 + 133 * base[i];
      for (const b of blobs) {
        const d = (Math.hypot((x + 0.5) / W - b.x, ((y + 0.5) / H) * h - b.y) - b.r) / soften;
        if (d > 2.6) continue;
        const a = 0.85 / (1 + Math.exp(d * 1.7)); // close to a blurred edge
        red += a * b.colour[0] * (1 - red / 255); // "screen" blending
        green += a * b.colour[1] * (1 - green / 255);
        blue += a * b.colour[2] * (1 - blue / 255);
      }
      if (shown) {
        const light = strength(place[i], time, shown);
        const a = Math.min(1, Math.exp(-edge[i] / (0.015 + 0.022 * light)) * light * 1.12);
        colourAt(place[i] - turn, rgb);
        red += (rgb[0] - red) * a;
        green += (rgb[1] - green) * a;
        blue += (rgb[2] - blue) * a;
      }
      pixels.data[i * 4] = red + grain[i];
      pixels.data[i * 4 + 1] = green + grain[i];
      pixels.data[i * 4 + 2] = blue + grain[i];
      pixels.data[i * 4 + 3] = 255;
    }
    soft.putImageData(pixels, 0, 0);
    for (const { c, at, image } of strips) {
      for (let i = 0; i < at.length; i++) {
        const light = strength(at[i], time, shown);
        colourAt(at[i] - turn, rgb);
        for (let k = 0; k < 3; k++) image.data[i * 4 + k] = rgb[k] + (255 - rgb[k]) * 0.45;
        image.data[i * 4 + 3] = Math.min(1, light * 1.5) * 255;
      }
      c.putImageData(image, 0, 0);
    }
  };
  return draw;
}
