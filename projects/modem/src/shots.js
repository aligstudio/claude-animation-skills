import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks, rippleOverlay } from './props.js';
import { modem, laptop, desk, bitSwarm, cable, waveTube, signal, SYMBOLS, wifi, globe, plug, label, textTexture, BIT_COLOR, WAVE_COLOR } from './modem.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, ikArm } from './anim.js';

export const DURATION = 39.79;

// [start, text, end?]  (from audio/vo.words.json via captions.py)
export const CAPTIONS = [
  [0.03, 'Evindeki modemin'], [1.17, 'fişini çekersen'], [2.54, 'bütün cihazların'], [3.68, 'internetten bir anda'],
  [5.10, 'kopar'], [5.89, 'Çoğu insan'], [6.84, 'interneti modemin'], [7.94, 'ürettiğini sanır'],
  [9.21, 'Ama modem aslında'], [10.25, 'bir tercümandır'], [11.49, 'Bilgisayarın'], [12.30, 'sadece sıfır'],
  [13.17, 've birlerle konuşur'], [14.68, 'Oysa kablo'], [15.35, 'bu sayıları'], [16.08, 'taşıyamaz'],
  [16.93, 'sadece dalga taşır'], [18.41, 'Modem her bit'], [19.31, 'grubunu dalgaya'], [20.24, 'çevirir'],
  [21.00, 'Buna modülasyon'], [21.93, 'denir'], [22.55, 'Dalganın boyu'], [23.40, 've zamanlaması'],
  [24.27, 'değişir'], [24.98, 'her değişim birkaç'], [26.26, 'bit taşır'], [27.15, 'Karşıdaki modem'],
  [28.15, 'dalgayı dinler'], [29.05, 've yeniden'], [29.74, 'bitlere çevirir'], [31.04, 'Modem adı da'],
  [31.92, 'buradan gelir'], [33.05, 'modülatör'], [33.84, 'demodülatör'], [34.78, 'Yani internet'],
  [35.72, 'modemin içinde'], [36.78, 'değil'], [37.41, 'Modem sadece dili'], [38.70, 'çevirir', 39.59],
];
// [fadeInStart, fullStart, fullEnd, fadeOutEnd] to black: the "Ama" turn
export const FADES = [[8.98, 9.12, 9.2, 9.36]];

const TOP = 0.74; // desk top
function idle(t, k = 1) { return Math.sin(t * 1.6) * 0.012 * k; }
const STAND = {
  lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0],
  lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07],
};
function standPose(h, t, extra = {}) {
  const p = { ...STAND, ...extra };
  p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0];
  h.setPose(p);
}
function handsOnHips(h) {
  for (const [s, k] of [[1, 'l'], [-1, 'r']]) {
    h.root.updateMatrixWorld(true);
    const T = h.root.localToWorld(V(s * 0.21, 0.98, 0.03));
    const P = h.root.localToWorld(V(s * 0.75, 1.15, -0.25));
    const hint = h.root.localToWorld(V(-s, 0, 0)).sub(h.root.getWorldPosition(V(0, 0, 0)));
    ikArm(h, k, T, P, hint);
  }
}
const frac = x => x - Math.floor(x);
const dofAt = (c, p, aperture = 0.004, maxblur = 0.008) => ({ focus: c.position.distanceTo(p), aperture, maxblur });

// a desk with a modem (and optionally a laptop)
function deskSet(scene, { withLaptop = true, modemX = 0.32, laptopX = -0.2 } = {}) {
  const d = desk(); scene.add(d);
  const m = modem(); m.position.set(modemX, TOP, -0.05); m.rotation.y = -0.35; scene.add(m);
  let lp = null;
  if (withLaptop) { lp = laptop(); lp.position.set(laptopX, TOP, 0.02); lp.rotation.y = 0.15; scene.add(lp); }
  return { d, m, lp };
}

