// ---------- kahve reel: characters, helpers and the 16 shots ----------
// t = time on the voiceover timeline (s); every beat below is keyed to a word start in audio/words_new.json.
// lt = time since the shot started.

// ---- characters ----
const GUY = { cols: ['#f07a2a', '#f07a2a'], belt: false, hat: 'hair', hairCol: '#3a2a22', deco: hoodieDeco };
const KALDI = { cols: ['#f4ecdc', '#f4ecdc'], belt: false, hat: 'wrap', hatCol: '#f6efe0', wrapBand: '#d8312b', deco: shawlDeco };
const MONK = { cols: ['#7a4a2a', '#7a4a2a'], robe: '#7a4a2a', belt: false, hat: 'hood', hatCol: '#6a3f22', deco: cordDeco, overHead: facialHair, beard: '#d8d1c4' };
const DERV = { cols: ['#f1ead8', '#f1ead8'], robe: '#f1ead8', belt: false, hat: 'turban', capCol: '#3f8a6a', sit: true };
const OTT = { cols: ['#c0392b', '#c0392b'], robe: '#2f6f6a', robeTrim: '#e2b84a', belt: false, hat: 'kavuk', deco: sashDeco('#e2b84a', '#8a2a1e'), overHead: facialHair, stache: '#3a2a22' };
const EURO = { cols: ['#2b2f6b', '#2b2f6b'], hat: 'beret', collar: ruff, overHead: facialHair, beard: '#8a5a2a', beardLen: 1.25 };

