// What every 3D scene here needs: a renderer that fits its canvas, draws only while
// it can be seen, and cleans up after itself.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap } from "gsap";

export function createStage(canvas, { fov = 28, room = 0.4, onSize, onFrame }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const light = new THREE.PMREMGenerator(renderer);
  scene.environment = light.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = room;
  light.dispose();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 60);

  const fit = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    onSize?.(w, h);
    camera.updateProjectionMatrix();
  };
  let seen = false;
  const frame = (time, delta) => {
    if (!seen) return;
    onFrame(time, Math.min(delta, 50) / 1000);
    renderer.render(scene, camera);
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