// ============ A: the plug comes out, the lights die ============
function shotA({ makeStage }) {
  const scene = makeStage({ shadowSize: 1.2, sunDir: [-2, 6, 4] });
  const d = desk(); scene.add(d);
  const m = modem(); m.position.set(0, TOP, 0); m.rotation.y = 0.5; scene.add(m);
  // plug lives in the modem's frame: pins point +z (into the back port)
  const pl = new THREE.Group(); m.add(pl);
  const pg = plug(); pg.rotation.y = Math.PI; pl.add(pg);
  const cb = cable([[0, 0, -0.017], [0, 0, -0.12], [0.02, -0.01, -0.3], [0.05, -0.03, -0.6]], { r: 0.0055 });
  pl.add(cb);
  const sp = sparks(40, { speed: 0.5, spread: 1.2, gravity: -2.5, life: 0.45, size: 0.006, seed: 7, dir: V(0, 0.4, -1) });
  m.add(sp); sp.position.copy(m.powerPort);
  const c = cam(34);
  const TP = 0.95; // the yank
  return {
    scene, camera: c,
    update(t) {
      const pull = easeIn(range(t, TP, TP + 0.22));
      const rest = m.powerPort.clone().add(V(0, 0, -0.03));
      pl.position.copy(rest).add(V(0.02 * pull, 0.05 * pull, -0.32 * pull));
      pl.rotation.set(-0.5 * pull, 0.25 * pull, 0);
      sp.update(t - TP - 0.06);
      // lights: on, flicker, off
      const on = t < 1.5 ? 1 : t < 1.75 ? (Math.sin(t * 90) > 0 ? 0.7 : 0.05) : 0;
      m.setLeds(t, on);
      let dof;
      if (t < 1.45) { // behind the modem, on the plug
        const k = easeInOut(range(t, 0, 1.45));
        const s = shake(t, t > TP ? 2.2 : 0.6, 2);
        const tgt = m.localToWorld(m.powerPort.clone());
        place(c, [lerp(-0.42, -0.36, k) + s[0], TOP + lerp(0.2, 0.17, k) + s[1], lerp(-0.42, -0.36, k)], [tgt.x + 0.03, tgt.y + 0.01, tgt.z]);
        c.fov = 34;
        dof = dofAt(c, tgt, 0.03, 0.014);
      } else { // front: the LEDs go dark
        const k = easeOut(range(t, 1.45, 2.6));
        const tgt = m.localToWorld(V(0, 0.03, 0.1));
        place(c, [tgt.x + lerp(0.36, 0.32, k), TOP + 0.14, tgt.z + lerp(0.6, 0.52, k)], [tgt.x - 0.01, tgt.y + 0.025, tgt.z]);
        c.fov = 34;
        dof = dofAt(c, tgt, 0.03, 0.012);
      }
      return { dof, bloom: 0.8 };
    },
  };
}

// ============ B: wifi icon dies, he is shocked ============
function shotB({ makeStage }) {
  const scene = makeStage({ shadowSize: 2.5 });
  const { m, lp } = deskSet(scene);
  const man = makeHuman('casual'); man.root.position.set(-0.1, 0, -0.62); scene.add(man.root);
  const wf = wifi(); wf.position.set(-0.05, 1.95, -0.3); scene.add(wf);
  const xg = glowSprite(0xff3040, 0.5); xg.position.copy(wf.position); scene.add(xg);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      m.setLeds(t, 0);
      // arcs drop out one by one, then the icon goes red
      const lv = 1 - range(t, 0.2, 1.0);
      const red = smooth(range(t, 1.0, 1.2));
      wf.setLevel(Math.max(0.25, lv), 1);
      wf.mat.color.setRGB(lerp(1.5, 1.9, red), lerp(1.5, 0.2, red), lerp(1.5, 0.25, red));
      const pop = 1 + 0.25 * Math.sin(range(t, 1.0, 1.4) * Math.PI);
      wf.scale.setScalar(pop);
      xg.material.opacity = 0.45 * red; xg.scale.setScalar(0.35 + 0.1 * red);
      const shock = smooth(range(t, 1.05, 1.45));
      standPose(man, t, {
        spine: [-0.06 * shock, 0, 0], neck: [lerp(0.35, -0.1, shock), 0, 0], head: [lerp(0.15, -0.12, shock), 0, 0],
        lSh: [lerp(0.05, -0.9, shock), 0, lerp(0.16, 0.55, shock)], rSh: [lerp(0.05, -0.9, shock), 0, lerp(-0.16, -0.55, shock)],
        lEl: [lerp(-0.25, -1.3, shock), 0, 0], rEl: [lerp(-0.25, -1.3, shock), 0, 0],
      });
      man.setMouth(0.9 * shock);
      const k = easeInOut(range(t, 0, 3.4));
      const s = shake(t, 0.6 + 1.5 * shock * Math.exp(-(t - 1.1) * 2), 5);
      place(c, [lerp(0.25, 0.15, k) + s[0], lerp(1.45, 1.5, k) + s[1], lerp(2.1, 1.75, k)], [-0.05, lerp(1.4, 1.5, k), -0.4]);
      return { dof: dofAt(c, V(-0.1, 1.6, -0.55), 0.002, 0.006), bloom: 0.7 };
    },
  };
}

