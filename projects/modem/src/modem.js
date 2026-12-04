// Props for the modem short: modem, laptop, desk, bit blocks, cable, signal wave, wifi icon, globe, text labels.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { materials } from './materials.js';
import { rng } from './textures.js';

export const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const rbox = (w, h, d, r, mat) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat);

export const BIT_COLOR = 0x47ff8a;   // digital: green
export const WAVE_COLOR = 0xff9a1f;  // analog: orange (reads against the blue sky)

let PM = null;
function pm() {
  if (PM) return PM;
  const M = materials();
  PM = {
    plastic: new THREE.MeshPhysicalMaterial({ color: 0xf4f5f7, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    plasticDark: new THREE.MeshPhysicalMaterial({ color: 0x23262d, roughness: 0.4, clearcoat: 0.4 }),
    port: new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.7 }),
    yellow: new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.5 }),
    alu: new THREE.MeshPhysicalMaterial({ color: 0xc9ccd2, metalness: 1, roughness: 0.3, clearcoat: 0.3 }),
    cable: new THREE.MeshStandardMaterial({ color: 0x2b2d33, roughness: 0.55 }),
    cableWhite: new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.5 }),
    copper: M.copper,
    wood: new THREE.MeshStandardMaterial({ color: 0xc8925e, roughness: 0.55 }),
  };
  return PM;
}

// ---------- glowing text on a canvas ----------
const texCache = new Map();
export function textTexture(text, { size = 256, w = size, font = '700 200px Cap, sans-serif', color = '#fff', bg = null } = {}) {
  const key = [text, size, w, font, color, bg].join('|');
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = size;
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, size); }
  g.fillStyle = color; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, size / 2 + size * 0.04);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  texCache.set(key, t);
  return t;
}

// flat glowing label that always faces the camera (sprite), height h in metres
export function label(text, color = 0xffffff, h = 0.08, aspect = 3) {
  const t = textTexture(text, { size: 128, w: 128 * aspect, font: '700 100px Cap, sans-serif' });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: new THREE.Color(color).multiplyScalar(1.6), transparent: true, depthWrite: false, toneMapped: false }));
  s.scale.set(h * aspect, h, 1);
  return s;
}

// ---------- modem: front faces +z, sits on y=0. .leds, .setLeds(t, on), .backPort (local) ----------
export function modem({ color = 'white' } = {}) {
  const P = pm();
  const g = new THREE.Group();
  const body = color === 'white' ? P.plastic : P.plasticDark;
  const W = 0.30, H = 0.06, D = 0.21;
  const shell = rbox(W, H, D, 0.018, body); shell.position.y = H / 2 + 0.008; g.add(shell);
  g.body = shell;
  // feet
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.008, 16), P.port);
    f.position.set(sx * 0.11, 0.004, sz * 0.07); g.add(f);
  }
  // front: dark strip with LEDs
  const strip = rbox(0.2, 0.014, 0.004, 0.003, P.plasticDark); strip.position.set(0, H / 2 + 0.008, D / 2 + 0.001); g.add(strip);
  g.leds = [];
  for (let i = 0; i < 5; i++) {
    const m = new THREE.MeshStandardMaterial({ color: 0x0a1a10, emissive: new THREE.Color(BIT_COLOR), emissiveIntensity: 0, roughness: 0.3 });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 16, 10), m);
    led.scale.z = 0.5; led.position.set(-0.07 + i * 0.035, H / 2 + 0.008, D / 2 + 0.004); g.add(led); g.leds.push(led);
  }
  // top vents
  for (let i = 0; i < 9; i++) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.002, 0.005), P.port);
    v.position.set(0.02, H + 0.0085, -0.06 + i * 0.012); g.add(v);
  }
  // logo dot
  const logo = new THREE.Mesh(new THREE.CircleGeometry(0.008, 24), P.alu); logo.rotation.x = -Math.PI / 2; logo.position.set(-0.11, H + 0.0085, 0.07); g.add(logo);
  // antennas (hinged at the back)
  g.antennas = [];
  for (const sx of [-1, 1]) {
    const hinge = new THREE.Group(); hinge.position.set(sx * 0.12, H * 0.7, -D / 2 - 0.006); g.add(hinge);
    const hc = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.024, 16), body); hc.rotation.z = Math.PI / 2; hinge.add(hc);
    const rod = rbox(0.018, 0.2, 0.01, 0.004, body); rod.position.y = 0.1; hinge.add(rod);
    hinge.rotation.set(-0.12, 0, -sx * 0.18); g.antennas.push(hinge);
  }
  // back ports
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.014, 0.004), i === 0 ? P.yellow : P.port);
    p.position.set(-0.08 + i * 0.03, H / 2 + 0.004, -D / 2 - 0.001); g.add(p);
  }
  const pw = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 16), P.port);
  pw.rotation.x = Math.PI / 2; pw.position.set(0.1, H / 2 + 0.004, -D / 2 - 0.001); g.add(pw);
  g.powerPort = new THREE.Vector3(0.1, H / 2 + 0.004, -D / 2 - 0.002);
  g.linePort = new THREE.Vector3(-0.08, H / 2 + 0.004, -D / 2 - 0.002);
  // blinking: deterministic pattern from t; on = 0..1 master
  g.setLeds = (t, on = 1, busy = 1) => {
    g.leds.forEach((l, i) => {
      const blink = i === 0 ? 1 : (Math.sin(t * (9 + i * 3.7) + i * 1.9) > -0.2 + 0.8 * (1 - busy) ? 1 : 0.25);
      l.material.emissiveIntensity = on * blink * 3.0;
    });
  };
  g.setLeds(0, 1);
  return shadow(g);
}

