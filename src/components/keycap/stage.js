// What every 3D scene here needs: a renderer that fits its canvas, draws only while it can be
// seen and something moves, lowers its resolution on slow computers, and cleans up after itself.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap } from "gsap";

const SLOW = 1 / 45; // seconds for one frame
const LEAST = 0.75; // times the first pixel ratio

// `room` is how much soft light comes from all sides. `onFrame` returns false when nothing
// moved, and then nothing is drawn.
export function createStage(canvas, { fov = 24, room = 0, ratio = Math.min(devicePixelRatio, 2), antialias = true, onSize, onFrame }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias, alpha: true });
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  if (room) {
    const light = new THREE.PMREMGenerator(renderer);
    scene.environment = light.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = room;
    light.dispose();
  }
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 60);

  let now = ratio;
  let first = true; // draw once after every change of size
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    onSize?.(w, h);
    camera.updateProjectionMatrix();
    first = true;
  };

  let seen = false;
  let lost = false;
  let row = 0; // frames drawn one after another
  let took = 0;
  const frame = (time, delta) => {
    const dt = delta / 1000;
    if (!seen || lost || (onFrame(time, Math.min(dt, 0.05)) === false && !first)) {
      row = took = 0;
      return;
    }
    first = false;
    renderer.render(scene, camera);
    row += 1;
    if (row > 5) took += dt; // the first ones are always slow
    if (row < 25) return;
    if (took / 20 > SLOW && now > ratio * LEAST) {
      now *= 0.85;
      renderer.setPixelRatio(now);
      fit();
    }
    row = took = 0;
  };
  // The graphics card gave up: hide the canvas, so what is behind it shows.
  const gone = () => { lost = true; canvas.dataset.lost = ""; };
  const back = () => { lost = false; first = true; delete canvas.dataset.lost; };

  const size = new ResizeObserver(fit);
  const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
  size.observe(canvas);
  view.observe(canvas);
  canvas.addEventListener("webglcontextlost", gone);
  canvas.addEventListener("webglcontextrestored", back);
  gsap.ticker.add(frame);

  const destroy = () => {
    gsap.ticker.remove(frame);
    size.disconnect();
    view.disconnect();
    canvas.removeEventListener("webglcontextlost", gone);
    canvas.removeEventListener("webglcontextrestored", back);
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
    renderer.dispose();
  };
  return { renderer, scene, camera, destroy, isSeen: () => seen };
}