// ============ C: the misconception: a globe "comes out" of the modem ============
function shotC({ makeStage }) {
  const scene = makeStage({ shadowSize: 2.5 });
  const { m } = deskSet(scene, { modemX: 0.1 });
  const man = makeHuman('casual'); man.root.position.set(-0.55, 0, -0.35); man.root.rotation.y = 0.75; scene.add(man.root);
  const gl = globe(0.13); scene.add(gl);
  const halo = glowSprite(0x6fc4ff, 0.6); scene.add(halo);
  const sp = sparks(60, { speed: 0.35, spread: 1.4, gravity: 0.15, life: 1.4, size: 0.01, seed: 12, dir: V(0, 1, 0), color: [0.5, 0.85, 1] });
  scene.add(sp);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      m.setLeds(t, 1);
      const top = m.localToWorld(V(0, 0.07, 0));
      const rise = easeOut(range(t, 0.15, 1.6));
      gl.position.copy(top).add(V(0, 0.05 + 0.32 * rise + 0.015 * Math.sin(t * 2.2), 0));
      gl.scale.setScalar(0.05 + 0.95 * easeOut(range(t, 0.1, 0.8)));
      gl.rotation.y = t * 0.9; gl.rotation.z = 0.35;
      halo.position.copy(gl.position); halo.material.opacity = 0.5 * rise;
      sp.position.copy(top); sp.update(t - 0.2);
      // he points at it, proud
      const pt = smooth(range(t, 0.5, 1.2));
      standPose(man, t, { neck: [-0.15 * pt, 0.1, 0], head: [-0.1 * pt, 0.15, 0] });
      man.root.updateMatrixWorld(true);
      ikArm(man, 'l', man.root.localToWorld(V(lerp(0.25, 0.22, pt), lerp(0.85, 1.45, pt), lerp(0.05, 0.42, pt))), man.root.localToWorld(V(0.6, 0.9, -0.3)), V(0, 0, 1));
      man.j.rSh.rotation.set(0.05, 0, -0.16); man.j.rEl.rotation.set(-0.25, 0, 0);
      handsOnHipsOne(man, 'r');
      man.setMouth(0.35 * pt);
      const k = easeInOut(range(t, 0, 3.4));
      const s = shake(t, 0.5, 8);
      place(c, [lerp(0.5, 0.42, k) + s[0], lerp(1.2, 1.3, k) + s[1], lerp(2.2, 1.95, k)], [-0.15, lerp(1.3, 1.36, k), -0.15]);
      return { dof: dofAt(c, gl.position, 0.0025, 0.007), bloom: 0.9 };
    },
  };
}
function handsOnHipsOne(h, k) {
  const s = k === 'l' ? 1 : -1;
  h.root.updateMatrixWorld(true);
  const T = h.root.localToWorld(V(s * 0.21, 0.98, 0.03));
  const P = h.root.localToWorld(V(s * 0.75, 1.15, -0.25));
  const hint = h.root.localToWorld(V(-s, 0, 0)).sub(h.root.getWorldPosition(V(0, 0, 0)));
  ikArm(h, k, T, P, hint);
}

// ============ D: "but the modem is a translator": bits in, wave out ============
function shotD({ makeStage }) {
  const scene = makeStage({ shadowSize: 1.5 });
  const d = desk(1.6); scene.add(d);
  const m = modem(); m.position.set(0, TOP, 0); scene.add(m);
  const bits = bitSwarm(10, 3, 0.04); scene.add(bits);
  const wv = waveTube(WAVE_COLOR, 0.005); scene.add(wv);
  const lb = label('0 1', BIT_COLOR, 0.07, 2.2); lb.position.set(-0.17, TOP + 0.3, 0); scene.add(lb);
  const lw = label('∿', WAVE_COLOR, 0.12, 1.2); lw.position.set(0.17, TOP + 0.31, 0); scene.add(lw);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      m.setLeds(t, 1);
      const pop = t < 0.5 ? 1 + 0.12 * Math.sin(range(t, 0, 0.5) * Math.PI) : 1;
      m.scale.setScalar(pop);
      // bits slide in from the left and vanish inside
      bits.items.forEach((b, i) => {
        const p = frac(t * 0.55 + i / bits.items.length);
        const x = lerp(-0.75, -0.05, p);
        b.position.set(x, TOP + 0.035 + 0.02 * Math.sin(p * 9 + i), 0.02 * Math.sin(i * 3.1));
        b.rotation.set(t * 2 + i, t * 1.3 + i * 2, 0);
        b.visible = x < -0.12;
        b.scale.setScalar(x > -0.2 ? range(x, -0.12, -0.2) : 1);
      });
      // wave out to the right
      const pts = [];
      const len = 0.8 * easeOut(range(t, 0.1, 1.2));
      for (let i = 0; i <= 80; i++) {
        const u = i / 80 * len;
        pts.push(V(0.16 + u, TOP + 0.035 + 0.028 * signal(t * 0.5 - u, 0.16, 1.5), 0));
      }
      wv.set(pts);
      lb.material.opacity = lw.material.opacity = smooth(range(t, 0.4, 0.9));
      const k = easeInOut(range(t, 0, 2.3));
      place(c, [lerp(-0.12, 0.05, k), TOP + lerp(0.34, 0.28, k), lerp(1.7, 1.5, k)], [0, TOP + 0.15, 0]);
      return { dof: dofAt(c, V(0, TOP + 0.05, 0), 0.003, 0.008), bloom: 0.9 };
    },
  };
}

