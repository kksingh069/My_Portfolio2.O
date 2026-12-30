// The moment the plug goes into the socket. No fireworks: one quiet ripple of code characters runs
// out from the joint over the dark footer, and a soft light runs away through both cables.
import { gsap } from "gsap";

const LONG = 2.1; // seconds
const RAMP = ["·", ".", ":", "+", "=", ";", "/", "<", ">", "{", "}", "0", "1"]; // from the end of the wave to its front
const PAPER = "242,241,236";
const BLUE = "125,147,255";

/** Always the same number from 0 to 1 for the same cell. */
const pick = (a, b) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

/** Starts the ripple and returns a function that ends it. `where` gives the joint and the footer's top
    now: the page may go on moving. `runs` are the two cables as points from the joint, `r` is their
    radius. `onWave` hears how far the ripple is. */
export function signal({ where, runs, r, onWave }) {
  const canvas = document.createElement("canvas");
  canvas.className = "kks-signal";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const c = canvas.getContext("2d");
  const ratio = Math.min(devicePixelRatio, 2);
  const [w, h] = [innerWidth, innerHeight];
  [canvas.width, canvas.height] = [w * ratio, h * ratio];

  const small = w < 700;
  const [cellX, cellY, size, band] = small ? [13, 16, 11, 130] : [18, 22, 13, 260];
  const far = Math.hypot(w, h);
  const mono = getComputedStyle(document.body).getPropertyValue("--font-space-mono") || "monospace";
  let time = 0;

  const draw = () => {
    time += Math.min(gsap.ticker.deltaRatio(60) / 60, 0.04);
    if (time > LONG) return stop();
    const wave = (far + band) * (1 - (1 - time / LONG) ** 1.8);
    onWave(wave);
    const [x, y, top] = where();
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, w, h);
    c.save();
    c.beginPath();
    c.rect(0, Math.max(0, top), w, h);
    c.clip();
    c.translate(x, y);

    c.font = `${size}px ${mono}, monospace`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let row = Math.floor(-y / cellY); row <= (h - y) / cellY; row++) {
      for (let column = Math.floor(-x / cellX); column <= (w - x) / cellX; column++) {
        const chance = pick(column, row);
        if (chance > 0.62) continue; // empty cells keep it light
        const [px, py] = [column * cellX, row * cellY];
        const behind = wave - Math.hypot(px, py) - chance * 70; // a front that is not a perfect line
        if (behind < 0 || behind > band) continue;
        const light = 1 - behind / band;
        const change = pick(column + Math.floor(time * 14), row); // the character changes on its way out
        const sign = RAMP[Math.min(RAMP.length - 1, Math.floor(light * 8 + change * 5))];
        c.fillStyle = `rgba(${chance < 0.16 ? BLUE : PAPER},${(light ** 1.6 * 0.78).toFixed(3)})`;
        c.fillText(sign, px, py);
      }
    }
    c.restore();

    // The light in the cables
    c.translate(x, y);
    c.lineJoin = "round";
    for (const run of runs) {
      const head = (time / 1.3) * (run.length + 40);
      for (let i = Math.max(1, Math.floor(head) - 40); i < Math.min(head, run.length); i++) {
        c.strokeStyle = `rgba(255,255,255,${0.75 * (1 - (head - i) / 40) ** 2})`;
        c.lineWidth = r * 0.5;
        c.beginPath();
        c.moveTo(...run[i - 1]);
        c.lineTo(...run[i]);
        c.stroke();
      }
    }
  };
  function stop() {
    gsap.ticker.remove(draw);
    canvas.remove();
    onWave(null);
  }
  gsap.ticker.add(draw);
  return stop;
}
