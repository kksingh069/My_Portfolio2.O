// The hero's scene: one key and its shadow, seen from above, under one lamp. The blue mat
// is plain CSS behind it, so only a small canvas has to be drawn.
import * as THREE from "three";
import { gsap } from "gsap";
import { createKeycap } from "../keycap/keycap";
import { createStage } from "../keycap/stage";

export function createHeroScene(canvas, { still = false } = {}) {
  const key = createKeycap();
  const at = { x: 0, y: 0 }; // where the pointer is, -1 to 1
  const lean = { x: 0, y: 0 }; // follows it softly
  const pose = { drop: still ? 0 : 2.4, down: 0, turn: still ? 0 : -1.1 };
  let drawn = "";

  const { scene, camera, renderer, destroy, isSeen } = createStage(canvas, {
    fov: 24,
    room: 0.28,
    onSize: (w, h) => {
      // The canvas is a window onto a picture as high as the screen. See hero.css for its size.
      const phone = matchMedia("(max-width: 900px), (max-aspect-ratio: 1/1)").matches;
      const high = h / (phone ? 0.56 : 0.8);
      const wide = phone ? w : high * 1.78;
      camera.position.set(0, phone ? 13.5 : 9.6, phone ? 9.2 : 6.6);
      camera.lookAt(0, 0, 0);
      camera.aspect = wide / high;
      camera.setViewOffset(wide, high, (wide - w) / 2, high * (phone ? 0.13 : 0.045), w, h);
    },
    onFrame: (_, dt) => {
      const ease = 1 - Math.exp(-5 * dt);
      lean.x += (at.x - lean.x) * ease;
      lean.y += (at.y - lean.y) * ease;
      const now = [lean.x, lean.y, pose.drop, pose.down, pose.turn].map((n) => n.toFixed(3)).join() + key.prints();
      if (now === drawn) return false;
      drawn = now;
      key.group.rotation.set(lean.y * 0.09, -0.32 + pose.turn, -lean.x * 0.09);
      key.group.position.y = 0.36 + pose.drop - pose.down * 0.3;
      lamp.position.x = -4.2 + lean.x * 1.6;
      return true;
    },
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const mat = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: "#030c4e", opacity: 0.66 }));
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
    isSeen,
    setLetter: key.setLetter,
    look: (x, y) => Object.assign(at, { x, y }),
    // The key falls onto its switch.
    enter: () => {
      if (still) return;
      gsap.timeline().to(pose, { drop: 0, duration: 0.7, ease: "power2.in" }).to(pose, { turn: 0, duration: 1, ease: "power3.out" }, 0).add(press).add(release, "+=0.09");
    },
    destroy: () => {
      gsap.killTweensOf(pose);
      destroy();
    },
  };
}