// ============ E: the laptop only speaks 0 and 1 ============
function shotE({ makeStage }) {
  const scene = makeStage({ shadowSize: 1.5 });
  const d = desk(); scene.add(d);
  const lp = laptop(); lp.position.set(0, TOP, 0); scene.add(lp);
  const bits = bitSwarm(26, 5, 0.035); scene.add(bits);
  const glow = glowSprite(0x6cff9e, 0.5); scene.add(glow);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      lp.updateMatrixWorld(true);
      const scr = lp.screen.getWorldPosition(V(0, 0, 0));
      glow.position.copy(scr).add(V(0, 0, 0.02)); glow.material.opacity = 0.35;
      bits.items.forEach((b, i) => {
        const u = b.userData;
        const p = frac(t * 0.42 + u.a);
        const start = scr.clone().add(V((u.b - 0.5) * 0.22, (u.c - 0.5) * 0.12, 0.01));
        const end = V(lerp(-0.5, 0.5, u.b), TOP + lerp(0.15, 0.6, u.c), 0.9);
        b.position.lerpVectors(start, end, easeIn(p));
        b.rotation.set(t * (1 + u.d * 2) + i, t * 1.5 + u.a * 6, 0);
        b.scale.setScalar(smooth(range(p, 0, 0.12)) * (1 - smooth(range(p, 0.85, 1))));
      });
      const k = easeInOut(range(t, 0, 3.2));
      const s = shake(t, 0.5, 9);
      place(c, [lerp(-0.25, -0.12, k) + s[0], TOP + lerp(0.32, 0.26, k) + s[1], lerp(0.95, 0.78, k)], [0, TOP + 0.13, -0.05]);
      return { dof: dofAt(c, scr, 0.004, 0.01), bloom: 0.9 };
    },
  };
}

