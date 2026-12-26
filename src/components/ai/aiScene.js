// The AI section's scene: the yellow key from the hero, turning in a dark room, lit only by
// the light that runs around the edge of the screen.
import * as THREE from "three";
import { gsap } from "gsap";
import { createKeycap } from "../keycap/keycap";
import { createStage } from "../keycap/stage";

// Draws the glowing border. `lead` is where each light is on its way round (0 to 1).
const border = {
  vertexShader: "void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }",
  fragmentShader: `
    uniform vec2 size;
    uniform float time, glow, pulse;

    // How strong a light at "lead" is felt at "at", both on a loop from 0 to 1.
    float near(float at, float lead, float wide) {
      float d = abs(fract(at - lead + 0.5) - 0.5);
      return exp(-d * d / (wide * wide));
    }
    float dust(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

    // The colours of the desk, once around: the yellow key, daylight, the teal keys, blue sky, daylight.
    vec3 lights(float at) {
      float s = fract(at) * 5.0;
      float f = smoothstep(0.0, 1.0, fract(s));
      vec3 key = vec3(1.0, 0.76, 0.12), day = vec3(0.78, 0.82, 0.8), teal = vec3(0.06, 0.6, 0.68), sky = vec3(0.16, 0.42, 0.95);
      return s < 1.0 ? mix(key, day, f) : s < 2.0 ? mix(day, teal, f) : s < 3.0 ? mix(teal, sky, f) : s < 4.0 ? mix(sky, day, f) : mix(day, key, f);
    }

    void main() {
      vec2 p = gl_FragCoord.xy;
      vec2 half_ = size * 0.5;
      vec2 c = p - half_;
      float unit = min(size.x, size.y);

      // Distance to the edge of the screen, with softly rounded corners.
      float r = unit * 0.05;
      vec2 q = abs(c) - half_ + r;
      float edge = max(0.0, r - length(max(q, 0.0)) - min(max(q.x, q.y), 0.0));

      // 0 at the middle of the bottom, once around the screen to 1.
      float at = fract(atan(c.x / half_.x, -c.y / half_.y) / 6.2831853);

      float light = 0.42 + 0.6 * near(at, time * 0.045, 0.16) + 0.45 * near(at, 0.55 + time * 0.031, 0.12);
      light *= 0.88 + 0.12 * sin(at * 37.7 + time * 0.9);

      // A press sends two lights from the bottom, one along each side, to the top.
      float run = pulse * 0.5;
      float head = (near(at, run, 0.035) + near(at, 1.0 - run, 0.035)) * step(0.001, pulse) * (1.0 - pulse * pulse * pulse);
      light = min(light * glow + head * 1.5, 1.5);

      float wide = unit * (0.05 + 0.075 * clamp(light, 0.0, 1.4));
      float haze = exp(-edge / wide) * light;
      float line = exp(-edge / (unit * 0.008)) * light;
      vec3 room = vec3(0.047, 0.055, 0.059);
      vec3 hue = lights(at + time * 0.02);
      vec3 colour = room + hue * (haze * 0.42 + haze * haze * 0.25) + mix(hue, vec3(1.0), 0.45) * line;
      gl_FragColor = vec4(colour + (dust(p) - 0.5) / 170.0, 1.0);
    }`,
};

// `pose` is what the scroll changes. AiSection moves its numbers.
// Two canvases: the border is soft, so it is drawn small and stretched; the key is sharp.
export function createAiScene(glowCanvas, keyCanvas, pose) {
  const touch = { down: 0, pulse: 0 };

  const uniforms = { size: { value: new THREE.Vector2() }, time: { value: 0 }, glow: { value: 0 }, pulse: { value: 0 } };
  const glow = createStage(glowCanvas, {
    ratio: 0.4,
    antialias: false,
    onSize: () => glow.renderer.getDrawingBufferSize(uniforms.size.value),
    onFrame: (time) => {
      uniforms.time.value = time;
      uniforms.glow.value = pose.glow;
      uniforms.pulse.value = touch.pulse;
    },
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...border, uniforms, depthTest: false, toneMapped: false }));
  back.frustumCulled = false;
  glow.scene.add(back);

  const key = createKeycap();
  const sunny = new THREE.PointLight("#ffe9a0", 0, 0, 1.6);
  const cool = new THREE.PointLight("#dcecf5", 0, 0, 1.6);
  const soft = new THREE.DirectionalLight("#ffffff", 1.6);
  soft.position.set(-3, 4, 5);
  const stage = createStage(keyCanvas, {
    fov: 18,
    room: 0.05,
    onFrame: (time) => {
      const g = key.group;
      g.rotation.set(pose.turnX, pose.turnY, 0);
      g.position.y = pose.up + Math.sin(time * 0.9) * 0.04 - touch.down * 0.12;
      g.scale.setScalar(pose.size * (1 - touch.down * 0.05));
      // The lamps follow the lights on the border, so the key is lit from the same side.
      const a = time * 0.045 * Math.PI * 2;
      const b = (0.55 + time * 0.031) * Math.PI * 2;
      sunny.position.set(Math.sin(a) * 5, -Math.cos(a) * 3.4, 1.8);
      cool.position.set(Math.sin(b) * 5, -Math.cos(b) * 3.4, 1.2);
      sunny.intensity = 52 * pose.glow + 90 * touch.down;
      cool.intensity = 55 * pose.glow;
      soft.intensity = 1.6 - 0.7 * pose.glow;
    },
  });
  stage.camera.position.z = 8.3;
  // The middle of the key, not its foot, is what it turns around.
  key.group.children.forEach((m) => { m.position.y -= 0.55; });
  stage.scene.add(key.group, sunny, cool, soft);

  return {
    press: () => {
      gsap.timeline({ overwrite: "auto" }).to(touch, { down: 1, duration: 0.09, ease: "power2.out" }).to(touch, { down: 0, duration: 0.6, ease: "elastic.out(1, 0.45)" });
      gsap.fromTo(touch, { pulse: 0.002 }, { pulse: 1, duration: 1.5, ease: "power1.inOut", overwrite: "auto", onComplete: () => { touch.pulse = 0; } });
    },
    destroy: () => {
      gsap.killTweensOf(touch);
      glow.destroy();
      stage.destroy();
    },
  };
}
