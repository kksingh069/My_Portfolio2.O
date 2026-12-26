// One keyboard key, modelled in code: a real cap has a dished top, tapered sides,
// a hollow underside and a cross-shaped stem. The hero and the AI section share it.
import * as THREE from "three";

const AROUND = 160; // points around the cap
const CREAM = "#efe8d8";
const INK = "#171613";
const EMBER = "#e4572e";

// Points of a rounded square. A higher `n` makes the corners tighter.
function ring({ size, y, n, z = 0 }) {
  return Array.from({ length: AROUND }, (_, i) => {
    const a = (i / AROUND) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    return [size * Math.sign(c) * Math.abs(c) ** (2 / n), y, z + size * Math.sign(s) * Math.abs(s) ** (2 / n)];
  });
}

// A skin stretched over rings, from the first to the last one.
function loft(rings, inside = false) {
  const points = rings.map(ring);
  const position = points.flat(2);
  const uv = points.flat().flatMap(([x, , z]) => [x / 2 + 0.5, 0.5 - z / 2]);
  const index = [];
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < AROUND; i++) {
      const j = (i + 1) % AROUND;
      const [a, b, c, d] = [r * AROUND + i, r * AROUND + j, (r + 1) * AROUND + i, (r + 1) * AROUND + j];
      index.push(...(inside ? [a, b, c, b, d, c] : [a, c, b, b, c, d]));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

const steps = (n, make) => Array.from({ length: n }, (_, i) => make((i + 1) / n));
const TOP = 0.74; // half the width of the top
const BEND = 0.09; // how round the top edge is
const HIGH = 1.02;

const outside = [
  { size: 0.97, y: 0, n: 9 },
  { size: 1, y: 0.03, n: 9 },
  ...steps(10, (t) => ({ size: 1 - (1 - TOP) * t ** 0.92, y: 0.03 + (HIGH - 0.03) * t, n: 9 - 2 * t, z: -0.05 * t })),
  ...steps(8, (t) => ({ size: TOP - BEND * (1 - Math.cos((t * Math.PI) / 2)), y: HIGH + BEND * Math.sin((t * Math.PI) / 2), n: 7, z: -0.05 })),
  ...steps(16, (t) => ({ size: (TOP - BEND) * (1 - t) + 0.0001, y: HIGH + BEND - 0.12 * (1 - (1 - t) ** 2), n: 7 - 5 * t, z: -0.05 })),
];
const hollow = [
  { size: 0.97, y: 0, n: 9 },
  { size: 0.86, y: 0, n: 9 },
  ...steps(8, (t) => ({ size: 0.86 - 0.24 * t, y: 0.84 * t, n: 9 - 2 * t, z: -0.05 * t })),
  { size: 0.0001, y: 0.84, n: 7, z: -0.05 },
];

function stem() {
  const shape = new THREE.Shape().absarc(0, 0, 0.25, 0, Math.PI * 2);
  const [w, l] = [0.035, 0.17];
  const cross = [[w, w], [l, w], [l, -w], [w, -w], [w, -l], [-w, -l], [-w, -w], [-l, -w], [-l, w], [-w, w], [-w, l], [w, l]];
  shape.holes.push(new THREE.Path(cross.map(([x, y]) => new THREE.Vector2(x, y))));
  return new THREE.ExtrudeGeometry(shape, { depth: 0.72, bevelEnabled: false, curveSegments: 40 }).rotateX(-Math.PI / 2).translate(0, 0.12, 0);
}

// The print on the cap: a big letter, and "KK" small in the corner.
function printer() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const c = canvas.getContext("2d");
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const family = `${getComputedStyle(document.documentElement).getPropertyValue("--font-inter-tight") || "Inter Tight"}, Arial, sans-serif`;
  const print = (letter) => {
    c.fillStyle = CREAM;
    c.fillRect(0, 0, 1024, 1024);
    c.textBaseline = "alphabetic";
    c.fillStyle = INK;
    c.font = `700 ${letter.length > 1 ? 150 : 330}px ${family}`;
    c.textAlign = "left";
    c.fillText(letter, 270, 545);
    c.fillStyle = EMBER;
    c.font = `700 92px ${family}`;
    c.textAlign = "right";
    c.fillText("KK", 760, 745);
    map.needsUpdate = true;
  };
  return { map, print, ready: document.fonts.load(`700 100px ${family}`, "K").catch(() => {}) };
}

// Tiny speckles, like the moulded plastic of a real key.
const grain = (shader) => {
  shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position;");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vAt;\nfloat speck(vec3 p) { p = fract(floor(p) * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }")
    .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= 0.95 + 0.05 * speck(vAt * 110.0);");
};

export function createKeycap() {
  const { map, print, ready } = printer();
  const cap = new THREE.MeshPhysicalMaterial({ map, roughness: 0.56, clearcoat: 0.12, clearcoatRoughness: 0.5 });
  const plain = new THREE.MeshPhysicalMaterial({ color: CREAM, roughness: 0.7 });
  cap.onBeforeCompile = grain;
  plain.onBeforeCompile = grain;

  const group = new THREE.Group();
  for (const [geometry, material] of [[loft(outside), cap], [loft(hollow, true), plain], [stem(), plain]]) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  let letter = "K";
  print(letter);
  ready.then(() => print(letter)); // again, once the font is here
  return { group, setLetter: (next) => { if (next !== letter) print((letter = next)); } };
}