// ============ F: the cable can't carry numbers, only a wave ============
function shotF({ makeStage }) {
  const scene = makeStage({ shadowSize: 1.2, sunDir: [-2, 6, 5] });
  const d = desk(); scene.add(d);
  const R = 0.022;
  const cb = cable([[0.9, TOP + R, -0.25], [0.45, TOP + R, -0.05], [0.12, TOP + R + 0.01, 0], [0.0, TOP + 0.05, 0]], { r: R, cutEnd: true });
  scene.add(cb);
  const tip = cb.tip.clone(), dir = cb.dir.clone();
  // an invisible disc at the tip for the red ripple
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.07, 48), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  disc.position.copy(tip).addScaledVector(dir, 0.001); disc.lookAt(tip.clone().addScaledVector(dir, -1)); disc.castShadow = false; scene.add(disc);
  const rp = rippleOverlay(disc);
  const bits = bitSwarm(7, 9, 0.035); scene.add(bits);
  const wv = waveTube(WAVE_COLOR, 0.0045); scene.add(wv);
  const tipGlow = glowSprite(0x5fd8ff, 0.12); tipGlow.position.copy(tip); scene.add(tipGlow);
  const c = cam(34);
  const HITS = [0.35, 0.75, 1.1, 1.45, 1.8];
  return {
    scene, camera: c,
    update(t) {
      // bits fly at the tip and bounce off
      bits.items.forEach((b, i) => {
        const th = HITS[i] ?? 99, u = b.userData;
        const from = tip.clone().add(V(-0.7, 0.12 * (u.b - 0.5), 0.15 * (u.c - 0.5)));
        const off = V(-0.25 - 0.2 * u.a, 0.35 + 0.2 * u.d, (u.c - 0.5) * 0.6);
        if (t < th) {
          const p = range(t, th - 0.55, th);
          b.position.lerpVectors(from, tip.clone().addScaledVector(dir, -0.025), p);
          b.visible = p > 0;
        } else {
          const dt = t - th;
          b.position.copy(tip).addScaledVector(dir, -0.025).addScaledVector(off, dt).add(V(0, -0.8 * dt * dt, 0));
          b.visible = dt < 1.2;
        }
        b.rotation.set(t * 3 + i, t * 2 + i, (t > th ? (t - th) * 9 : 0));
      });
      let last = -1; for (const h of HITS) if (t >= h) last = h;
      const it = last < 0 ? -1 : t - last;
      const u = rp.material.uniforms;
      u.uCenter.value.set(0, 0, 0);
      u.uAmp.value = it >= 0 && t < 2.2 ? Math.exp(-it * 2.5) : 0;
      u.uRadius.value = it >= 0 ? 0.01 + easeOut(range(it, 0, 0.35)) * 0.06 : 0;
      u.uRings.value = 300; u.uSpot.value = 0.012; u.uSpotAmp.value = 1; u.uTime.value = t;
      // then the wave arrives and slides in
      const TW = 2.25;
      const len = 0.75 * easeOut(range(t, TW, TW + 0.6));
      const pts = [];
      for (let i = 0; i <= 90; i++) {
        const s = i / 90;
        const x = -len * (1 - s) ;
        pts.push(tip.clone().add(V(x - 0.005, 0.012 * signal(t * 0.9 - x, 0.14, 1.5) * (1 - s * 0.6), 0)));
      }
      wv.set(len > 0.005 ? pts : [], 1);
      tipGlow.material.opacity = t > TW ? 0.4 + 0.2 * Math.sin(t * 12) : 0;
      const k = easeInOut(range(t, 0, 3.7));
      const s = shake(t, it >= 0 && it < 0.3 && t < 2.2 ? 1.8 : 0.4, 4);
      place(c, [tip.x + lerp(-0.3, -0.34, k) + s[0], tip.y + lerp(0.12, 0.08, k) + s[1], tip.z + lerp(0.62, 0.5, k)], [tip.x - 0.03, tip.y + 0.02, tip.z]);
      return { dof: dofAt(c, tip, 0.012, 0.012), bloom: 0.9 };
    },
  };
}

// a desk-long rig: laptop - bits - modem - wave on a cable -> ...
function chainSet(scene, { modemColor = 'white', flip = false } = {}) {
  const d = desk(2.6, 0.7); scene.add(d);
  const m = modem({ color: modemColor }); m.position.set(0, TOP, 0); scene.add(m);
  const lp = laptop(); lp.position.set(flip ? 0.85 : -0.85, TOP, -0.05); lp.rotation.y = flip ? -0.5 : 0.5; scene.add(lp);
  const cbPts = flip ? [[-1.3, TOP + 0.008, 0.05], [-0.6, TOP + 0.008, 0.05], [-0.2, TOP + 0.008, -0.05], [-0.05, TOP + 0.034, -0.12]]
    : [[0.05, TOP + 0.034, -0.12], [0.2, TOP + 0.008, -0.05], [0.6, TOP + 0.008, 0.05], [1.3, TOP + 0.008, 0.05]];
  const cb = cable(cbPts, { r: 0.008, color: 'white' }); scene.add(cb);
  return { m, lp, cb };
}
function waveAlongX(x0, x1, y, z, phase, amp, L = 0.2, n = 140) {
  const pts = [];
  const dir = Math.sign(x1 - x0);
  for (let i = 0; i <= n; i++) {
    const x = lerp(x0, x1, i / n);
    pts.push(V(x, y + amp * signal(phase - Math.abs(x - x0), L, 1.5), z));
  }
  return pts;
}