// ---- helpers ----
const C = (base, extra) => Object.assign({}, base, extra);
const P = (t, a, d) => clamp((t - a) / d);                     // 0..1 progress from a over d seconds
const pulse = (t, t0, d = .35) => (t >= t0 && t < t0 + d) ? 1 - (t - t0) / d : 0;   // 1 -> 0 after t0
const lerpPt = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const walkLegs = (t, sp = 9, amp = .55) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .7], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .7] });
const walkArms = (t, sp = 9, amp = .6) => ({ L: [.3 - Math.sin(t * sp) * amp, -.3], R: [.3 + Math.sin(t * sp) * amp, -.3] });
const walkBob = (t, sp = 9) => -Math.abs(Math.cos(t * sp)) * .018;
const danceArms = (t, sp = 8, ph = 0) => { const s = Math.sin(t * sp + ph); return { L: [2.25 + s * .45, .55 - s * .35], R: [2.25 - s * .45, .55 + s * .35] }; };
const danceLegs = (t, sp = 8, ph = 0) => { const s = Math.sin(t * sp + ph); return { L: [.22 + Math.max(0, s) * .55, -Math.max(0, s) * 1.0], R: [.22 + Math.max(0, -s) * .55, -Math.max(0, -s) * 1.0] }; };
const danceBob = (t, sp = 8, ph = 0) => -Math.abs(Math.sin(t * sp + ph)) * .045;
const blinkAt = (t, ph = 0) => { const u = (t + ph) % 2.9; return u < .14 ? Math.sin(u / .14 * Math.PI) : 0; };
function hitShake(t, evs, amp = 24) {   // evs: [[t0, strength, dur]]
  let x = 0, y = 0;
  for (const [t0, a = 1, d = .35] of evs) { const p = pulse(t, t0, d); if (p > 0) { const s = shake(t * 2.6, amp * a * p * p, 3, t0 * 7); x += s[0]; y += s[1]; } }
  return [x, y];
}
function toScreen(ctx, x, y) { const p = ctx.getTransform().transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; }
function inScreen(ctx, fn) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); }
const hw = (o, tg) => [o.x + tg[0] * o.s * (o.flip || 1), o.y + (tg[1] + (o.bob || 0) + (o.sit ? .24 : 0)) * o.s];   // world point of a local target
function handAt(o, side, a1, a2) {   // world position of a hand from its angle pair
  const al = o.armLen || 1, p = limbPts(side * .1, -.535, side, a1, a2, .14 * al, .13 * al)[2];
  return hw(o, p);
}
function popBurst(ctx, x, y, r, t, t0, fill = '#ffd23a', seed = 5, d = .32) {
  const u = (t - t0) / d; if (u < 0 || u > 1) return;
  ctx.save(); ctx.globalAlpha *= 1 - easeIn(u); burst(ctx, x, y, r * (.45 + .75 * easeOut(u)), 11, fill, seed); ctx.restore();
}
function comic(ctx, x, y, str, k, o = {}) {   // onomatopoeia that pops in with k
  if (k <= 0) return;
  const size = o.size || 90;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.12); const s = backOut(clamp(k)); ctx.scale(s, s);
  if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha);
  text(ctx, str, 0, 0, size, o.fill || '#fff', INK, size * .24, 'Poppins', 700); text(ctx, str, 0, 0, size, o.fill || '#fff', INK, 0, 'Poppins', 700);
  ctx.restore();
}
function floatNotes(ctx, t, x0, y0, w, n = 6, seed = 1, a = 1) {
  if (a <= 0) return;
  const R = rng(seed), cols = ['#fff', '#ffe27a', '#ff9ad0', '#9fe0ff'];
  for (let i = 0; i < n; i++) {
    const sp = .45 + R() * .3, ph = R(), bx = R() * w, sz = 42 + R() * 16, u = (t * sp + ph) % 1;
    ctx.save(); ctx.globalAlpha *= a * Math.sin(Math.PI * u);
    note(ctx, x0 + bx + Math.sin(u * 6 + i) * 22, y0 - u * 340, sz, Math.sin(t * 3 + i) * .25, cols[i % 4]);
    ctx.restore();
  }
}
function spotVignette(ctx, cx, cy, r, a = 1) {
  if (a <= 0) return;
  inScreen(ctx, () => { const g = ctx.createRadialGradient(cx, cy, r * .5, cx, cy, r * 1.3); g.addColorStop(0, 'rgba(14,8,26,0)'); g.addColorStop(1, `rgba(14,8,26,${.8 * a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); });
}
function shadowAt(ctx, x, y, w, a = .22) { ellipse(ctx, x, y, w, w * .17); ctx.fillStyle = `rgba(40,20,30,${a})`; ctx.fill(); }
const angryHead = a => (c, hx, hy, hr, lw, o) => {   // red face inside the monk's hood, then his beard
  if (a > 0) { c.save(); c.beginPath(); c.ellipse(hx, hy + hr * .1, hr * .8, hr * .9, 0, 0, TAU); c.clip(); c.fillStyle = `rgba(232,56,44,${.5 * a})`; c.fillRect(hx - hr, hy - hr * 1.2, hr * 2, hr * 2.4); c.restore(); }
  facialHair(c, hx, hy, hr, lw, o);
};

function audience(ctx, t, cheer) {   // dark row of heads in the foreground (screen space)
  inScreen(ctx, () => {
    for (let i = 0; i < 7; i++) {
      const x = 30 + i * 170 + (i % 2) * 25, jump = cheer > 0 ? Math.abs(Math.sin(t * 9 + i * 1.7)) * 26 * cheer : 0;
      const y = 1790 + (i % 2) * 40 + Math.sin(t * 2.2 + i) * 4 - jump;
      if (cheer > 0) for (const sd of [-1, 1]) { const wv = Math.sin(t * 12 + i + sd) * .25; line(ctx, x + sd * 55, y + 70, x + sd * (80 + 30 * wv), y - 60 - 40 * cheer, 26, '#1a0e22'); }
      rrect(ctx, x - 95, y + 60, 190, 200, 70); ctx.fillStyle = '#1a0e22'; ctx.fill();
      circle(ctx, x, y, 72); ctx.fillStyle = '#1a0e22'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 72, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(190,120,220,.45)'; ctx.stroke();
    }
  });
}

const SHOTS = [];

// ===== A — "Efsaneye göre kahveyi ilk bulan bir insan değil, bir keçiydi." =====
const TROPHY_S = 130, GOAT_A_S = 230, RAISED = [.16, -.83];
function guyA(t) {
  const o = C(GUY, { s: 320, t, armLen: 1.15 });
  if (t < 1.25) {
    const u = P(t, .1, 1.15); o.x = lerp(-170, 360, u); o.y = 1180;
    o.legs = walkLegs(t, 11); o.arms = walkArms(t, 11); o.bob = walkBob(t, 11);
    o.face = { look: [.6, -.2], mouth: 'smile', blink: blinkAt(t) };
  } else if (t < 1.6) {
    const u = (t - 1.25) / .35; o.x = lerp(360, 470, u); o.y = lerp(1180, 1000, u) - Math.sin(u * Math.PI) * 120;
    o.legs = { L: [.7, -1.3], R: [.5, -1.1] }; o.arms = { L: [2.3, .3], R: [2.3, .3] };
    o.face = { eyes: 'happy', mouth: 'grin' };
  } else {
    o.x = 470; o.y = 1000; o.squash = 1 - pulse(t, 1.6, .18) * .12;
    const reach = ease(P(t, 1.6, .26)), lift = ease(P(t, 1.86, .26));
    let tg = lerpPt([.18, -.24], [.36, -.26], reach);
    if (lift > 0) tg = lerpPt([.36, -.26], RAISED, lift);
    o.arms = { L: lift > 0 ? [lerp(.3, .9, lift), lerp(-.1, -2.2, lift)] : [.3, -.1], R: { ik: tg } };
    o.legs = { L: [.15, -.04], R: [.15, -.04] };
    const no = t >= 2.4;
    o.face = { eyes: no ? 'wide' : (lift > .5 ? 'happy' : 'normal'), look: no ? [.9, -.1] : [.8, .3], mouth: no ? 'o' : (lift > .5 ? 'grin' : 'smile'), browUp: no ? 1 : 0, blink: no ? 0 : blinkAt(t, 1) };
    if (no) o.headTilt = Math.sin(t * 40) * .03;
  }
  return o;
}
function goatA(t) {
  const o = { t, flip: -1, eyes: 'wide', mouth: 'smile', look: [-1, 0], brow: -.35 };
  let x, y;
  if (t < 2.62) { const u = P(t, 2.4, .22); x = lerp(1260, 900, u); y = 1180; Object.assign(o, goatWalk(t, 30, .55)); o.lean = -.05; }
  else if (t < 2.92) {
    const u = (t - 2.62) / .3; x = lerp(900, 600, u); y = lerp(1180, 1000, u) - Math.sin(u * Math.PI) * 170;
    o.legs = { BL: [-1.0, .5], BR: [-.8, .4], FL: [1.3, -1.6], FR: [1.1, -1.4] }; o.lean = lerp(-.25, .15, u);
  } else {
    x = 600; y = 1000; o.squash = 1 - pulse(t, 2.92, .2) * .18;
    const r = ease(P(t, 3.0, .14)); o.rear = r * .75; o.headRot = -r * .12;
    o.legs = { FL: [r * .9, -r * 1.4], FR: [r * .5, -r * .9] };
    o.eyes = t > 3.05 ? 'smug' : 'normal'; o.brow = null; o.blush = t > 3.1; o.wag = t > 3.1;
    o.mouth = (t > 3.3 && t < 3.55) ? 'bleat' : 'smile';
  }
  return [x, y, o];
}
function trophyA(t) {   // [x, y, rot]
  const g = guyA(Math.min(t, 2.75)), hand = hw(g, RAISED);
  if (t < 1.86) return [565, 1000, 0];
  if (t < 2.12) { const u = ease((t - 1.86) / .26); return [lerp(565, hand[0], u), lerp(1000, hand[1] + 6, u) - Math.sin(u * Math.PI) * 30, 0]; }
  if (t < 2.76) return [hand[0], hand[1] + 6, Math.sin(t * 10) * .06];
  const [x3, y3, o3] = goatA(3.1), top3 = goatPt(x3, y3, GOAT_A_S, o3, GOAT_TOP);
  if (t < 3.1) { const u = (t - 2.76) / .34; return [lerp(hand[0], top3[0], u), lerp(hand[1], top3[1] + 8, u) - Math.sin(u * Math.PI) * 330, u * TAU]; }
  const [x, y, o] = goatA(t), tp = goatPt(x, y, GOAT_A_S, o, GOAT_TOP), tb = goatPt(x, y, GOAT_A_S, o, [.55, -1.12]);
  return [tp[0], tp[1] + 8, Math.atan2(tp[0] - tb[0], tb[1] - tp[1])];
}
SHOTS.push({ start: 0, end: 3.8, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3), hs = hitShake(t, [[2.76, 1.3], [3.1, .7]]), pz = pulse(t, 3.1, .45);
  const cam = { x: 540 + hh[0] + hs[0], y: 905 + hh[1] + hs[1] - pz * 20, z: 1.22 + t * .012 + pz * pz * .08, r: 0 };
  applyCam(ctx, cam, 1);
  drawStage(ctx, t, 1180);
  spotlight(ctx, 560, -100, 565, 1000, 160, 560, 1);
  banner(ctx, 540, 350, 660, 'KAHVEYİ KİM BULDU?', 56);
  const bk = P(t, 3.08, .22);
  if (bk > 0) { ctx.save(); ctx.translate(600, 790); ctx.rotate(t * .6); burst(ctx, 0, 0, 360 * backOut(bk), 16, '#ffd23a', 9, .68); ctx.restore(); }
  podium(ctx, 540, 1000, 1180);
  popBurst(ctx, 520, 760, 190, t, 2.76, '#fff3a0', 4, .26);
  const tr = trophyA(t);
  if (t < 1.86) trophy(ctx, tr[0], tr[1], TROPHY_S, { rot: tr[2] });
  if (t < 2.76) drawStick(ctx, guyA(t));
  else {
    const u = (t - 2.76) / .45;
    if (u < 1) {
      const fx = lerp(470, -280, u), fy = 1000 - Math.sin(u * Math.PI * .8) * 420 + u * 80;
      ctx.save(); ctx.translate(fx, fy - 160); ctx.rotate(-u * 9);
      drawStick(ctx, C(GUY, { x: 0, y: 160, s: 320, t, shadow: false, armLen: 1.15, arms: { L: [2.6, .6], R: [2.2, .9] }, legs: { L: [.7, .4], R: [-.3, .6] }, face: { eyes: 'x', mouth: 'o' } }));
      ctx.restore();
    }
  }
  if (t >= 2.4) { const [gx, gy, go] = goatA(t); drawGoat(ctx, gx, gy, GOAT_A_S, go); }
  if (t >= 1.86) trophy(ctx, tr[0], tr[1], TROPHY_S, { rot: tr[2] });
  if (t > 1.95 && t < 2.6) sparkle(ctx, tr[0] + 50, tr[1] - 115, 34, .5 + .5 * Math.sin(t * 14));
  if (t > 3.15) { const a = .5 + .5 * Math.sin(t * 11); sparkle(ctx, tr[0] + 45, tr[1] - 110, 40 * a, a); sparkle(ctx, tr[0] - 50, tr[1] - 60, 26 * (1 - a), 1 - a); }
  if (t < 2.86) { ctx.save(); ctx.globalAlpha = 1 - P(t, 2.76, .1); redX(ctx, 470, 830, 150, P(t, 2.4, .16)); ctx.restore(); }
  comic(ctx, 560, 560, 'BAM!', P(t, 2.76, .12), { size: 120, fill: '#ffd23a', alpha: 1 - P(t, 3.0, .12) });
  curtain(ctx, -1, t); curtain(ctx, 1, t); valance(ctx);
  audience(ctx, t, ease(P(t, 3.1, .25)));
  confetti(ctx, t - 3.1, 600, 560, 70, 3, 900);
  confetti(ctx, t - 3.14, 250, 300, 30, 8, 600); confetti(ctx, t - 3.14, 880, 300, 30, 12, 600);
  flash(ctx, pulse(t, 3.1, .22) * .55);
} });

// ===== B1 — "Etiyopya'da çoban Kaldi," =====
SHOTS.push({ start: 3.8, end: 5.36, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 520 + hh[0] + lt * 14, y: 860 + hh[1], z: 1.26 + lt * .03, r: 0 };
  highlandsBG(ctx, t, cam, { sun: [820, 300, 80] });
  applyCam(ctx, cam, 1);
  drawGoat(ctx, 700, 1150, 140, { t, flip: -1, headRot: .05, mouth: 'chew', wag: true, eyes: 'half', look: [1, 0] });
  drawGoat(ctx, 860, 1130, 122, { t: t + 1.3, flip: 1, headRot: .62, mouth: 'chew', spots: '#8a6a4a' });
  const u = P(t, 3.8, .62), walking = u < .97, kx = lerp(-70, 330, easeOut(u));
  const wave = ease(P(t, 4.74, .14));
  drawStick(ctx, C(KALDI, { x: kx, y: 1195, s: 410, t, armLen: 1.05,
    legs: walking ? walkLegs(t, 10) : { L: [.12, -.05], R: [.12, -.05] }, bob: walking ? walkBob(t, 10) : 0,
    arms: { L: wave > 0 ? [lerp(.3, 2.6, wave), .4 + Math.sin(t * 16) * .45 * wave] : (walking ? walkArms(t, 10).L : [.3, -.1]), R: [.2, -.15] },
    prop: staffProp(.08),
    face: { eyes: wave > .5 ? 'happy' : 'normal', look: [.5, .1], mouth: wave > .5 ? 'grin' : 'smile', blink: blinkAt(t, .3) } }));
  tag(ctx, kx, 700, 'KALDİ', P(t, 4.42, .25), { size: 58, rot: .05, fill: '#ffe08a' });
  inScreen(ctx, () => tag(ctx, 540, 390, 'ETİYOPYA', P(t, 3.84, .3), { size: 86, rot: -.04 }));
} });

// ===== B2 — "keçilerinin çılgınlar gibi dans ettiğini görüyor." =====
SHOTS.push({ start: 5.36, end: 7.96, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 4), shock = P(t, 7.28, .12), zk = easeOut(P(t, 7.28, .25));
  const cam = { x: lerp(560, 420, zk) + hh[0], y: lerp(860, 830, zk) + hh[1], z: 1.15 + lt * .02 + zk * .2, r: Math.sin(t * 2.2) * .008 };
  highlandsBG(ctx, t, cam, { sun: [260, 280, 70], seed: 9, acacias: [[1010, 250]] });
  applyCam(ctx, cam, 1);
  const disco = P(t, 6.62, .3);
  discoSpots(ctx, t, 700, 1180, disco);
  [[500, 1190, 200, 0, 1, null], [700, 1168, 185, 2.1, -1, '#8a6a4a'], [890, 1195, 205, 4.2, -1, null]].forEach(([x, y, s, ph, fl, sp], i) => {
    const amt = ease(P(t, 5.4 + i * .1, .3));
    drawGoat(ctx, x, y, s, Object.assign({ t, flip: fl, eyes: 'spiral', mouth: Math.sin(t * 5 + ph) > .3 ? 'bleat' : 'open', wag: true, earFlap: true, spots: sp }, goatDance(t, ph, amt)));
  });
  floatNotes(ctx, t, 400, 820, 600, 7, 3, P(t, 5.5, .3));
  if (disco > 0) { const by = lerp(-160, 360, easeOut(disco)) + Math.sin(t * 3) * 6; line(ctx, 700, -600, 700, by - 60, 6, INK); discoBall(ctx, 700, by, 62, t); }
  drawStick(ctx, C(KALDI, { x: 240, y: 1255, s: 490, t, headTilt: shock > 0 ? -.06 : Math.sin(t * 2.3) * .03,
    arms: { L: shock > 0 ? [lerp(.3, .55, shock), lerp(-.1, -.7, shock)] : [.3, -.1], R: [.25, -.12] },
    legs: { L: [.12, -.05], R: [.12, -.05] }, prop: staffProp(ease(P(t, 7.34, .4)) * 1.35),
    face: { eyes: shock > 0 ? 'wide' : 'normal', look: [.9, -.15], mouth: shock > 0 ? 'o' : 'flat', browUp: shock, blink: shock > 0 ? 0 : blinkAt(t, .8) } }));
  if (t > 7.4) sweat(ctx, 352, 795, 26, P(t, 7.4, .15));
} });

// ===== C — "Suçlu belli: bir çalıdaki minik kırmızı meyveler." =====
SHOTS.push({ start: 7.96, end: 10.98, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 2.5), zin = easeOut(P(t, 7.96, .22));
  const cam = { x: 560 + hh[0], y: 880 + hh[1], z: 1.2 + zin * .1 + lt * .012, r: 0 };
  highlandsBG(ctx, t, cam, { sun: [880, 240, 70], seed: 13, acacias: [[110, 210]] });
  applyCam(ctx, cam, 1);
  drawBush(ctx, 660, 1175, 520, t, { seed: 7, rustle: pulse(t, 9.56, .5) });
  const smug = t > 10.2;
  drawGoat(ctx, 290, 1190, 250, { t, flip: 1, mouth: 'chew', cherry: true, eyes: smug ? 'smug' : 'normal', look: smug ? [-.3, 0] : [.6, 0], wag: true, headRot: -.08, blush: smug });
  const B = toScreen(ctx, 590, 840), V = toScreen(ctx, 520, 930);
  spotVignette(ctx, V[0], V[1], 560, zin);
  inScreen(ctx, () => {
    arrowLabel(ctx, 300, 430, B[0] - 10, B[1] - 10, 'SUÇLU', P(t, 8.0, .55), { size: 78, bend: 140 });
    magnifier(ctx, 790, 470, 185, P(t, 9.56, .22), c => {
      c.fillStyle = '#2e7a40'; c.fillRect(-200, -200, 400, 400);
      for (const [lx, ly, la] of [[-120, -95, .4], [115, -110, -.6], [-140, 105, 2.4], [130, 95, -2.2], [0, -150, .1]]) {
        c.save(); c.translate(lx, ly); c.rotate(la); c.beginPath(); c.moveTo(-95, 0); c.quadraticCurveTo(0, -52, 95, 0); c.quadraticCurveTo(0, 52, -95, 0); fillStroke(c, '#55b565', 5); line(c, -70, 0, 70, 0, 3, 'rgba(20,60,30,.5)'); c.restore();
      }
      line(c, -170, -20, 170, 25, 14, '#6b4a2e');
      [[-62, 18, 9.6], [8, 40, 9.72], [72, 14, 9.84]].forEach(([cx, cy, t0], i) => { const k = backOut(P(t, t0, .2)); if (k > 0) drawCherry(c, cx, cy, 52 * k, i === 1 ? '#c21f37' : '#d7263d', 5); });
      const sp = pulse(t, 10.22, .6); if (sp > 0) sparkle(c, 40, -30, 60 * sp, sp);
    });
  });
} });

// ===== D — "Kaldi de bir tane deniyor ve o da zıplamaya başlıyor." =====
const BUSH_D = [800, 1190, 470];
const CL_D = drawBush(document.createElement('canvas').getContext('2d'), BUSH_D[0], BUSH_D[1], BUSH_D[2], 0, { seed: 4 });
const PICK_D = CL_D.reduce((bi, p, i) => Math.hypot(p[0] - 640, p[1] - 1010) < Math.hypot(CL_D[bi][0] - 640, CL_D[bi][1] - 1010) ? i : bi, 0);
SHOTS.push({ start: 10.98, end: 14.24, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3), hs = hitShake(t, [[12.58, 1], [13.42, .5]]), boom = pulse(t, 12.58, .5);
  const cam = { x: 590 + hh[0] + hs[0], y: 880 + hh[1] + hs[1], z: 1.2 + lt * .015 + boom * boom * .07, r: 0 };
  highlandsBG(ctx, t, cam, { sun: [190, 300, 70], seed: 17, acacias: [[60, 230]] });
  applyCam(ctx, cam, 1);
  [[235, 1085, 115, 1.3, 1], [385, 1062, 100, 3.3, -1]].forEach(([x, y, s, ph, fl]) => drawGoat(ctx, x, y, s, Object.assign({ t, flip: fl, eyes: 'spiral', mouth: 'open', wag: true }, goatDance(t, ph, 1))));
  drawBush(ctx, BUSH_D[0], BUSH_D[1], BUSH_D[2], t, { seed: 4 });
  const KS = 430, kx = 520, ky = 1200;
  const cl = CL_D[PICK_D], CL = [(cl[0] - kx) / KS, (cl[1] - ky) / KS], REST = [.18, -.24], MOUTH = [.04, -.66];
  const reach = ease(P(t, 11.0, .42)), toMouth = ease(P(t, 11.6, .34)), back = ease(P(t, 12.06, .3));
  let tg = lerpPt(REST, CL, reach); if (toMouth > 0) tg = lerpPt(CL, MOUTH, toMouth); if (back > 0) tg = lerpPt(MOUTH, REST, back);
  const holding = t >= 11.55 && t < 11.98, chewing = t >= 11.98 && t < 12.58, wow = t >= 12.58;
  const jumpU = P(t, 13.0, .44), jump = jumpU < 1 ? Math.sin(jumpU * Math.PI) : 0, dancing = t >= 13.44;
  const o = C(KALDI, { x: kx, y: ky - jump * 236, s: KS, t, armLen: 1.2, shadow: false });
  if (dancing) { o.arms = danceArms(t, 9); o.legs = danceLegs(t, 9); o.bob = danceBob(t, 9); o.face = { eyes: 'spiral', mouth: 'grin' }; }
  else if (t >= 13.0) { o.arms = { L: [2.6, .3], R: [2.6, .3] }; o.legs = { L: [.2 + jump * .5, -jump * 1.1], R: [.2 + jump * .4, -jump * .9] }; o.face = { eyes: 'wide', mouth: 'grin', browUp: 1 }; }
  else if (wow) { o.arms = { L: [1.35, .35], R: [1.35, .35] }; o.legs = { L: [.2, -.05], R: [.2, -.05] }; o.headTilt = Math.sin(t * 50) * .04; o.face = { eyes: 'wide', mouth: t > 12.75 ? 'grin' : 'o', browUp: 1 }; }
  else {
    o.arms = { L: [.3, -.1], R: { ik: tg } }; o.legs = { L: [.12, -.05], R: [.12, -.05] };
    o.face = chewing ? { eyes: 'half', look: [.2, -.7], mouth: Math.sin(t * 32) > 0 ? 'flat' : 'smile' }
      : { eyes: 'normal', look: toMouth > .3 ? [.3, .7] : [.9, .3], mouth: toMouth > .5 ? 'o' : 'smile', blink: blinkAt(t, 1.1) };
    if (chewing) o.blush = true;
    o.propFront = (c, k, p) => { if (k === 'R' && holding) drawCherry(c, p[0] + .01, p[1] - .03, .032, '#d7263d', .008); };
  }
  shadowAt(ctx, kx, ky, 86 * (1 - jump * .4));
  const head = hw(o, [0, -.765]);
  popBurst(ctx, head[0], head[1], 300, t, 12.58, '#ffd23a', 7, .5);
  drawStick(ctx, o);
  if (!dancing && t < 12.58) { const cp = CL_D[PICK_D]; sparkle(ctx, cp[0] + 25, cp[1] - 30, 26 * pulse(t, 11.0, .5), pulse(t, 11.0, .5)); }
  const mouthW = hw(o, [.0, -.68]);
  popBurst(ctx, mouthW[0] + 20, mouthW[1], 60, t, 11.98, '#fff', 3, .25);
  comic(ctx, mouthW[0] + 120, mouthW[1] - 90, 'HAM!', P(t, 11.98, .12), { size: 64, fill: '#ff8a5c', alpha: 1 - P(t, 12.4, .15) });
  comic(ctx, head[0] + 10, head[1] - 210, '!!', P(t, 12.58, .14), { size: 120, fill: '#ffd23a', rot: .08, alpha: 1 - P(t, 12.95, .1) });
  if (wow && !dancing) inScreen(ctx, () => speedLines(ctx, 540, 820, pulse(t, 12.58, .7), t, 5));
  for (const t0 of [13.0, 13.44]) puff(ctx, kx - 40, ky - 20, 70 * (1 + P(t, t0, .4)), t, '#f3efe6', 4, pulse(t, t0, .4));
} });

// ===== E — "Meyveleri bir manastıra götürüyor ama keşiş" =====
SHOTS.push({ start: 14.24, end: 16.8, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 560 + hh[0], y: 860 + hh[1], z: 1.05 + lt * .04, r: 0 };
  monasteryBG(ctx, t, cam, { churchDepth: 1, churchX: 700, churchS: 1.55, churchBase: 1170, door: ease(P(t, 15.98, .3)), sunX: 200, sunY: 600 });
  applyCam(ctx, cam, 1);
  if (t > 16.12) {
    const u = ease(P(t, 16.12, .25));
    drawStick(ctx, C(MONK, { x: 700, y: 1192, s: 300, t, alpha: u, shadow: u > .9, squash: lerp(.92, 1, u),
      arms: { L: [.25, -.1], R: [.25, -.1] }, legs: { L: [.1, -.04], R: [.1, -.04] },
      face: { eyes: 'half', look: [-1, .1], mouth: 'flat', browAng: -.3 } }));
  }
  const u = P(t, 14.24, 1.35), walking = u < .97, kx = lerp(-90, 330, easeOut(u));
  const offer = ease(P(t, 16.04, .25)) * (1 - ease(P(t, 16.34, .3))), spooked = t > 16.34;
  drawStick(ctx, C(KALDI, { x: kx, y: 1205, s: 400, t, armLen: 1.05,
    legs: walking ? walkLegs(t, 10) : { L: [.12, -.05], R: [.12, -.05] }, bob: walking ? walkBob(t, 10) : 0,
    arms: { L: walking ? walkArms(t, 10).L : [.3, -.1], R: [lerp(.25, 1.7, offer), lerp(-.15, -.5, offer)] },
    prop: (c, k, p) => { if (k === 'R') drawBasket(c, p[0], p[1] - .004, .2, { lw: .012 }); },
    face: { eyes: spooked ? 'wide' : 'normal', look: [.9, -.1], mouth: spooked ? 'o' : (offer > .3 ? 'grin' : 'smile'), blink: spooked ? 0 : blinkAt(t, .2), browUp: spooked ? .8 : 0 } }));
  if (spooked) sweat(ctx, kx + 95, 1205 - 400 * .93, 24, P(t, 16.36, .15));
} });

// ===== F — "\"Bu şeytan işi!\" deyip ateşe atıyor." =====
const monkLF = t => [kf(t, [[16.8, 1.3], [17.7, 1.3], [17.95, 2.2], [18.03, 2.5], [18.13, 4.3, easeIn], [18.45, 4.1], [18.7, .5]]), kf(t, [[16.8, .25], [17.7, .25], [17.95, .4], [18.03, .2], [18.13, -.1], [18.7, -.5]])];
function monkF(t) {
  const o = C(MONK, { x: 640, y: 1235, s: 480, flip: -1, t, armLen: 1.25, armFront: t > 17.6 && t < 18.3 ? 'L' : '' });
  const [la1, la2] = monkLF(t);
  const ra1 = kf(t, [[16.8, 2.3], [17.7, 2.3], [17.9, 1.55], [18.6, 1.3]]) + (t < 17.7 ? Math.sin(t * 18) * .15 : 0);
  const dust = t >= 18.7;
  o.arms = dust ? { L: { ik: [-.05 + Math.sin(t * 22) * .03, -.43] }, R: { ik: [.07 - Math.sin(t * 22) * .03, -.41] } } : { L: [la1, la2], R: [ra1, .4] };
  o.legs = { L: [.14, -.04], R: [.14, -.04] };
  const angry = t < 18.36, calm = 1 - P(t, 18.36, .3);
  o.overHead = angryHead(calm);
  o.face = angry ? { eyes: 'normal', look: t < 18.0 ? [-.8, .2] : [1, .3], mouth: 'teeth', browAng: -.42 }
    : { eyes: 'happy', mouth: 'smirk', browAng: 0 };
  o.headTilt = angry ? Math.sin(t * 24) * .025 : -.05;
  return o;
}
const RELEASE_F = handAt(monkF(18.06), -1, ...monkLF(18.06));
SHOTS.push({ start: 16.8, end: 19.1, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3), hs = hitShake(t, [[17.4, .8], [18.38, 1.1]]);
  const cam = { x: 560 + hh[0] + hs[0], y: 900 + hh[1] + hs[1], z: 1.16 + lt * .02, r: 0 };
  monasteryBG(ctx, t, cam, { churchX: 860, churchS: .8, sunX: 200, sunY: 680 });
  applyCam(ctx, cam, 1);
  drawFire(ctx, 250, 1185, 150, t, { power: 1, flare: pulse(t, 18.36, .9) * 1.6, embers: true });
  const o = monkF(t);
  o.prop = (c, k, p) => { if (k === 'L' && t < 18.06) drawBasket(c, p[0], p[1] - .004, .2, { lw: .012 }); };
  drawStick(ctx, o);
  if (t < 18.36) for (let i = 0; i < 3; i++) {   // steam out of his ears
    const u = (t * 1.6 + i / 3) % 1, sd = i % 2 ? 1 : -1;
    puff(ctx, 640 + sd * (70 + u * 50), 760 - u * 150, 26 + u * 30, t, '#ffffff', 9 + i, (1 - u) * .9);
  }
  if (t >= 18.06 && t < 18.38) {
    const u = (t - 18.06) / .3;
    drawBasket(ctx, lerp(RELEASE_F[0], 250, u), lerp(RELEASE_F[1], 1110, u) - Math.sin(u * Math.PI) * 230, 96, { rot: -u * 5, lw: 6 });
  }
  if (t >= 18.1 && t < 18.7) {
    const R = rng(41), dt = t - 18.1;
    for (let i = 0; i < 7; i++) { const vx = -380 - R() * 520, vy = -620 + R() * 380, x = RELEASE_F[0] - 60 + vx * dt, y = RELEASE_F[1] + 60 + vy * dt + 1900 * dt * dt; if (y < 1190) drawCherry(ctx, x, y, 15, '#d7263d', 3); }
  }
  popBurst(ctx, 250, 990, 220, t, 18.38, '#ffb02e', 6, .42);
  comic(ctx, 330, 760, 'FUŞŞ!', P(t, 18.38, .12), { size: 92, fill: '#ffb02e', alpha: 1 - P(t, 18.8, .15) });
  flash(ctx, pulse(t, 18.38, .25) * .35, '#ffb347');
} });

// ===== G1 — "Kavrulan çekirdekler öyle güzel kokuyor ki," =====
const BEANS = [[-62, -4, .2], [-24, 9, 1.4], [16, -3, 2.6], [52, 7, .8], [86, -5, 2.1], [-92, 9, 1.1], [-4, -14, 3.0]];
SHOTS.push({ start: 19.1, end: 21.68, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 2.5), pull = ease(P(t, 19.8, .85));
  const cam = { x: lerp(300, 580, pull) + hh[0], y: lerp(1150, 880, pull) + hh[1], z: lerp(2.6, 1.15, pull), r: 0 };
  monasteryBG(ctx, t, cam, { churchX: 900, churchS: .7, sunX: 200, sunY: 720 });
  applyCam(ctx, cam, 1);
  const rise = ease(P(t, 20.28, .6)) * 130, rk = rise / 130;
  const nose = [];
  [[600, MONK, 0], [840, KALDI, 1.7]].forEach(([x, base, ph]) => {
    const fl = Math.sin(t * 2.4 + ph) * 8 * rk, y = 1215 - rise - fl;
    shadowAt(ctx, x, 1215, 72 * (1 - rk * .45));
    drawStick(ctx, C(base, { x, y, s: 380, flip: -1, t, shadow: false, lean: -.1 * rk, headTilt: -.1 * rk,
      arms: rk > .01 ? { L: [lerp(.3, 1.2, rk) + Math.sin(t * 3 + ph) * .2 * rk, lerp(-.1, .5, rk)], R: [lerp(.3, 1.2, rk) + Math.cos(t * 3 + ph) * .2 * rk, lerp(-.1, .5, rk)] } : { L: [.3, -.1], R: [.3, -.1] },
      legs: rk > .01 ? { L: [.1 + .15 * rk + Math.sin(t * 3 + ph) * .1 * rk, .3 * rk], R: [.1, .4 * rk] } : { L: [.1, -.04], R: [.1, -.04] },
      blush: t > 20.4,
      face: { eyes: t > 20.28 ? 'happy' : 'normal', look: [1, .4], mouth: t > 20.28 ? 'smile' : 'flat', blink: blinkAt(t, ph) } }));
    nose.push([x + 8, y - .69 * 380]);
  });
  drawFire(ctx, 300, 1170, 120, t, { power: .85, embers: true });
  const roast = P(t, 19.1, 1.4);
  BEANS.forEach(([dx, dy, a], i) => { const hop = (pulse(t, 19.3 + i * .17, .22) ** 2) * 26; drawBean(ctx, 300 + dx, 1170 + dy - hop, 15, a + hop * .05, roast, 3); });
  const ar = P(t, 19.6, .75);
  nose.forEach((p, i) => aroma(ctx, [300, 1030], i ? [600, 500 - rise] : [440, 820 - rise], p, t, ar, { ph: i * 2, amp: 22, w: 24 }));
  if (ar > .9) nose.forEach((p, i) => sparkle(ctx, p[0] - 60, p[1] - 50, 24 * (.5 + .5 * Math.sin(t * 9 + i)), .9));
} });

// ===== G2 — "onlardan ilk kahveyi yapıyorlar." (also the frozen frame of H) =====
function drawG2(ctx, lt, t) {
  const hh = handheld(t, 2);
  const cam = { x: 550 + hh[0], y: 880 + hh[1], z: 1.18 + lt * .02, r: 0 };
  monasteryBG(ctx, t, cam, { churchX: 880, churchS: .72, sunX: 170, sunY: 760 });
  applyCam(ctx, cam, 1);
  drawFire(ctx, 120, 1160, 85, t, { power: .6, embers: true });
  const pk = P(t, 22.2, .16) * (1 - P(t, 22.8, .16));
  let spout = null, rim = null;
  const sipK = ease(P(t, 22.86, .25)), pop = t >= 23.25;
  popBurst(ctx, 770, 886, 260, t, 23.25, '#ffd23a', 11, .5);
  const MO = C(MONK, { x: 330, y: 1215, s: 440, flip: 1, t, armLen: 1.05, arms: { L: [.3, -.1], R: { ik: [.3, -.66] } }, legs: { L: [.12, -.05], R: [.12, -.05] },
    face: { eyes: 'happy', mouth: 'smile', look: [1, .5] } });
  MO.prop = (c, k, p) => { if (k !== 'R') return; c.save(); c.translate(p[0], p[1]); c.rotate(.15 + pk * .75); const tip = drawJebena(c, .07, .14, .25, 0, { lw: .011 }); spout = toScreen(c, tip[0], tip[1]); c.restore(); };
  const KO = C(KALDI, { x: 770, y: 1215, s: 430, flip: -1, t, armLen: 1.1, arms: { L: [.3, -.1], R: { ik: lerpPt([.27, -.4], [.05, -.64], sipK) } }, legs: { L: [.12, -.05], R: [.12, -.05] },
    face: { eyes: pop ? 'wide' : (sipK > .6 ? 'happy' : 'normal'), look: [1, .3], mouth: pop ? 'grin' : (sipK > .3 ? 'flat' : 'smile'), browUp: pop ? 1 : 0, blink: pop ? 0 : blinkAt(t, .5) } });
  KO.propFront = (c, k, p) => { if (k !== 'R') return; drawCup(c, p[0], p[1] - .01, .1, { lw: .011, fill: t > 22.45, rot: -sipK * .6 }); rim = toScreen(c, p[0], p[1] - .088); };
  drawStick(ctx, MO); drawStick(ctx, KO);
  inScreen(ctx, () => {
    if (pk > 0 && spout && rim) pour(ctx, spout, rim, t, 10, pk);
    if (rim && t > 22.7 && sipK < .5) steam(ctx, rim[0], rim[1] - 10, 90, t, P(t, 22.7, .3), 2, 7);
    if (rim) { const s = pulse(t, 22.48, .5); if (s > 0) sparkle(ctx, rim[0] + 40, rim[1] - 50, 40 * s, s); }
  });
  if (pop) comic(ctx, 860, 600, 'VAY!', P(t, 23.25, .14), { size: 96, fill: '#ffd23a', rot: .1 });
}
SHOTS.push({ start: 21.68, end: 23.97, tr: 'cut', draw: drawG2 });

// ===== H — "Ama bu sadece bir efsane." (record scratch: G2 freezes into an old photo) =====
let G2_CACHE = null;
function g2Frame() {
  if (G2_CACHE) return G2_CACHE;
  G2_CACHE = document.createElement('canvas'); G2_CACHE.width = W; G2_CACHE.height = H;
  const c = G2_CACHE.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); drawG2(c, 23.95 - 21.68, 23.95); c.restore();
  return G2_CACHE;
}
SHOTS.push({ start: 23.97, end: 25.84, tr: 'whip', draw(ctx, lt, t) {
  const sep = ease(P(t, 23.97, .3)), k = ease(P(t, 24.02, .35));
  const jit = t < 24.3 ? shake(t * 8, 12 * (1 - P(t, 23.97, .33)), 5, 3) : [0, 0];
  const hs = hitShake(t, [[24.95, .9]]);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#2b1d18'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) line(ctx, -50, 60 + i * 140 + Math.sin(i) * 30, 1130, 90 + i * 140 + Math.cos(i * 1.3) * 30, 6, 'rgba(90,60,45,.35)');
  ctx.save(); ctx.translate(540 + jit[0] + hs[0], 900 + jit[1] + hs[1]); ctx.rotate(lerp(0, -.035, k)); const sc = lerp(1, .8, k); ctx.scale(sc, sc);
  if (k > 0) { rrect(ctx, -W / 2 - 44, -H / 2 - 44, W + 88, H + 180, 14); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill(); rrect(ctx, -W / 2 - 40, -H / 2 - 40, W + 80, H + 170, 14); ctx.fillStyle = '#f3e7cc'; ctx.fill(); }
  ctx.filter = `sepia(${sep}) saturate(${1 - .35 * sep}) contrast(${1 + .08 * sep}) brightness(${1 - .06 * sep})`;
  ctx.drawImage(g2Frame(), -W / 2, -H / 2);
  ctx.filter = 'none';
  if (sep > 0) {   // dust and scratches on the old photo
    const R = rng(Math.floor(t * 12) + 3);
    for (let i = 0; i < 5; i++) line(ctx, -W / 2 + R() * W, -H / 2, -W / 2 + R() * W + (R() - .5) * 60, H / 2, 2 + R() * 2, `rgba(255,248,230,${.25 * sep})`);
    for (let i = 0; i < 40; i++) { circle(ctx, (R() - .5) * W, (R() - .5) * H, 1.5 + R() * 3); ctx.fillStyle = `rgba(60,40,20,${.35 * sep})`; ctx.fill(); }
    const v = ctx.createRadialGradient(0, 0, 400, 0, 0, 1150); v.addColorStop(0, 'rgba(80,50,20,0)'); v.addColorStop(1, `rgba(80,50,20,${.45 * sep})`); ctx.fillStyle = v; ctx.fillRect(-W / 2, -H / 2, W, H);
  }
  ctx.restore();
  // the real goat slides in and shrugs
  const gin = easeOut(P(t, 24.0, .3)), sh = ease(P(t, 24.35, .2)) * (1 - ease(P(t, 25.25, .3)));
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 10;
  drawGoat(ctx, lerp(1300, 860, gin) + hs[0], 1520 + hs[1], 260, { t, flip: -1, rear: .5 * sh, headRot: -.25 * sh + Math.sin(t * 2) * .03,
    legs: { FL: [1.5 * sh, -.8 * sh], FR: [1.0 * sh, .6 * sh] }, eyes: 'half', mouth: 'smile', look: [-1, -.3], brow: .25 * sh, wag: true, shadow: false });
  ctx.restore();
  stamp(ctx, 470, 1000, 'EFSANE', P(t, 24.95, .25), { size: 140, rot: -.18 });
} });

// ===== I1 — "Gerçek kayıtlar Yemen'den:" =====
SHOTS.push({ start: 25.84, end: 27.52, tr: 'cut', draw(ctx, lt, t) {
  const u = ease(P(t, 25.84, 1.4));
  const cam = { x: 540, y: lerp(560, 900, u), z: 1.05 - u * .05, r: 0 };
  yemenNightBG(ctx, t, cam, {});
  inScreen(ctx, () => scrollBanner(ctx, 540, 420, 640, P(t, 26.28, .4), 'YEMEN', '15. yüzyıl', P(t, 26.74, .2)));
} });

// ===== I2 — "dervişler gece uyanık kalmak için kahve içiyormuş." =====
function rooftopBG(ctx, t, cam) {
  yemenNightBG(ctx, t, cam, { cityDepth: .4, houseBase: 1160, moonX: 830, moonY: 270,
    houses: [[30, 170, 520, 11], [240, 150, 650, 12], [450, 190, 470, 13], [680, 160, 610, 14], [900, 180, 540, 15], [1110, 170, 600, 16]] });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8a5a3e'; ctx.fillRect(-900, 1010, 2880, 112);
  ctx.fillStyle = 'rgba(20,10,40,.25)'; ctx.fillRect(-900, 1010, 2880, 112);
  ctx.fillStyle = '#ebe1cc'; ctx.fillRect(-900, 1010, 2880, 12);
  for (let x = -900; x < 1980; x += 26) { ctx.beginPath(); ctx.moveTo(x, 1022); ctx.lineTo(x + 13, 1038); ctx.lineTo(x + 26, 1022); ctx.closePath(); ctx.fill(); }
  for (let x = -900; x < 1980; x += 26) { ctx.beginPath(); ctx.moveTo(x, 1010); ctx.lineTo(x + 13, 990); ctx.lineTo(x + 26, 1010); ctx.closePath(); ctx.fill(); }
  line(ctx, -900, 1010, 1980, 1010, 5, INK);
  const g = ctx.createLinearGradient(0, 1122, 0, 1900); g.addColorStop(0, '#5c4458'); g.addColorStop(1, '#33263c'); ctx.fillStyle = g; ctx.fillRect(-900, 1122, 2880, 1600);
  line(ctx, -900, 1122, 1980, 1122, 6, INK);
  rrect(ctx, 50, 1140, 980, 210, 16); fillStroke(ctx, '#9e2f37', 6);
  rrect(ctx, 72, 1158, 936, 174, 10); ctx.lineWidth = 6; ctx.strokeStyle = '#e8b63c'; ctx.stroke();
  for (let x = 120; x < 1000; x += 90) { ctx.beginPath(); ctx.moveTo(x, 1245); ctx.lineTo(x + 22, 1220); ctx.lineTo(x + 44, 1245); ctx.lineTo(x + 22, 1270); ctx.closePath(); ctx.fillStyle = '#e8b63c'; ctx.fill(); }
}
SHOTS.push({ start: 27.52, end: 30.56, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 2), hs = hitShake(t, [[29.78, .7]]);
  const cam = { x: 540 + hh[0] + hs[0], y: 990 + hh[1] + hs[1], z: 1.24 + lt * .012, r: 0 };
  rooftopBG(ctx, t, cam);
  for (const [cx, sd] of [[398, 2], [682, 5]]) candle(ctx, cx, 1250, 70, t, sd, 1);
  const S = 380, by = 1180;
  const wake = t >= 29.78, asleep = t >= 28.14 && !wake, hasCup = t >= 29.5;
  const MEET = [.368, -.516], REST = [.2, -.34], MOUTH = [.04, -.66], HOLD = [.2, -.42];
  const sipK = ease(P(t, 29.56, .14)) * (1 - ease(P(t, 30.05, .3)));
  let ctg = lerpPt(REST, MEET, ease(P(t, 29.36, .16)));
  if (t >= 29.56) ctg = lerpPt(MEET, MOUTH, ease(P(t, 29.56, .14)));
  if (t >= 30.05) ctg = lerpPt(MOUTH, HOLD, ease(P(t, 30.05, .3)));
  // left: sips calmly
  const lsip = ease(P(t, 28.4, .25)) * (1 - ease(P(t, 28.95, .25)));
  drawStick(ctx, C(DERV, { x: 260, y: by, s: S, t, armLen: 1.1, headTilt: Math.sin(t * 1.3) * .03,
    arms: { L: [.35, -.2], R: { ik: lerpPt([.2, -.4], [.04, -.64], lsip) } },
    propFront: (c, k, p) => { if (k === 'R') drawCup(c, p[0], p[1] - .01, .09, { lw: .011, fill: true, band: '#3f8a6a', rot: -lsip * .5 }); },
    face: { eyes: 'happy', mouth: lsip > .5 ? 'flat' : 'smile', look: [.6, 0] } }));
  // centre: nods off, gets the cup, wakes up
  const nod = asleep ? -.22 + Math.sin(t * 2.2) * .07 : 0;
  const cHead = hw({ x: 540, y: by, s: S, sit: true }, [0, -.765]);
  popBurst(ctx, cHead[0], cHead[1], 230, t, 29.78, '#ffd23a', 13, .45);
  drawStick(ctx, C(DERV, { x: 540, y: by, s: S, t, armLen: 1.2, headTilt: nod, lean: asleep ? .05 : 0,
    arms: { L: [.35, -.2], R: { ik: ctg } },
    propFront: (c, k, p) => { if (k === 'R' && hasCup) drawCup(c, p[0], p[1] - .01, .09, { lw: .011, fill: true, band: '#d8312b', rot: -sipK * .6 }); },
    face: wake ? { eyes: 'wide', mouth: 'grin', browUp: 1, look: [0, -.2] } : asleep ? { eyes: 'normal', blink: 1, mouth: 'o' } : { eyes: 'half', mouth: 'flat', look: [0, .3] } }));
  if (asleep) zzz(ctx, cHead[0] + 60, cHead[1] - 120, t, P(t, 28.14, .3) * (1 - P(t, 29.6, .15)), 52);
  // right: passes the cup
  const rtg = t < 29.5 ? lerpPt(REST, MEET, ease(P(t, 29.28, .2))) : lerpPt(MEET, REST, ease(P(t, 29.5, .25)));
  drawStick(ctx, C(DERV, { x: 820, y: by, s: S, flip: -1, t, armLen: 1.2, headTilt: Math.sin(t * 1.1 + 1) * .03,
    arms: { L: [.35, -.2], R: { ik: rtg } },
    prop: (c, k, p) => { if (k === 'R' && !hasCup) drawCup(c, p[0], p[1] - .01, .09, { lw: .011, fill: true, band: '#d8312b' }); },
    face: { eyes: t > 29.8 ? 'happy' : 'normal', look: [1, .2], mouth: t > 29.8 ? 'grin' : 'smile', blink: blinkAt(t, 1.4) } }));
  comic(ctx, cHead[0] + 150, cHead[1] - 170, '!!', P(t, 29.78, .14), { size: 110, fill: '#ffd23a', rot: .1, alpha: 1 - P(t, 30.3, .15) });
} });

// ===== J — "Kahve oradan Mekke'ye, Kahire'ye ve 1554'te İstanbul'a geldi." =====
SHOTS.push({ start: 30.56, end: 34.82, tr: 'whip', draw(ctx, lt, t) {
  const prog = ease(P(t, 30.75, .61)) + ease(P(t, 31.4, .6)) + ease(P(t, 32.1, 1.56));
  const seg = Math.min(2, Math.floor(prog)), head = routePt(seg, prog >= 3 ? 1 : prog - seg);
  const z = lerp(1.15, .95, ease(P(t, 30.56, 4.0)));
  const cam = { x: 540 + (head[0] - 540) * .55, y: head[1] + 170 / z, z, r: 0 };
  applyCam(ctx, cam, 1);
  drawMap(ctx, t);
  drawRoute(ctx, prog, t);
  for (const [k, name, t0] of [['yemen', 'YEMEN', 30.6], ['mekke', 'MEKKE', 31.36], ['kahire', 'KAHİRE', 32.0], ['istanbul', 'İSTANBUL', 33.66]]) {
    const [x, y] = mapXY(...CITIES[k]);
    mapPin(ctx, x, y, P(t, t0, .25), k === 'istanbul' ? '#1f55a8' : '#d8312b');
    mapLabel(ctx, x + (k === 'istanbul' ? 50 : 0), y - 125, name, P(t, t0 + .05, .25), 44);
  }
  if (t > 30.7) {
    const bob = Math.sin(t * 8) * 5;
    drawCup(ctx, head[0], head[1] - 14 + bob, 64, { fill: true, band: '#d8312b', lw: 4 });
    steam(ctx, head[0], head[1] - 70 + bob, 70, t, .9, 2, 7);
  }
  inScreen(ctx, () => {
    const k = P(t, 32.6, .3);
    if (k > 0) { ctx.save(); ctx.translate(540, 330); ctx.rotate(-.05); const s = backOut(k); ctx.scale(s, s);
      rrect(ctx, -250, -95, 500, 190, 24); fillStroke(ctx, '#8a2f1e', 8);
      text(ctx, '1554', 0, 8, 150, '#fff3d6', INK, 0, 'Lora', 700); ctx.restore(); }
  });
} });

// ===== K — "Avrupa da kahveyi Osmanlı'dan tanıdı;" =====
SHOTS.push({ start: 34.82, end: 37.0, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 2.5);
  const cam = { x: 545 + hh[0], y: 900 + hh[1], z: 1.1 + lt * .025, r: 0 };
  kahvehaneBG(ctx, t, cam);
  applyCam(ctx, cam, 1);
  const pk = P(t, 35.36, .16) * (1 - P(t, 36.12, .16));
  let spout = null, rim = null;
  const sipK = ease(P(t, 36.4, .22)) * (1 - ease(P(t, 36.75, .2))), love = t >= 36.62;
  const OO = C(OTT, { x: 300, y: 1215, s: 450, flip: 1, t, armLen: 1.05, arms: { L: [.9, -2.2], R: { ik: [.3, -.66] } }, legs: { L: [.14, -.04], R: [.14, -.04] },
    face: { eyes: love ? 'happy' : 'normal', look: [1, .4], mouth: 'smirk', blink: blinkAt(t, .9) } });
  OO.prop = (c, k, p) => { if (k !== 'R') return; c.save(); c.translate(p[0], p[1]); c.rotate(.1 + pk * .8); const tip = drawIbrik(c, .1, .13, .26, 0, { lw: .011 }); spout = toScreen(c, tip[0], tip[1]); c.restore(); };
  const EO = C(EURO, { x: 790, y: 1215, s: 440, flip: -1, t, armLen: 1.1, arms: { L: [.3, -.1], R: { ik: lerpPt([.27, -.4], [.05, -.64], sipK) } }, legs: { L: [.12, -.05], R: [.12, -.05] }, blush: love,
    face: love ? { eyes: 'happy', mouth: 'grin' } : { eyes: t > 36.5 ? 'wide' : 'normal', look: [1, .3], mouth: sipK > .3 ? 'flat' : 'smile', browOne: t < 35.3 ? 1 : 0, blink: blinkAt(t, .2) } });
  EO.propFront = (c, k, p) => { if (k !== 'R') return; drawCup(c, p[0], p[1] - .01, .1, { zarf: true, lw: .011, fill: t > 35.6, rot: -sipK * .6 }); rim = toScreen(c, p[0], p[1] - .104); };
  drawStick(ctx, OO); drawStick(ctx, EO);
  inScreen(ctx, () => {
    if (pk > 0 && spout && rim) pour(ctx, spout, rim, t, 9, pk);
    if (rim && t > 35.9 && sipK < .4) steam(ctx, rim[0], rim[1] - 8, 90, t, P(t, 35.9, .3), 2, 7);
  });
  if (love) { const eh = hw(EO, [0, -.765]); for (let i = 0; i < 4; i++) { const u = clamp((t - 36.62 - i * .1) / .9); if (u > 0 && u < 1) { ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * u); heart(ctx, eh[0] - 90 + i * 60, eh[1] - 120 - u * 200, 26 + i * 4, '#ff4f7b', 4); ctx.restore(); } } }
  tag(ctx, 790, 590, 'AVRUPA', P(t, 34.86, .25), { size: 50, fill: '#dfe8ff', rot: .04 });
  tag(ctx, 300, 560, 'OSMANLI', P(t, 35.76, .25), { size: 50, fill: '#ffe08a', rot: -.04 });
} });

// ===== L — "\"coffee\" kelimesi bile \"kahve\"den geliyor." =====
SHOTS.push({ start: 37.0, end: 39.58, tr: 'whip', draw(ctx, lt, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  cardsBG(ctx, t);
  const mv = ease(P(t, 37.8, .35));
  wordCard(ctx, 540, 400, 'kahve', 'TÜRKÇE', P(t, 38.2, .3), { subFill: '#d8312b', border: '#1f55a8', rot: -.02 });
  downArrow(ctx, 540, 512, 612, P(t, 38.32, .14));
  wordCard(ctx, 540, 750, 'koffie', 'HOLLANDACA', P(t, 38.45, .3), { subFill: '#f08a24', rot: .025 });
  downArrow(ctx, 540, 862, 962, P(t, 38.6, .14));
  wordCard(ctx, 540, lerp(760, 1100, mv), 'coffee', 'İNGİLİZCE', P(t, 37.0, .3), { scale: lerp(1.25, 1, mv), rot: lerp(-.04, .02, mv) });
  const sp = P(t, 38.9, .6);
  if (sp > 0 && sp < 1) for (const [x, y, r, ph] of [[300, 330, 34, 0], [790, 300, 44, 1], [820, 480, 28, 2], [250, 470, 30, 3]]) { const a = Math.sin(Math.PI * clamp(sp * 1.3 - ph * .08)); sparkle(ctx, x, y, r * a, a); }
} });

// ===== M — "Yani bir dahaki kahvende, o dans eden keçilere bir teşekkür borçlusun." =====
SHOTS.push({ start: 39.58, end: 44.6, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 2.2);
  const cam = { x: 540 + hh[0], y: 920 + hh[1], z: 1.12 + lt * .012, r: 0 };
  kitchenBG(ctx, t, cam);
  applyCam(ctx, cam, 1);
  const gIn = P(t, 41.22, .25), bow = ease(P(t, 42.96, .3));
  [[215, 1240, 190, 0, 1], [865, 1240, 190, 2.4, -1]].forEach(([x, y, s, ph, fl], i) => {
    if (gIn <= 0) return;
    const o = Object.assign({ t, flip: fl, eyes: bow > .3 ? 'happy' : 'spiral', mouth: bow > .3 ? 'smile' : 'open', wag: true, earFlap: bow < .3, spots: i ? '#8a6a4a' : null }, goatDance(t, ph, 1 - bow));
    if (bow > 0) { o.rear = lerp(o.rear, -.3, bow); o.headRot = lerp(o.headRot || 0, .5, bow); }
    ctx.save(); ctx.translate(x, y); const sc = backOut(gIn); ctx.scale(sc, sc); ctx.translate(-x, -y);
    drawGoat(ctx, x, y, s, o);
    ctx.restore();
    puff(ctx, x, y - 140, 90 + 70 * P(t, 41.22, .3), t, '#ffffff', 3 + i, pulse(t, 41.22, .3) * .7);
  });
  if (gIn > 0) floatNotes(ctx, t, 120, 900, 840, 6, 9, P(t, 41.4, .3) * (1 - bow));
  const sip = ease(P(t, 39.64, .22)) * (1 - ease(P(t, 40.12, .3)));
  const toast = ease(P(t, 42.48, .22)) * (1 - ease(P(t, 43.7, .4)));
  let mugTop = null;
  const surprised = t >= 41.22 && t < 41.6, wink = t >= 42.96;
  const GO = C(GUY, { x: 540, y: 1240, s: 470, t, armLen: 1.1, legs: { L: [.13, -.04], R: [.13, -.04] },
    arms: { L: toast > 0 ? [lerp(.3, .9, toast), lerp(-.1, -2.2, toast)] : [.3, -.1], R: { ik: toast > 0 ? lerpPt([.24, -.4], [.2, -.8], toast) : lerpPt([.24, -.4], [.06, -.62], sip) } },
    blush: t > 40.1 && t < 41.2,
    face: wink ? { eyes: 'normal', eyesL: 'happy', mouth: 'smirk', look: [.3, 0] }
      : surprised ? { eyes: 'wide', mouth: 'o', browUp: 1, look: [(t * 4 % 2) < 1 ? -1 : 1, 0] }
      : t >= 41.6 ? { eyes: 'happy', mouth: 'grin' }
      : { eyes: sip > .4 || t > 40.1 ? 'happy' : 'normal', mouth: sip > .4 ? 'flat' : 'smile', blink: blinkAt(t, .4) } });
  GO.propFront = (c, k, p) => { if (k !== 'R') return; drawMug(c, p[0], p[1] + .04, .14, { lw: .012, rot: -sip * .5 }); mugTop = toScreen(c, p[0], p[1] + .04 - .16); };
  drawStick(ctx, GO);
  inScreen(ctx, () => { if (mugTop && sip < .3) steam(ctx, mugTop[0], mugTop[1], 100, t, .9, 3, 8); });
  if (toast > .8) { const a = .5 + .5 * Math.sin(t * 10); sparkle(ctx, hw(GO, [.2, -.8])[0] + 40, hw(GO, [.2, -.8])[1] - 110, 36 * a, a); }
  if (wink) sparkle(ctx, hw(GO, [-.1, -.8])[0] - 40, hw(GO, [-.1, -.8])[1] - 20, 30 * pulse(t, 42.96, .5), pulse(t, 42.96, .5));
} });