// ---------- laptop: hinge along x at z=-0.11, screen faces +z. .screen (mesh) ----------
export function laptop(screenText = '') {
  const P = pm();
  const g = new THREE.Group();
  const base = rbox(0.34, 0.016, 0.23, 0.006, P.alu); base.position.y = 0.008; g.add(base);
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.002, 0.1), P.plasticDark); kb.position.set(0, 0.0165, -0.03); g.add(kb);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.001, 0.06), new THREE.MeshPhysicalMaterial({ color: 0xb8bcc2, metalness: 1, roughness: 0.45 }));
  pad.position.set(0, 0.0165, 0.065); g.add(pad);
  const lid = new THREE.Group(); lid.position.set(0, 0.016, -0.112); lid.rotation.x = -0.28; g.add(lid);
  const back = rbox(0.34, 0.23, 0.008, 0.006, P.alu); back.position.set(0, 0.115, 0); lid.add(back);
  const sm = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  sm.map = screenTex(screenText);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.195), sm); scr.position.set(0, 0.118, 0.0045); lid.add(scr);
  g.screen = scr; g.lid = lid;
  return shadow(g);
}
function screenTex(text) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 322;
  const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 322); gr.addColorStop(0, '#1b3d73'); gr.addColorStop(1, '#0e2140');
  x.fillStyle = gr; x.fillRect(0, 0, 512, 322);
  const r = rng(4);
  x.font = '700 22px monospace'; x.fillStyle = 'rgba(80,255,140,0.85)';
  for (let row = 0; row < 12; row++) {
    let s = ''; for (let i = 0; i < 30; i++) s += r() > 0.5 ? '1' : '0';
    x.fillText(s, 26, 34 + row * 24);
  }
  if (text) { x.fillStyle = '#fff'; x.font = '700 64px Cap, sans-serif'; x.textAlign = 'center'; x.fillText(text, 256, 180); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- desk: top at y=0.74 ----------
export function desk(w = 1.3, d = 0.65) {
  const P = pm();
  const g = new THREE.Group();
  const top = rbox(w, 0.04, d, 0.01, P.wood); top.position.y = 0.72; g.add(top);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.7, 0.04), P.plasticDark);
    l.position.set(sx * (w / 2 - 0.06), 0.35, sz * (d / 2 - 0.06)); g.add(l);
  }
  g.topY = 0.74;
  return shadow(g);
}

// ---------- a bit: dark rounded cube with a glowing 0 or 1 ----------
const bitMats = {};
export function bit(v, size = 0.05) {
  if (!bitMats[v]) {
    const t = textTexture(String(v), { size: 128, font: '800 104px Cap, sans-serif' });
    bitMats[v] = new THREE.MeshStandardMaterial({ color: 0x1c2a3f, roughness: 0.35, metalness: 0.1, emissive: new THREE.Color(BIT_COLOR), emissiveMap: t, emissiveIntensity: 2.4 });
  }
  const m = new THREE.Mesh(new RoundedBoxGeometry(size, size, size, 3, size * 0.16), bitMats[v]);
  m.castShadow = true;
  return m;
}
// a fixed pool of bits; .place(i, pos, rot, scale)
export function bitSwarm(n, seed = 1, size = 0.05) {
  const r = rng(seed);
  const g = new THREE.Group();
  g.items = [];
  for (let i = 0; i < n; i++) {
    const b = bit(r() > 0.5 ? 1 : 0, size);
    b.userData = { a: r(), b: r(), c: r(), d: r() };
    g.add(b); g.items.push(b);
  }
  return g;
}