// ============ G: modulation: bits go in, a wave comes out ============
function shotG({ makeStage }) {
  const scene = makeStage({ shadowSize: 2.5 });
  const { m } = chainSet(scene);
  const bits = bitSwarm(14, 21, 0.035); scene.add(bits);
  const wv = waveTube(WAVE_COLOR, 0.006); scene.add(wv);
  const inGlow = glowSprite(BIT_COLOR, 0.12), outGlow = glowSprite(WAVE_COLOR, 0.14); scene.add(inGlow, outGlow);
  const tag = label('MODÜLASYON', 0xffffff, 0.034, 7); tag.position.set(0.38, TOP + 0.25, 0.06); scene.add(tag);
  const c = cam(34);
  const Y = TOP + 0.09, Z = 0.06;
  return {
    scene, camera: c,
    update(t) {
      m.setLeds(t, 1);
      m.position.y = TOP + 0.003 * Math.sin(t * 40) * smooth(range(t, 0.5, 1));
      bits.items.forEach((b, i) => {
        const p = frac(t * 0.3 + i / bits.items.length);
        const x = lerp(-0.72, -0.1, p);
        b.position.set(x, Y - 0.04 + 0.015 * Math.sin(p * 12 + i), Z + 0.012 * Math.sin(i * 2.3));
        b.rotation.set(t * 2 + i, t * 1.2 + i, 0);
        b.scale.setScalar(range(p, 0, 0.08) * (x > -0.22 ? range(x, -0.12, -0.22) : 1));
      });
      inGlow.position.set(-0.16, Y - 0.04, Z); inGlow.material.opacity = 0.5;
      const len = 1.1 * easeOut(range(t, 0.4, 2.2));
      wv.set(len > 0.01 ? waveAlongX(0.17, 0.17 + len, Y - 0.04, Z, t * 0.45, 0.035, 0.2) : []);
      outGlow.position.set(0.17, Y - 0.04, Z); outGlow.material.opacity = len > 0.01 ? 0.5 : 0;
      tag.material.opacity = smooth(range(t, 2.55, 2.9));
      // camera: on the bits, then pans right along with the wave
      const k = easeInOut(range(t, 0.2, 3.6));
      const s = shake(t, 0.4, 13);
      const lx = lerp(-0.42, 0.38, k);
      place(c, [lx + s[0], TOP + 0.3 + s[1], 1.02], [lx, TOP + 0.08, 0]);
      return { dof: dofAt(c, V(lx, TOP + 0.06, Z), 0.0035, 0.008), bloom: 0.9 };
    },
  };
}

// ============ H: height and timing of the wave carry the bits ============
function shotH({ makeStage }) {
  const scene = makeStage({ shadowSize: 2.5 });
  const d = desk(3.2, 0.7); scene.add(d);
  const cb = cable([[-1.5, TOP + 0.008, 0], [1.6, TOP + 0.008, 0]], { r: 0.008, color: 'white' }); scene.add(cb);
  const L = 0.24, AMP = 0.07, Y = TOP + 0.16, Z = 0;
  const wv = waveTube(WAVE_COLOR, 0.009); scene.add(wv);
  const tags = SYMBOLS.map((s, i) => { const l = label(s.bits, BIT_COLOR, 0.055, 1.6); scene.add(l); return l; });
  // dashed guide lines at full and half height
  const guide = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false });
  const guides = [];
  for (const y of [AMP, AMP * 0.45]) for (let i = 0; i < 40; i++) {
    const g = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.0025, 0.0025), guide);
    g.position.set(-1.0 + i * 0.06, Y + y, Z - 0.01); scene.add(g); guides.push(g);
  }
  const c = cam(34);
  const X0 = -0.9;
  return {
    scene, camera: c,
    update(t) {
      // a frozen stretch of signal that draws itself; the symbol grid starts at X0
      const len = 1.9 * easeOut(range(t, 0, 1.4));
      const pts = [];
      for (let i = 0; i <= 220; i++) {
        const x = X0 + len * i / 220;
        pts.push(V(x, Y + AMP * signal(x - X0, L, 1.5), Z));
      }
      wv.set(pts);
      const k = easeInOut(range(t, 0, 4.6));
      const lx = lerp(-0.62, 0.42, k);
      tags.forEach((l, i) => {
        const x = X0 + (i + 0.5) * L;
        const on = smooth(range(t, 1.3, 1.6)) * smooth(range(lx + 0.12 - x, 0, 0.12));
        l.position.set(x, Y + AMP + 0.07 + 0.01 * Math.sin(t * 3 + i), Z);
        l.material.opacity = on; l.scale.set(0.055 * 1.6 * (0.6 + 0.4 * on), 0.055 * (0.6 + 0.4 * on), 1);
      });
      guide.opacity = 0.35 * smooth(range(t, 0.8, 1.4)) * (1 - smooth(range(t, 2.2, 2.6)));
      const s = shake(t, 0.35, 17);
      place(c, [lx + s[0], Y + 0.06 + s[1], 1.05], [lx, Y + 0.02, 0]);
      return { dof: dofAt(c, V(lx, Y, Z), 0.003, 0.007), bloom: 0.9 };
    },
  };
}

