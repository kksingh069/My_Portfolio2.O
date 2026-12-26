// What every 3D scene here needs: a renderer that fits its canvas, draws only while
// it can be seen and something moves, turns its resolution down on slow computers,
// and cleans up after itself.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap } from "gsap";

const SLOW = 1 / 45; // seconds for one frame
const LEAST = 0.7; // lowest pixel ratio

// `onFrame` returns false when nothing moved, and then nothing is drawn.
export function createStage(canvas, { fov = 28, room = 0.4, onSize, onFrame }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  let ratio = Math.min(devicePixelRatio, 1.5);
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const light = new THREE.PMREMGenerator(renderer);
  scene.environment = light.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = room;
  light.dispose();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 60);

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
  let row = 0; // frames drawn one after another
  let took = 0;
  const frame = (time, delta) => {
    const dt = delta / 1000;
    if (!seen || (onFrame(time, Math.min(dt, 0.05)) === false && !first)) {
      row = took = 0;
      return;
    }
    first = false;
    renderer.render(scene, camera);
    row += 1;
    if (row > 5) took += dt; // the first ones are always slow
    if (row === 25) {
      if (took / 20 > SLOW && ratio > LEAST) {
        ratio = Math.max(LEAST, ratio * 0.8);
        renderer.setPixelRatio(ratio);
        fit();
      }
      row = took = 0;
    }
  };
  const size = new ResizeObserver(fit);
  const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
  size.observe(canvas);
  view.observe(canvas);
  gsap.ticker.add(frame);

  const destroy = () => {
    gsap.ticker.remove(frame);
    size.disconnect();
    view.disconnect();
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
    renderer.dispose();
  };
  return { renderer, scene, camera, destroy, isSeen: () => seen };
}