// ---------- cable along a curve; .end (Vector3) .dir (Vector3) ----------
export function cable(points, { r = 0.009, color = 'dark', cutEnd = false } = {}) {
  const P = pm();
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, r, 16, false), color === 'dark' ? P.cable : P.cableWhite);
  g.add(m);
  g.curve = curve;
  g.end = curve.getPoint(1); g.dir = curve.getTangent(1);
  if (cutEnd) { // copper core showing at the end
    const core = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, r * 1.6, 16), P.copper);
    core.position.copy(g.end).addScaledVector(g.dir, r * 0.6);
    core.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), g.dir); g.add(core);
    g.tip = core.position.clone().addScaledVector(g.dir, r * 0.8);
    g.core = core;
  }
  return shadow(g);
}

// ---------- signal wave: glowing tube, rebuilt from a list of points ----------
export function waveTube(color = WAVE_COLOR, r = 0.006) {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.4), toneMapped: false, transparent: true, opacity: 1 }));
  const core = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0c0).multiplyScalar(1.3), toneMapped: false }));
  g.add(outer, core);
  g.set = (pts, op = 1) => {
    if (pts.length < 2) { g.visible = false; return; }
    g.visible = op > 0.001;
    const curve = new THREE.CatmullRomCurve3(pts);
    outer.geometry.dispose(); core.geometry.dispose();
    outer.geometry = new THREE.TubeGeometry(curve, pts.length * 2, r, 8, false);
    core.geometry = new THREE.TubeGeometry(curve, pts.length * 2, r * 0.45, 6, false);
    outer.material.opacity = op;
  };
  return g;
}

// the modulated signal: a list of symbols, each {amp, phase}; y(x) along one axis.
// symbols are laid out every `L` metres; x grows with distance along the wave.
export const SYMBOLS = [
  { bits: '10', amp: 1.0, ph: 0 }, { bits: '01', amp: 0.45, ph: Math.PI },
  { bits: '11', amp: 1.0, ph: Math.PI / 2 }, { bits: '00', amp: 0.45, ph: 0 },
  { bits: '10', amp: 1.0, ph: Math.PI }, { bits: '01', amp: 0.45, ph: Math.PI / 2 },
  { bits: '11', amp: 1.0, ph: 0 }, { bits: '00', amp: 0.45, ph: Math.PI },
];
export function signal(x, L = 0.24, cycles = 2) {
  const n = SYMBOLS.length;
  const i = Math.floor(x / L), f = x / L - i;
  const s = SYMBOLS[((i % n) + n) % n], s2 = SYMBOLS[(((i + 1) % n) + n) % n];
  const blend = f > 0.9 ? (f - 0.9) / 0.1 : 0;   // short smooth hand-over between symbols
  const k = blend * blend * (3 - 2 * blend);
  const w = 2 * Math.PI * cycles * f;
  const ya = s.amp * Math.sin(w + s.ph), yb = s2.amp * Math.sin(w + s2.ph);
  return ya + (yb - ya) * k;
}

// ---------- wifi icon (3 arcs + dot), faces +z, ~0.3 tall. .setLevel(0..1), .setColor ----------
export function wifi(color = 0xffffff) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.5), toneMapped: false, transparent: true });
  g.parts = [];
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 20, 12), mat); g.add(dot); g.parts.push(dot);
  for (let i = 1; i <= 3; i++) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.06 * i, 0.012, 10, 40, Math.PI / 2), mat);
    a.rotation.z = Math.PI / 4; g.add(a); g.parts.push(a);
  }
  g.mat = mat;
  g.setLevel = (lv, op = 1) => { g.parts.forEach((p, i) => { p.visible = lv * 4 > i + 0.01; }); mat.opacity = op; };
  return g;
}

// ---------- glowing globe ("the internet") ----------
export function globe(r = 0.16) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0x2a6fd6, roughness: 0.25, clearcoat: 1, emissive: 0x1a4aa0, emissiveIntensity: 0.6 }));
  g.add(core);
  const lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9fe8ff).multiplyScalar(1.6), toneMapped: false });
  for (let i = -2; i <= 2; i++) {
    const y = i / 3, rr = Math.sqrt(1 - y * y);
    const t = new THREE.Mesh(new THREE.TorusGeometry(r * 1.005 * rr, r * 0.012, 6, 64), lm);
    t.rotation.x = Math.PI / 2; t.position.y = y * r; g.add(t);
  }
  for (let i = 0; i < 6; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(r * 1.005, r * 0.012, 6, 64), lm);
    t.rotation.y = i * Math.PI / 6; g.add(t);
  }
  return shadow(g);
}

// ---------- power plug at the end of a cable (plug points -z, prongs at the tip) ----------
export function plug() {
  const P = pm();
  const g = new THREE.Group();
  const b = rbox(0.022, 0.022, 0.035, 0.005, P.plasticDark); g.add(b);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.014, 12), P.alu);
  pin.rotation.x = Math.PI / 2; pin.position.z = -0.024; g.add(pin);
  return shadow(g);
}