// ============ I: the modem on the other side turns the wave back into bits ============
function shotI({ makeStage }) {
  const scene = makeStage({ shadowSize: 2.5 });
  const { m, lp } = chainSet(scene, { modemColor: 'dark', flip: true });
  const bits = bitSwarm(14, 31, 0.035); scene.add(bits);
  const wv = waveTube(WAVE_COLOR, 0.006); scene.add(wv);
  const inGlow = glowSprite(WAVE_COLOR, 0.14), outGlow = glowSprite(BIT_COLOR, 0.12); scene.add(inGlow, outGlow);
  const c = cam(34);
  const Y = TOP + 0.05, Z = 0.06;
  return {
    scene, camera: c,
    update(t) {
      m.setLeds(t, 1);
      wv.set(waveAlongX(-1.25, -0.17, Y, Z, -t * 0.45, 0.035, 0.2).reverse().reverse());
      inGlow.position.set(-0.17, Y, Z); inGlow.material.opacity = 0.5;
      lp.updateMatrixWorld(true);
      const scr = lp.screen.getWorldPosition(V(0, 0, 0));
      const on = range(t, 0.5, 0.8);
      bits.items.forEach((b, i) => {
        const p = frac(t * 0.32 + i / bits.items.length);
        const from = V(0.12, Y, Z), to = scr.clone().add(V(0, 0, 0.03));
        b.position.lerpVectors(from, to, p).add(V(0, 0.08 * Math.sin(p * Math.PI) + 0.012 * Math.sin(i * 2.1), 0));
        b.rotation.set(t * 2 + i, t * 1.4 + i, 0);
        b.scale.setScalar(on * range(p, 0, 0.1) * (1 - range(p, 0.85, 1)));
      });
      outGlow.position.set(0.16, Y, Z); outGlow.material.opacity = 0.5 * on;
      const k = easeInOut(range(t, 0, 3.8));
      const lx = lerp(-0.45, 0.45, k);
      const s = shake(t, 0.4, 19);
      place(c, [lx + s[0], TOP + 0.32 + s[1], 1.05], [lx, TOP + 0.1, 0]);
      return { dof: dofAt(c, V(lx, TOP + 0.06, Z), 0.0035, 0.008), bloom: 0.9 };
    },
  };
}

// ============ J: MOdulator + DEModulator = MODEM ============
function word(text, color, h) {
  const c = document.createElement('canvas').getContext('2d');
  c.font = '800 100px Cap, sans-serif';
  const w = Math.ceil(c.measureText(text).width + 24);
  const t = textTexture(text, { size: 128, w, font: '800 100px Cap, sans-serif' });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: new THREE.Color(color), transparent: true, depthWrite: false, toneMapped: false }));
  s.scale.set(h * w / 128, h, 1); s.userData.w = h * w / 128;
  return s;
}
function shotJ({ makeStage }) {
  const scene = makeStage({ shadowSize: 1.5 });
  const d = desk(1.6); scene.add(d);
  const m = modem(); m.position.set(0, TOP, 0); scene.add(m);
  const H = 0.075, Y = TOP + 0.32;
  const mo = word('MO', 0xffffff, H), dem = word('DEM', 0xffffff, H);
  const gap = -0.012;
  mo.position.set(-(mo.userData.w + dem.userData.w) / 2 + mo.userData.w / 2, Y, 0);
  dem.position.set(mo.position.x + mo.userData.w / 2 + gap + dem.userData.w / 2, Y, 0);
  scene.add(mo, dem);
  const s1 = word('modülatör', 0xffffff, 0.03), s2 = word('demodülatör', 0xffffff, 0.03);
  s1.position.set(0, Y - 0.085, 0.02); s2.position.set(0, Y - 0.12, 0.02); scene.add(s1, s2);
  const g1 = glowSprite(BIT_COLOR, 0.3), g2 = glowSprite(WAVE_COLOR, 0.3); scene.add(g1, g2);
  const c = cam(34);
  const T1 = 2.04, T2 = 2.83;
  const green = new THREE.Color(BIT_COLOR).multiplyScalar(1.5), cyan = new THREE.Color(WAVE_COLOR).multiplyScalar(1.5), white = new THREE.Color(1.15, 1.15, 1.15);
  return {
    scene, camera: c,
    update(t) {
      m.setLeds(t, 1);
      const pop = easeOut(range(t, 0.15, 0.55));
      const a = smooth(range(t, T1, T1 + 0.2)), b = smooth(range(t, T2, T2 + 0.2));
      mo.material.opacity = dem.material.opacity = pop;
      mo.material.color.copy(white).lerp(green, a); dem.material.color.copy(white).lerp(cyan, b);
      const bump = (x) => 1 + 0.18 * Math.sin(clamp(x) * Math.PI);
      mo.scale.set(mo.userData.w * bump(range(t, T1, T1 + 0.35)) * (0.6 + 0.4 * pop), H * bump(range(t, T1, T1 + 0.35)) * (0.6 + 0.4 * pop), 1);
      dem.scale.set(dem.userData.w * bump(range(t, T2, T2 + 0.35)) * (0.6 + 0.4 * pop), H * bump(range(t, T2, T2 + 0.35)) * (0.6 + 0.4 * pop), 1);
      s1.material.opacity = a; s2.material.opacity = b;
      s1.material.color.copy(green); s2.material.color.copy(cyan);
      s1.position.y = Y - 0.075 - 0.02 * (1 - a); s2.position.y = Y - 0.115 - 0.02 * (1 - b);
      g1.position.copy(mo.position); g1.material.opacity = 0.35 * a;
      g2.position.copy(dem.position); g2.material.opacity = 0.35 * b;
      const k = easeInOut(range(t, 0, 3.8));
      const s = shake(t, 0.4, 23);
      place(c, [s[0], TOP + lerp(0.22, 0.25, k) + s[1], lerp(1.25, 1.05, k)], [0, TOP + 0.2, 0]);
      return { dof: dofAt(c, V(0, TOP + 0.2, 0), 0.002, 0.006), bloom: 0.8 };
    },
  };
}

