import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { textures, tiled } from './textures.ts';

/**
 * Procedurally builds a stylised 3D plumber in a dynamic running pose:
 * beanie, round glasses, moustache, black tee, blue overalls, tool belt,
 * work gloves, boots — and a plunger raised like a trusty sidekick.
 *
 * Materials are physically based with procedural fabric, knit and leather
 * maps plus a soft sheen, for a modern animated-film look.
 *
 * Y is up, the character faces +Z, and its feet rest on y = 0.
 */

const C = {
  skin: 0xf2c4a0,
  stubble: 0xd9a787,
  hair: 0x7a4a26,
  beanie: 0x2d3036,
  shirt: 0x26292f,
  denim: 0x2c62c4,
  denimDark: 0x24509f,
  denimLight: 0x6c95dc,
  brass: 0xd7a93a,
  glove: 0xcf9b49,
  boot: 0xc98a3e,
  sole: 0x5b3a1f,
  belt: 0x6b4423,
  pouch: 0xc79552,
  steel: 0xb9bec6,
  wrench: 0xc8312b,
  wood: 0xb06f38,
  rubber: 0xd8262c,
  white: 0xfaf7f2,
  pupil: 0x2b1d14,
  iris: 0x5a3a22,
  lash: 0x3a2414,
  blush: 0xf08a7c,
  stitch: 0xe8a640,
  mouth: 0x4a1216,
  tongue: 0xe0606a,
  frame: 0xb39a6a,
  torch: 0xf1c232,
};

type Finish = 'denim' | 'knit' | 'jersey' | 'suede' | 'leather' | 'skin' | 'hair' | 'rubber';
const FINISH = new Map<number, Finish>([
  [C.denim, 'denim'],
  [C.denimDark, 'denim'],
  [C.denimLight, 'denim'],
  [C.beanie, 'knit'],
  [C.shirt, 'jersey'],
  [C.glove, 'suede'],
  [C.boot, 'leather'],
  [C.belt, 'leather'],
  [C.pouch, 'leather'],
  [C.skin, 'skin'],
  [C.stubble, 'skin'],
  [C.hair, 'hair'],
  [C.sole, 'rubber'],
]);

const tint = (hex: number, toward: number, t: number) => new THREE.Color(hex).lerp(new THREE.Color(toward), t);

function applyFinish(m: THREE.MeshPhysicalMaterial, finish: Finish | undefined, color: number) {
  switch (finish) {
    case 'denim':
      m.map = tiled(textures.denimColor(), 3);
      m.normalMap = tiled(textures.denimNormal(), 3);
      m.normalScale.set(0.55, 0.55);
      m.roughness = 0.82;
      m.sheen = 0.25;
      m.sheenRoughness = 0.45;
      m.sheenColor = tint(color, 0xffffff, 0.45);
      break;
    case 'knit':
      m.normalMap = tiled(textures.knitNormal(), 2);
      m.normalScale.set(0.9, 0.9);
      m.roughness = 0.9;
      m.sheen = 0.5;
      m.sheenRoughness = 0.55;
      m.sheenColor = new THREE.Color(0x707784);
      break;
    case 'jersey':
      m.normalMap = tiled(textures.jerseyNormal(), 3);
      m.normalScale.set(0.35, 0.35);
      m.roughness = 0.85;
      m.sheen = 0.4;
      m.sheenRoughness = 0.5;
      m.sheenColor = new THREE.Color(0x5d6470);
      break;
    case 'suede':
      m.normalMap = tiled(textures.suedeNormal(), 2);
      m.normalScale.set(0.5, 0.5);
      m.roughness = 0.75;
      m.sheen = 0.35;
      m.sheenRoughness = 0.5;
      m.sheenColor = tint(color, 0xfff1d0, 0.5);
      break;
    case 'leather':
      m.normalMap = tiled(textures.leatherNormal(), 2);
      m.normalScale.set(0.45, 0.45);
      m.roughness = 0.5;
      m.clearcoat = 0.35;
      m.clearcoatRoughness = 0.45;
      break;
    case 'skin':
      m.roughness = 0.5;
      m.specularIntensity = 0.5;
      m.sheen = 0.15;
      m.sheenRoughness = 0.5;
      m.sheenColor = new THREE.Color(0xffc7b0);
      break;
    case 'hair':
      m.roughness = 0.65;
      m.sheen = 0.35;
      m.sheenRoughness = 0.4;
      m.sheenColor = new THREE.Color(0xc48a52);
      break;
    case 'rubber':
      m.roughness = 0.7;
      break;
  }
}

