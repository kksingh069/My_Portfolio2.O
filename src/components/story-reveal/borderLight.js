// The light that runs around the edge of the screen. It is drawn very small on a 2D canvas and
// stretched: soft light needs no detail, so it stays cheap and works without 3D.
const COLOURS = [[255, 176, 46], [255, 90, 54], [255, 46, 126], [138, 61, 255], [43, 75, 255], [88, 176, 255]]; // amber, red, pink, violet, blue, sky
const W = 128;
const H = 72;

const loop = (n) => n - Math.floor(n);
const bell = (d, wide) => Math.exp(-(d * d) / (wide * wide));
const apart = (a, b) => Math.abs(loop(a - b + 0.5) - 0.5); // between two places on a loop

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

/** `glow` is the soft light, `lines` are four thin canvases: top, right, bottom, left. */
export function createBorderLight(glow, lines) {
  glow.width = W;
  glow.height = H;
  const soft = glow.getContext("2d");
  const pixels = soft.createImageData(W, H);
  const place = new Float32Array(W * H);
  const edge = new Float32Array(W * H);
  const grain = new Float32Array(W * H); // hides the steps between two close shades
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
    for (let i = 0; i < W * H; i++) {
      const light = strength(place[i], time, shown);
      const a = Math.exp(-edge[i] / (0.055 + 0.08 * light)) * light;
      colourAt(place[i] - turn, rgb);
      pixels.data[i * 4] = rgb[0];
      pixels.data[i * 4 + 1] = rgb[1];
      pixels.data[i * 4 + 2] = rgb[2];
      pixels.data[i * 4 + 3] = Math.min(1, a * 1.15) * 245 + grain[i];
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