// ============ K: payoff: wifi back, he is happy ============
function shotK({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 });
  const { m, lp } = deskSet(scene);
  const man = makeHuman('casual'); man.root.position.set(-0.1, 0, -0.62); scene.add(man.root);
  const wf = wifi(); wf.position.set(-0.05, 1.95, -0.3); scene.add(wf);
  const wg = glowSprite(0x7fffb0, 0.5); wg.position.copy(wf.position); scene.add(wg);
  const bits = bitSwarm(8, 41, 0.03); scene.add(bits);
  const wv = waveTube(WAVE_COLOR, 0.004); scene.add(wv);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      m.setLeds(t, 1);
      const lv = range(t, 0.1, 0.9);
      wf.setLevel(Math.max(0.25, lv));
      const g = smooth(range(t, 0.8, 1.1));
      wf.mat.color.setRGB(lerp(1.5, 0.5, g), 1.9, lerp(1.5, 0.9, g));
      wf.scale.setScalar(1 + 0.2 * Math.sin(range(t, 0.85, 1.25) * Math.PI));
      wg.material.opacity = 0.4 * g;
      // traffic between modem and laptop: wave half, bits half
      m.updateMatrixWorld(true); lp.updateMatrixWorld(true);
      const A = m.localToWorld(V(-0.15, 0.035, 0.02)), B = lp.localToWorld(V(0.17, 0.03, 0.02));
      bits.items.forEach((b, i) => {
        const p = frac(t * 0.5 + i / bits.items.length);
        b.position.lerpVectors(A, B, p).add(V(0, 0.05 * Math.sin(p * Math.PI), 0));
        b.rotation.set(t * 2 + i, t + i, 0);
        b.scale.setScalar(range(p, 0, 0.1) * (1 - range(p, 0.9, 1)));
      });
      const happy = smooth(range(t, 1.0, 1.6));
      standPose(man, t, { neck: [lerp(0.3, -0.05, happy), 0, 0], head: [lerp(0.15, -0.05, happy), 0.1 * Math.sin(t * 2) * happy, 0], drop: -0.01 * Math.sin(t * 3) });
      handsOnHips(man);
      man.setMouth(0.3 * happy);
      const k = easeInOut(range(t, 0, 5));
      const s = shake(t, 0.4, 29);
      place(c, [lerp(0.15, 0.3, k) + s[0], lerp(1.5, 1.6, k) + s[1], lerp(1.55, 2.3, k)], [-0.05, lerp(1.45, 1.35, k), -0.4]);
      return { dof: dofAt(c, V(-0.1, 1.5, -0.5), 0.0015, 0.005), bloom: 0.75 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 2.54, build: shotA },
  { start: 2.54, end: 5.87, build: shotB },
  { start: 5.87, end: 9.18, build: shotC },
  { start: 9.18, end: 11.46, build: shotD },
  { start: 11.46, end: 14.65, build: shotE },
  { start: 14.65, end: 18.38, build: shotF },
  { start: 18.38, end: 22.52, build: shotG },
  { start: 22.52, end: 27.12, build: shotH },
  { start: 27.12, end: 31.01, build: shotI },
  { start: 31.01, end: 34.75, build: shotJ },
  { start: 34.75, end: DURATION + 1, build: shotK },
];