const matCache = new Map<string, THREE.MeshPhysicalMaterial>();
function mat(color: number, roughness = 0.65, metalness = 0, name?: string) {
  const key = `${color}-${roughness}-${metalness}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshPhysicalMaterial({ color, roughness, metalness });
    applyFinish(m, FINISH.get(color), color);
    if (name) m.name = name;
    matCache.set(key, m);
  }
  return m;
}

/** Denim panel with contrast top-stitching baked into its colour map. */
function stitchedDenim(key: string, color: number, margin: number, aspect: number) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff });
  applyFinish(m, 'denim', color);
  m.map = textures.stitchedPanel(key, color, C.stitch, margin, aspect);
  m.name = `Denim-${key}`;
  return m;
}

function mesh(
  geo: THREE.BufferGeometry,
  material: THREE.Material,
  parent: THREE.Object3D,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1],
  name?: string,
) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.scale.set(...scale);
  m.castShadow = true;
  m.receiveShadow = true;
  if (name) m.name = name;
  parent.add(m);
  return m;
}

function group(parent: THREE.Object3D, pos: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0], name?: string) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.set(...rot);
  if (name) g.name = name;
  parent.add(g);
  return g;
}

const sphere = (r: number, w = 40, h = 28) => new THREE.SphereGeometry(r, w, h);
const capsule = (r: number, len: number) => new THREE.CapsuleGeometry(r, len, 10, 24);
const cyl = (rt: number, rb: number, h: number, s = 32) => new THREE.CylinderGeometry(rt, rb, h, s);

/* ------------------------------------------------------------------ head */

function buildHead(parent: THREE.Object3D) {
  const head = group(parent, [0, 0, 0], [0, 0, 0], 'Head');
  const R = 0.46;

  // skull + face
  mesh(sphere(R, 56, 40), mat(C.skin, 0.55), head, [0, 0, 0], [0, 0, 0], [1, 1.02, 0.96], 'Skull');

  // stubble shadow on the jaw (partial shell over the lower face)
  mesh(
    new THREE.SphereGeometry(R + 0.004, 48, 24, Math.PI / 2 - 1.05, 2.1, 1.95, 0.8),
    mat(C.stubble, 0.9),
    head,
    [0, 0, 0],
    [0, 0, 0],
    [1, 1.02, 0.96],
    'Stubble',
  );

  // ears
  for (const s of [-1, 1]) {
    mesh(sphere(0.1), mat(C.skin, 0.55), head, [s * 0.44, -0.02, -0.02], [0, 0, 0], [0.45, 1, 0.75], 'Ear');
    mesh(sphere(0.05), mat(C.stubble, 0.7), head, [s * 0.465, -0.02, 0.0], [0, 0, 0], [0.3, 0.8, 0.6]);
  }

  // tufts of hair peeking out under the beanie, from ear to ear around the back
  const hair = mat(C.hair, 0.85);
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.05 + (i / 10) * Math.PI * 0.9; // 0..π sweeps side→back→side
    const x = Math.cos(a) * 0.43;
    const z = -Math.sin(a) * 0.41 - 0.02;
    mesh(sphere(0.085, 20, 14), hair, head, [x, 0.12 + (i % 2) * 0.02, z], [0, 0, 0], [1, 0.8, 0.8], 'Hair');
  }
  // short hair covering the back of the head
  mesh(
    new THREE.SphereGeometry(R + 0.008, 48, 20, Math.PI + 0.25, Math.PI - 0.5, 0.9, 1.15),
    hair,
    head,
    [0, 0, 0],
    [0, 0, 0],
    [1, 1.02, 0.96],
    'HairBack',
  );
  // soft nape hairline
  for (let i = 0; i <= 9; i++) {
    const phi = Math.PI + 0.3 + (i / 9) * (Math.PI - 0.6);
    const th = 2.03;
    const x = -R * Math.cos(phi) * Math.sin(th);
    const z = R * Math.sin(phi) * Math.sin(th) * 0.96;
    mesh(sphere(0.05, 16, 12), hair, head, [x, R * Math.cos(th) * 1.02, z], [0, 0, 0], [1.2, 0.8, 0.6]);
  }
  // sideburns
  for (const s of [-1, 1]) {
    mesh(capsule(0.04, 0.12), mat(C.hair, 0.85), head, [s * 0.43, 0.06, 0.07], [0.1, 0, s * -0.08], [0.55, 0.9, 1]);
  }

  // eyes: relaxed, smiling lids for a confident, friendly look
  for (const s of [-1, 1]) {
    const eye = group(head, [s * 0.15, 0.06, 0.39], [0, 0, 0], 'Eye');
    const eyeScale: [number, number, number] = [1, 1.1, 0.6];
    mesh(sphere(0.078), mat(C.white, 0.25), eye, [0, 0, 0], [0, 0, 0], eyeScale, 'EyeWhite');
    mesh(sphere(0.042), mat(C.iris, 0.2), eye, [0.006, -0.008, 0.035], [0, 0, 0], [1, 1.1, 0.55], 'Iris');
    mesh(sphere(0.026), mat(C.pupil, 0.15), eye, [0.006, -0.008, 0.043], [0, 0, 0], [1, 1.1, 0.5], 'Pupil');
    mesh(sphere(0.011), mat(C.white, 0.05), eye, [0.018, 0.008, 0.052], [0, 0, 0], [1, 1, 0.5], 'Catchlight');
    // upper lid, lowered a touch (calm, self-assured)
    const lid = group(eye, [0, 0, 0], [0.05, 0, 0], 'UpperLid');
    mesh(new THREE.SphereGeometry(0.084, 32, 12, 0, Math.PI * 2, 0, 0.95), mat(C.skin, 0.5), lid, [0, 0, 0], [0, 0, 0], eyeScale);
    mesh(new THREE.TorusGeometry(0.084 * Math.sin(0.95), 0.008, 8, 40), mat(C.lash, 0.6), lid, [0, 0.084 * Math.cos(0.95) * 1.1, 0], [Math.PI / 2, 0, 0], [1, 0.6, 1], 'LashLine');
    // lower lid pushed up by the smile
    const lower = group(eye, [0, 0, 0], [-0.62, 0, 0], 'LowerLid');
    mesh(new THREE.SphereGeometry(0.084, 32, 12, 0, Math.PI * 2, Math.PI - 0.95, 0.95), mat(C.skin, 0.5), lower, [0, 0, 0], [0, 0, 0], eyeScale);
    // arched brows; the left one cocked a little higher
    const lift = s > 0 ? 0.025 : 0;
    const brow = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.085, 0.235 + lift * 0.4, 0.44),
      new THREE.Vector3(s * 0.14, 0.262 + lift, 0.43),
      new THREE.Vector3(s * 0.205, 0.255 + lift, 0.405),
      new THREE.Vector3(s * 0.255, 0.22 + lift * 0.6, 0.37),
    ]);
    const browMesh = mesh(new THREE.TubeGeometry(brow, 24, 0.024, 12), mat(C.hair, 0.65), head, [0, 0, 0], [0, 0, 0], [1, 1, 1], 'Brow');
    browMesh.scale.set(1, 1.15, 1);
    for (const t of [0, 1]) {
      const p = brow.getPoint(t);
      mesh(sphere(0.024, 16, 12), mat(C.hair, 0.65), head, [p.x, p.y * 1.15, p.z]);
    }
    // round cheeks lifted by the grin, with a soft blush
    mesh(sphere(0.11), mat(C.skin, 0.5), head, [s * 0.21, -0.1, 0.33], [0, 0, 0], [1, 0.8, 0.75], 'Cheek');
    const blush = new THREE.MeshPhysicalMaterial({ color: C.blush, roughness: 0.6, transparent: true, opacity: 0.35, depthWrite: false });
    mesh(sphere(0.075), blush, head, [s * 0.255, -0.09, 0.38], [0, s * 0.6, 0], [1, 0.6, 0.35], 'Blush').castShadow = false;
  }

  // round wire glasses
  const frame = mat(C.frame, 0.35, 0.8);
  for (const s of [-1, 1]) {
    mesh(new THREE.TorusGeometry(0.115, 0.011, 12, 48), frame, head, [s * 0.16, 0.06, 0.47], [0, s * 0.18, 0], [1, 1, 1], 'GlassesRim');
    // lens
    const lens = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 0.9, transparent: true, opacity: 0.18 });
    mesh(new THREE.CircleGeometry(0.112, 40), lens, head, [s * 0.16, 0.06, 0.468], [0, s * 0.18, 0], [1, 1, 1], 'Lens').castShadow = false;
    // temple arm running back to the ear
    const arm = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.272, 0.075, 0.45),
      new THREE.Vector3(s * 0.38, 0.08, 0.34),
      new THREE.Vector3(s * 0.455, 0.06, 0.12),
      new THREE.Vector3(s * 0.46, 0.0, -0.03),
    ]);
    mesh(new THREE.TubeGeometry(arm, 24, 0.009, 8), frame, head);
  }
  mesh(new THREE.TorusGeometry(0.05, 0.01, 8, 24, Math.PI), frame, head, [0, 0.075, 0.5], [0, 0, 0], [1, 0.6, 1], 'Bridge');

  // nose
  mesh(sphere(0.1), mat(C.skin, 0.5), head, [0, -0.04, 0.47], [0, 0, 0], [0.95, 0.85, 0.9], 'Nose');

  // big handlebar moustache
  const stache = mat(C.hair, 0.9);
  mesh(sphere(0.085), stache, head, [0, -0.135, 0.455], [0, 0, 0], [1.3, 0.75, 0.8], 'Moustache');
  for (const s of [-1, 1]) {
    mesh(capsule(0.07, 0.13), stache, head, [s * 0.12, -0.165, 0.41], [0, s * 0.45, s * 1.05], [1, 1, 0.8]);
    mesh(sphere(0.06), stache, head, [s * 0.22, -0.22, 0.34], [0, 0, 0], [0.9, 1, 0.8]);
  }

  // broad, confident grin: a D-shaped mouth under the moustache, upper teeth showing
  const grin = group(head, [0, -0.205, 0.352], [-0.05, 0, 0.05], 'Grin');
  const mouthMat = new THREE.MeshPhysicalMaterial({ color: C.mouth, roughness: 0.55, side: THREE.DoubleSide });
  mesh(new THREE.SphereGeometry(0.15, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mouthMat, grin, [0, 0, 0], [0, 0, 0], [1.2, 0.72, 0.62], 'Mouth');
  mesh(sphere(0.06), mat(C.tongue, 0.45), grin, [0, -0.085, 0.04], [0.3, 0, 0], [1.3, 0.4, 0.6], 'Tongue');
  mesh(
    new THREE.CylinderGeometry(0.449, 0.445, 0.062, 40, 1, true, -0.25, 0.5),
    mat(C.white, 0.25),
    head,
    [0, -0.236, 0],
    [-0.05, 0, 0.05],
    [1, 1, 1],
    'Teeth',
  );
  // smile corners
  for (const s of [-1, 1]) {
    mesh(capsule(0.012, 0.035), mat(C.stubble, 0.6), head, [s * 0.19, -0.2 + s * 0.008, 0.38], [0, s * 0.5, s * -0.5], [1, 1, 0.8], 'SmileCorner');
  }

  // beanie: dome + ribbed fold-up cuff
  const knit = mat(C.beanie, 0.95);
  const beanie = group(head, [0, 0.07, -0.03], [-0.26, 0, 0], 'Beanie');
  mesh(new THREE.SphereGeometry(0.5, 56, 28, 0, Math.PI * 2, 0, 1.22), knit, beanie, [0, 0, 0], [0, 0, 0], [1, 1.05, 1], 'BeanieDome');
  const cuffGeo = new THREE.CylinderGeometry(0.47, 0.5, 0.17, 96, 4, true);
  {
    const p = cuffGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const a = Math.atan2(z, x);
      const k = 1 + 0.018 * Math.cos(a * 48);
      p.setXYZ(i, x * k, p.getY(i), z * k);
    }
    cuffGeo.computeVertexNormals();
  }
  const cuff = new THREE.Mesh(cuffGeo, knit);
  cuff.material = knit;
  (cuff.material as THREE.Material).side = THREE.DoubleSide;
  cuff.position.set(0, 0.235, 0);
  cuff.castShadow = cuff.receiveShadow = true;
  cuff.name = 'BeanieCuff';
  beanie.add(cuff);
  mesh(new THREE.TorusGeometry(0.505, 0.03, 12, 96), knit, beanie, [0, 0.15, 0], [Math.PI / 2, 0, 0]);
  mesh(new THREE.TorusGeometry(0.47, 0.02, 12, 96), knit, beanie, [0, 0.32, 0], [Math.PI / 2, 0, 0]);
  return head;
}

/* ------------------------------------------------------------------ hands & tools */

function buildFist(parent: THREE.Object3D, side: number) {
  const glove = mat(C.glove, 0.8);
  const hand = group(parent, [0, 0, 0], [0, 0, 0], 'Fist');
  // flared cuff
  mesh(cyl(0.13, 0.105, 0.12), glove, hand, [0, 0.02, 0], [0, 0, 0], [1, 1, 1], 'GloveCuff');
  mesh(new THREE.TorusGeometry(0.128, 0.018, 10, 32), glove, hand, [0, 0.08, 0], [Math.PI / 2, 0, 0]);
  // knuckles
  mesh(sphere(0.135), glove, hand, [0, -0.11, 0.0], [0, 0, 0], [1.0, 0.95, 1.08], 'Palm');
  for (let i = 0; i < 4; i++) {
    mesh(sphere(0.045), glove, hand, [-0.075 + i * 0.05, -0.17, 0.1], [0, 0, 0], [1, 1, 1]);
  }
  // thumb wrapped over the front
  mesh(capsule(0.042, 0.07), glove, hand, [side * 0.075, -0.1, 0.115], [0, 0, side * 1.1], [1, 1, 1], 'Thumb');
  return hand;
}

function buildPlunger(parent: THREE.Object3D) {
  const plunger = group(parent, [0, 0, 0], [0, 0, 0], 'Plunger');
  mesh(cyl(0.032, 0.032, 1.45, 20), mat(C.wood, 0.55), plunger, [0, 0.35, 0], [0, 0, 0], [1, 1, 1], 'Handle');
  mesh(sphere(0.04), mat(C.wood, 0.55), plunger, [0, -0.375, 0]);
  // rubber cup (lathe profile)
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.05, 0.0),
    new THREE.Vector2(0.11, -0.03),
    new THREE.Vector2(0.18, -0.09),
    new THREE.Vector2(0.225, -0.17),
    new THREE.Vector2(0.24, -0.24),
    new THREE.Vector2(0.235, -0.27),
    new THREE.Vector2(0.2, -0.275),
    new THREE.Vector2(0.17, -0.26),
  ];
  const cup = new THREE.LatheGeometry(pts, 64);
  const rubber = new THREE.MeshPhysicalMaterial({ color: C.rubber, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.3, side: THREE.DoubleSide });
  mesh(cup, rubber, plunger, [0, 1.12, 0], [Math.PI, 0, 0], [1, 1, 1], 'Cup');
  mesh(cyl(0.05, 0.06, 0.08), rubber, plunger, [0, 1.09, 0]);
  return plunger;
}

function buildWrench(parent: THREE.Object3D) {
  const w = group(parent, [0, 0, 0], [0, 0, 0], 'Wrench');
  const steel = mat(C.steel, 0.3, 0.9);
  mesh(new THREE.BoxGeometry(0.07, 0.32, 0.04), mat(C.wrench, 0.5), w, [0, -0.08, 0], [0, 0, 0], [1, 1, 1], 'WrenchGrip');
  mesh(new THREE.BoxGeometry(0.05, 0.14, 0.035), steel, w, [0, 0.14, 0]);
  mesh(new THREE.BoxGeometry(0.16, 0.05, 0.045), steel, w, [0.03, 0.23, 0]);
  mesh(new THREE.BoxGeometry(0.1, 0.035, 0.045), steel, w, [0.05, 0.16, 0]);
  mesh(cyl(0.025, 0.025, 0.05, 16), steel, w, [-0.01, 0.19, 0], [0, 0, Math.PI / 2]);
  return w;
}

function buildTorch(parent: THREE.Object3D) {
  const t = group(parent, [0, 0, 0], [0, 0, 0], 'Flashlight');
  mesh(cyl(0.035, 0.035, 0.22, 20), mat(C.torch, 0.4), t, [0, 0, 0]);
  mesh(cyl(0.055, 0.04, 0.08, 20), mat(C.torch, 0.4), t, [0, 0.14, 0]);
  mesh(new THREE.CircleGeometry(0.05, 24), new THREE.MeshStandardMaterial({ color: 0xfff6c8, emissive: 0xfff0a0, emissiveIntensity: 0.6 }), t, [0, 0.181, 0], [-Math.PI / 2, 0, 0]);
  mesh(cyl(0.04, 0.04, 0.02, 20), mat(C.steel, 0.3, 0.9), t, [0, -0.11, 0]);
  return t;
}

/* ------------------------------------------------------------------ limbs */

function buildArm(parent: THREE.Object3D, side: number, pose: { shoulder: [number, number, number]; elbow: number; wrist: [number, number, number] }) {
  const shoulder = group(parent, [side * 0.38, 0.5, 0], pose.shoulder, side < 0 ? 'ArmR' : 'ArmL');
  // t-shirt sleeve
  mesh(sphere(0.14), mat(C.shirt, 0.85), shoulder, [0, -0.02, 0], [0, 0, 0], [1, 1, 1], 'Sleeve');
  mesh(cyl(0.135, 0.13, 0.18), mat(C.shirt, 0.85), shoulder, [0, -0.1, 0]);
  mesh(capsule(0.095, 0.16), mat(C.skin, 0.55), shoulder, [0, -0.2, 0], [0, 0, 0], [1, 1, 1], 'UpperArm');
  const elbow = group(shoulder, [0, -0.3, 0], [pose.elbow, 0, 0]);
  mesh(sphere(0.095), mat(C.skin, 0.55), elbow);
  mesh(capsule(0.09, 0.16), mat(C.skin, 0.55), elbow, [0, -0.12, 0], [0, 0, 0], [1, 1, 1], 'Forearm');
  const wrist = group(elbow, [0, -0.26, 0], pose.wrist);
  const fist = buildFist(wrist, side);
  return { shoulder, elbow, wrist, fist };
}

function buildLeg(parent: THREE.Object3D, side: number, pose: { hip: [number, number, number]; knee: number; ankle: number }) {
  const denim = mat(C.denim, 0.8);
  const hip = group(parent, [side * 0.19, 0, 0], pose.hip, side < 0 ? 'LegR' : 'LegL');
  mesh(capsule(0.155, 0.22), denim, hip, [0, -0.16, 0], [0, 0, 0], [1, 1, 1], 'Thigh');
  const knee = group(hip, [0, -0.34, 0], [pose.knee, 0, 0]);
  mesh(sphere(0.15), denim, knee);
  mesh(cyl(0.15, 0.155, 0.26), denim, knee, [0, -0.13, 0], [0, 0, 0], [1, 1, 1], 'Shin');
  // rolled-up cuff
  mesh(cyl(0.175, 0.175, 0.08, 40), mat(C.denimLight, 0.8), knee, [0, -0.25, 0], [0, 0, 0], [1, 1, 1], 'Cuff');
  mesh(new THREE.TorusGeometry(0.172, 0.022, 10, 40), mat(C.denimLight, 0.8), knee, [0, -0.21, 0], [Math.PI / 2, 0, 0]);

  const ankle = group(knee, [0, -0.3, 0], [pose.ankle, 0, 0]);
  const boot = mat(C.boot, 0.6);
  mesh(cyl(0.14, 0.15, 0.16), boot, ankle, [0, 0.03, 0], [0, 0, 0], [1, 1, 1], 'BootShaft');
  mesh(new THREE.TorusGeometry(0.142, 0.022, 10, 32), mat(C.sole, 0.7), ankle, [0, 0.11, 0], [Math.PI / 2, 0, 0]);
  mesh(sphere(0.16), boot, ankle, [0, -0.06, 0.08], [0, 0, 0], [1, 0.75, 1.55], 'BootToe');
  mesh(sphere(0.12), boot, ankle, [0, -0.06, -0.06], [0, 0, 0], [1.1, 0.8, 1]);
  // chunky sole
  const sole = mesh(cyl(0.165, 0.165, 0.07, 40), mat(C.sole, 0.8), ankle, [0, -0.15, 0.07], [0, 0, 0], [1, 1, 1.6], 'Sole');
  sole.castShadow = true;
  // laces
  for (let i = 0; i < 3; i++) {
    mesh(new THREE.BoxGeometry(0.1, 0.014, 0.02), mat(C.sole, 0.7), ankle, [0, 0.07 - i * 0.05, 0.135 + i * 0.03], [0.4, 0, 0]);
  }
  return { hip, knee, ankle };
}

/* ------------------------------------------------------------------ assembly */

export function buildPlumber(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'Plumber';

  // the whole body leans into the run
  const pelvis = group(root, [0, 0.98, 0], [0.22, -0.35, 0.04], 'Pelvis');

  /* torso */
  const torso = group(pelvis, [0, 0, 0], [0.05, 0.1, 0], 'Torso');
  const denim = mat(C.denim, 0.8);
  mesh(sphere(0.42), denim, torso, [0, 0.08, 0], [0, 0, 0], [1.05, 0.85, 0.88], 'Hips');
  mesh(sphere(0.38), mat(C.shirt, 0.85), torso, [0, 0.42, 0], [0, 0, 0], [1.1, 1.0, 0.85], 'Chest');

  // bib panel hugging the chest
  mesh(
    new THREE.SphereGeometry(0.385, 48, 24, Math.PI / 2 - 0.62, 1.24, 1.05, 1.1),
    stitchedDenim('bib', C.denim, 0.035, 1.25),
    torso,
    [0, 0.42, 0],
    [0, 0, 0],
    [1.1, 1.0, 0.86],
    'Bib',
  );
  mesh(
    new THREE.SphereGeometry(0.39, 32, 16, Math.PI / 2 - 0.3, 0.6, 1.25, 0.45),
    stitchedDenim('pocket', C.denimDark, 0.07, 1.5),
    torso,
    [0, 0.42, 0],
    [0, 0, 0],
    [1.1, 1.0, 0.86],
    'BibPocket',
  );
  // straps over the shoulders
  for (const s of [-1, 1]) {
    // chest ellipsoid: centre y 0.42, radii 0.418 / 0.38 / 0.323
    const x = s * 0.19;
    const k = Math.sqrt(1 - (x / 0.418) ** 2) * 1.06;
    const pts: THREE.Vector3[] = [];
    for (let t = 0.62; t <= Math.PI - 0.25; t += 0.12) {
      pts.push(new THREE.Vector3(x * 0.95, 0.42 + 0.38 * k * Math.sin(t), 0.323 * k * Math.cos(t)));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    mesh(new THREE.TubeGeometry(curve, 48, 0.036, 10), denim, torso, [0, 0, 0], [0, 0, 0], [1, 1, 1], 'Strap');
    // brass buckle + button
    mesh(new RoundedBoxGeometry(0.1, 0.07, 0.03, 3, 0.01), mat(C.brass, 0.3, 0.9), torso, [s * 0.18, 0.62, 0.29], [-0.6, 0, 0], [1, 1, 1], 'Buckle');
    mesh(cyl(0.03, 0.03, 0.02, 20), mat(C.brass, 0.3, 0.9), torso, [s * 0.3, 0.3, 0.29], [Math.PI / 2 - 0.4, 0, s * -0.6]);
  }

  // tool belt
  const beltY = 0.2;
  mesh(new THREE.TorusGeometry(0.44, 0.05, 14, 64), mat(C.belt, 0.7), torso, [0, beltY, 0], [Math.PI / 2, 0, 0], [0.97, 0.82, 1.4], 'ToolBelt');
  mesh(new RoundedBoxGeometry(0.15, 0.12, 0.04, 3, 0.012), mat(C.steel, 0.3, 0.9), torso, [0, beltY, 0.39], [0, 0, 0], [1, 1, 1], 'BeltBuckle');
  mesh(new THREE.BoxGeometry(0.1, 0.07, 0.05), mat(C.belt, 0.7), torso, [0, beltY, 0.395]);

  for (const s of [-1, 1]) {
    const pouch = group(torso, [s * 0.42, 0.08, 0.1], [0, s * 0.6, 0], 'Pouch');
    mesh(new RoundedBoxGeometry(0.2, 0.22, 0.14, 4, 0.03), mat(C.pouch, 0.75), pouch, [0, 0, 0]);
    mesh(new RoundedBoxGeometry(0.215, 0.05, 0.155, 3, 0.015), mat(C.belt, 0.7), pouch, [0, 0.1, 0]);
    if (s < 0) {
      const w = buildWrench(pouch);
      w.position.set(0.02, 0.15, 0.02);
      w.rotation.set(0, 0, 0.15);
    } else {
      const t = buildTorch(pouch);
      t.position.set(0.0, 0.14, 0.02);
      t.rotation.set(0.1, 0, -0.1);
      mesh(new THREE.BoxGeometry(0.03, 0.22, 0.03), mat(C.steel, 0.3, 0.9), pouch, [0.06, 0.13, -0.02], [0, 0, -0.25], [1, 1, 1], 'Screwdriver');
      mesh(cyl(0.025, 0.025, 0.08, 16), mat(C.wrench, 0.5), pouch, [0.08, 0.06, -0.02], [0, 0, -0.25]);
    }
  }

  /* neck + head */
  mesh(cyl(0.12, 0.14, 0.15), mat(C.skin, 0.55), torso, [0, 0.76, 0.02]);
  const neck = group(torso, [0, 0.84, 0.05], [-0.14, 0.55, 0.09], 'Neck');
  const head = buildHead(neck);
  head.position.set(0, 0.4, 0.04);

  /* arms: right arm thrusts the plunger forward and up, left swings back */
  const right = buildArm(torso, -1, { shoulder: [-1.55, 0, -0.35], elbow: -0.9, wrist: [0.15, 0, Math.PI / 2] });
  const left = buildArm(torso, 1, { shoulder: [0.85, 0, 0.45], elbow: -1.05, wrist: [0, 0, 0] });
  void left;

  // aim the plunger forward and up, whatever the arm's joint angles are
  const plunger = buildPlunger(right.wrist);
  plunger.position.set(0, -0.11, 0);
  root.updateMatrixWorld(true);
  const aim = new THREE.Vector3(0.15, 1.0, 0.85).applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.35).normalize();
  const wristWorld = right.wrist.getWorldQuaternion(new THREE.Quaternion());
  plunger.quaternion.copy(wristWorld.invert().multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), aim)));

  /* legs: front knee up, back leg pushing off */
  buildLeg(pelvis, 1, { hip: [-1.2, 0, 0.05], knee: 1.5, ankle: -0.15 });
  buildLeg(pelvis, -1, { hip: [0.55, 0, -0.05], knee: 0.9, ankle: 0.25 });

  // put the lowest point exactly on the ground
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  root.position.y -= box.min.y;
  return root;
}
