// The hero's scene: one key on a blue desk mat, seen from above, under one lamp.
import * as THREE from "three";
import { gsap } from "gsap";
import { createKeycap } from "../keycap/keycap";
import { createStage } from "../keycap/stage";

// Woven cloth, drawn once and repeated.
function cloth() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d");
  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const over = ((x + y) / 4) % 2 === 0;
      const v = (over ? 190 : 150) + Math.random() * 40;
      c.fillStyle = `rgb(${v},${v},${v})`;
      c.fillRect(x, y, over ? 4 : 3, over ? 3 : 4);
    }
  }
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(44, 44);
  t.anisotropy = 4;
  return t;
}

export function createHeroScene(canvas, { still = false } = {}) {
  const key = createKeycap();
  const at = { x: 0, y: 0 }; // where the pointer is, -1 to 1
  const lean = { x: 0, y: 0 }; // follows it softly
  let drawn = "";
  const pose = { drop: still ? 0 : 5, down: 0, turn: still ? 0 : -1.1 };

  const stage = createStage(canvas, {
    fov: 24,
    room: 0.28,
    onSize: (w, h) => {
      const tall = h > w;
      camera.position.set(0, tall ? 13.5 : 9.6, tall ? 9.2 : 6.6);
      // The key sits right of the middle on wide screens, and above the name on phones.
      camera.lookAt(0, 0, 0);
      camera.setViewOffset(w, h, tall ? 0 : -w * 0.13, tall ? h * 0.13 : h * 0.045, w, h);
    },
    onFrame: (_, dt) => {
      const ease = 1 - Math.exp(-5 * dt);
      lean.x += (at.x - lean.x) * ease;
      lean.y += (at.y - lean.y) * ease;
      const now = [lean.x, lean.y, pose.drop, pose.down, pose.turn].map((n) => n.toFixed(3)).join() + key.prints();
      if (now === drawn) return false;
      drawn = now;
      key.group.rotation.x = lean.y * 0.09;
      key.group.rotation.z = -lean.x * 0.09;
      key.group.rotation.y = -0.32 + pose.turn;
      key.group.position.y = 0.36 + pose.drop - pose.down * 0.3;
      lamp.position.x = -4.2 + lean.x * 1.6;
      return true;
    },
  });
  const { scene, camera } = stage;

  const weave = cloth();
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshLambertMaterial({ color: "#3452d2", map: weave }));
  mat.rotation.x = -Math.PI / 2;
  mat.receiveShadow = true;

  // The switch the key rests on, so it never seems to float.
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.5, 1.42), new THREE.MeshStandardMaterial({ color: "#0d0f1c", roughness: 0.6 }));
  base.position.y = 0.2;
  base.rotation.y = -0.32;
  base.castShadow = true;

  const lamp = new THREE.SpotLight("#fff1dc", 420, 0, 0.62, 0.95, 2);
  lamp.position.set(-4.2, 9.5, -3.4);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.radius = 4;
  lamp.shadow.bias = -0.0004;
  lamp.shadow.normalBias = 0.03;
  lamp.shadow.camera.near = 3;
  lamp.shadow.camera.far = 20;
  scene.add(mat, base, key.group, lamp, lamp.target);

  const press = () => gsap.to(pose, { down: 1, duration: 0.09, ease: "power2.out", overwrite: "auto" });
  const release = () => gsap.to(pose, { down: 0, duration: 0.55, ease: "elastic.out(1, 0.45)", overwrite: "auto" });
  return {
    press,
    release,
    setLetter: key.setLetter,
    isSeen: stage.isSeen,
    look: (x, y) => Object.assign(at, { x, y }),
    // The key falls onto its switch.
    enter: () => {
      if (still) return;
      gsap.timeline().to(pose, { drop: 0, duration: 0.85, ease: "power3.in" }).to(pose, { turn: 0, duration: 1.1, ease: "power3.out" }, 0).add(press).add(release, "+=0.09");
    },
    destroy: () => {
      gsap.killTweensOf(pose);
      stage.destroy();
    },
  };
}
