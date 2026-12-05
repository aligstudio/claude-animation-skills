// ---------- kahve reel: places ----------

// ===== A: award stage =====
function curtain(ctx, side, t) {
  ctx.save(); if (side > 0) { ctx.translate(1080, 0); ctx.scale(-1, 1); }
  const sw = Math.sin(t * 1.3) * 6, tie = [120, 880];
  const sh = () => { ctx.beginPath(); ctx.moveTo(-300, -400); ctx.lineTo(300, -400); ctx.bezierCurveTo(270 + sw, 300, 165, 720, tie[0], tie[1]); ctx.bezierCurveTo(160, 980, 235 + sw, 1100, 275, 1240); ctx.lineTo(-300, 1240); ctx.closePath(); };
  sh(); ctx.fillStyle = '#a51e2a'; ctx.fill();
  ctx.save(); sh(); ctx.clip();
  for (let i = 0; i <= 7; i++) {
    const xt = -300 + i * 600 / 7, xb = -300 + i * 575 / 7, xm = tie[0] - 70 + i * 70 / 7;
    ctx.beginPath(); ctx.moveTo(xt, -400); ctx.quadraticCurveTo(xt * .5 + xm * .5, 300, xm, tie[1]); ctx.quadraticCurveTo(xm, 1050, xb, 1240);
    ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(70,0,12,.32)'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(xt + 30, -400); ctx.quadraticCurveTo(xt * .5 + xm * .5 + 14, 300, xm + 6, tie[1]); ctx.quadraticCurveTo(xm + 8, 1050, xb + 30, 1240);
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,140,140,.22)'; ctx.stroke();
  }
  const v = ctx.createLinearGradient(0, -400, 0, 1240); v.addColorStop(0, 'rgba(0,0,0,.25)'); v.addColorStop(.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.3)');
  ctx.fillStyle = v; ctx.fillRect(-320, -400, 700, 1700);
  ctx.restore();
  sh(); fillStroke(ctx, null, 7);
  ctx.beginPath(); ctx.ellipse(tie[0], tie[1], 62, 20, -.35, 0, TAU); fillStroke(ctx, '#e8b63c', 5);
  circle(ctx, tie[0] + 44, tie[1] + 26, 15); fillStroke(ctx, '#e8b63c', 4);
  ctx.restore();
}
function drawStage(ctx, t, floorY = 1180) {
  const g = ctx.createLinearGradient(0, -200, 0, floorY); g.addColorStop(0, '#24122c'); g.addColorStop(1, '#5a2550');
  ctx.fillStyle = g; ctx.fillRect(-900, -900, 2880, floorY + 900);
  // back wall stars/bulbs
  for (let i = 0; i < 14; i++) { const x = 60 + i * 74, on = (Math.floor(t * 4) + i) % 2; circle(ctx, x, 240, 9); ctx.fillStyle = on ? '#ffe9a0' : '#c9a24a'; ctx.fill(); }
  const fg = ctx.createLinearGradient(0, floorY, 0, floorY + 800); fg.addColorStop(0, '#a3683a'); fg.addColorStop(1, '#6e3f22');
  ctx.fillStyle = fg; ctx.fillRect(-900, floorY, 2880, 1800);
  for (let i = -16; i <= 16; i++) line(ctx, 540 + i * 44, floorY, 540 + i * 360, floorY + 1400, 3, 'rgba(60,30,15,.4)');
  line(ctx, -900, floorY, 1980, floorY, 8, INK);
}
function valance(ctx) {
  const y1 = 150;
  ctx.beginPath(); ctx.moveTo(-300, -400); ctx.lineTo(1380, -400); ctx.lineTo(1380, y1);
  for (let x = 1380; x > -300; x -= 140) ctx.quadraticCurveTo(x - 70, y1 + 74, x - 140, y1);
  ctx.closePath(); fillStroke(ctx, '#9b1a27', 7);
  ctx.beginPath(); for (let x = 1380; x > -300; x -= 140) { ctx.moveTo(x, y1 - 14); ctx.quadraticCurveTo(x - 70, y1 + 58, x - 140, y1 - 14); }
  ctx.lineWidth = 9; ctx.strokeStyle = '#e8b63c'; ctx.stroke();
}
function banner(ctx, x, y, w, str, size, o = {}) {
  const h = size * 1.6;
  for (const sd of [-1, 1]) { const ex = x + sd * w / 2; ctx.beginPath(); ctx.moveTo(ex - sd * 30, y - h * .2); ctx.lineTo(ex + sd * 95, y - h * .2); ctx.lineTo(ex + sd * 60, y + h * .22); ctx.lineTo(ex + sd * 95, y + h * .66); ctx.lineTo(ex - sd * 30, y + h * .66); ctx.closePath(); fillStroke(ctx, '#d9a845', 6); }
  rrect(ctx, x - w / 2, y - h / 2, w, h, 16); fillStroke(ctx, o.fill || '#fff3d6', 7);
  text(ctx, str, x, y + size * .06, size, o.col || '#b3202e', INK, 0, 'Poppins', 700);
}
function podium(ctx, cx, top, floor) {
  const blocks = [[cx - 390, cx - 150, top + 90, '#d7dde4', '2'], [cx + 150, cx + 390, top + 140, '#e0975a', '3'], [cx - 150, cx + 150, top, '#f2c230', '1']];
  for (const [x0, x1, ty, col, num] of blocks) {
    rrect(ctx, x0, ty, x1 - x0, floor - ty + 6, 8); fillStroke(ctx, col, 7);
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x0 + 8, ty + 8, x1 - x0 - 16, 14);
    ctx.fillStyle = 'rgba(30,10,40,.16)'; ctx.fillRect(x1 - 48, ty + 8, 40, floor - ty - 10);
    text(ctx, num, (x0 + x1) / 2, ty + 70, 96, '#fff', INK, 14, 'Poppins', 700); text(ctx, num, (x0 + x1) / 2, ty + 70, 96, '#fff', INK, 0, 'Poppins', 700);
  }
}
function trophy(ctx, x, y, s, o = {}) {   // (x,y) base centre; s = height
  const g1 = '#f6c83a', g2 = '#c9922a', lw = o.lw ?? Math.max(3, s * .03);
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  rrect(ctx, -s * .3, -s * .16, s * .6, s * .16, s * .03); fillStroke(ctx, '#5a3420', lw);
  rrect(ctx, -s * .14, -s * .12, s * .28, s * .07, s * .02); ctx.fillStyle = g1; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-s * .16, -s * .16); ctx.lineTo(s * .16, -s * .16); ctx.lineTo(s * .06, -s * .42); ctx.lineTo(-s * .06, -s * .42); ctx.closePath(); fillStroke(ctx, g2, lw);
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * s * .37, -s * .74, s * .13, s * .15, 0, 0, TAU); ctx.lineWidth = s * .07 + lw * 2; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = s * .07; ctx.strokeStyle = g1; ctx.stroke(); }
  const bowl = () => { ctx.beginPath(); ctx.moveTo(-s * .38, -s); ctx.lineTo(s * .38, -s); ctx.bezierCurveTo(s * .38, -s * .55, s * .2, -s * .42, 0, -s * .42); ctx.bezierCurveTo(-s * .2, -s * .42, -s * .38, -s * .55, -s * .38, -s); ctx.closePath(); };
  bowl(); ctx.fillStyle = g1; ctx.fill();
  ctx.save(); bowl(); ctx.clip(); ctx.fillStyle = 'rgba(120,70,0,.22)'; ctx.fillRect(s * .12, -s * 1.1, s * .4, s * .8); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-s * .27, -s * .95, s * .07, s * .38); ctx.restore();
  bowl(); fillStroke(ctx, null, lw);
  ellipse(ctx, 0, -s, s * .38, s * .07); fillStroke(ctx, g2, lw);
  drawBean(ctx, 0, -s * .7, s * .13, -.5, .85, lw * .8);
  ctx.restore();
}
function spotlight(ctx, x0, y0, x1, y1, w0, w1, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(255,244,200,${.32 * a})`); g.addColorStop(1, `rgba(255,244,200,${.1 * a})`);
  ctx.beginPath(); ctx.moveTo(x0 - w0 / 2, y0); ctx.lineTo(x0 + w0 / 2, y0); ctx.lineTo(x1 + w1 / 2, y1); ctx.lineTo(x1 - w1 / 2, y1); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  const p = ctx.createRadialGradient(x1, y1, 10, x1, y1, w1 * .6); p.addColorStop(0, `rgba(255,244,200,${.4 * a})`); p.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.save(); ctx.translate(x1, y1); ctx.scale(1, .22); ctx.translate(-x1, -y1); ctx.fillStyle = p; ctx.fillRect(x1 - w1, y1 - w1, w1 * 2, w1 * 2); ctx.restore();
  ctx.restore();
}

// ===== Ethiopian highlands =====
function mesa(ctx, x, base, w, h, col, top, seed, edge) {
  const R = rng(seed), pts = [[x - w / 2, base]];
  for (let i = 1; i <= 4; i++) pts.push([x - w / 2 + w * .14 * i / 4 + (R() - .5) * w * .03, base - h * i / 4 + (R() - .5) * h * .05]);
  for (let i = 1; i < 6; i++) pts.push([x - w * .36 + w * .72 * i / 6, base - h - (R() - .3) * h * .03]);
  for (let i = 4; i >= 1; i--) pts.push([x + w / 2 - w * .14 * i / 4 + (R() - .5) * w * .03, base - h * i / 4 + (R() - .5) * h * .05]);
  pts.push([x + w / 2, base]);
  path(ctx, pts); ctx.fillStyle = col; ctx.fill();
  ctx.save(); path(ctx, pts); ctx.clip();
  ctx.fillStyle = top; ctx.fillRect(x - w, base - h - 20, w * 2, h * .12 + 20);
  ctx.strokeStyle = edge || 'rgba(60,70,110,.18)'; ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) { const sx = x - w * .32 + R() * w * .64; ctx.beginPath(); ctx.moveTo(sx, base - h * .86); ctx.lineTo(sx + (R() - .5) * 20, base - h * (.3 + R() * .4)); ctx.stroke(); }
  ctx.fillStyle = 'rgba(40,50,90,.12)'; ctx.fillRect(x + w * .1, base - h - 30, w, h + 40);
  ctx.restore();
  path(ctx, pts); ctx.lineWidth = 3; ctx.strokeStyle = edge || 'rgba(60,70,110,.35)'; ctx.stroke();
}
function hills(ctx, y, col, edge, seed, amp = 40) {
  const R = rng(seed), ph = R() * 10, f1 = .004 + R() * .002, f2 = .011 + R() * .004;
  ctx.beginPath(); ctx.moveTo(-900, 2800);
  for (let x = -900; x <= 1980; x += 20) ctx.lineTo(x, y - Math.sin(x * f1 + ph) * amp - Math.sin(x * f2 + ph * 2) * amp * .35);
  ctx.lineTo(1980, 2800); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = edge; ctx.stroke();
}
function acacia(ctx, x, base, s, col = '#3f7d3a', lw = 5) {
  ctx.lineCap = 'round';
  const tr = (w, c) => { ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x + s * .05, base - s * .4, x - s * .02, base - s * .64);
    ctx.moveTo(x + s * .02, base - s * .35); ctx.quadraticCurveTo(x + s * .25, base - s * .5, x + s * .33, base - s * .7);
    ctx.moveTo(x, base - s * .5); ctx.quadraticCurveTo(x - s * .2, base - s * .58, x - s * .3, base - s * .7); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); };
  tr(s * .06 + lw * 2, INK); tr(s * .06, '#6b4a2e');
  const bl = [[-.3, -.74, .3], [0, -.8, .34], [.32, -.74, .3], [.14, -.86, .26], [-.16, -.85, .26]];
  const can = () => { ctx.beginPath(); bl.forEach(([bx, by, br]) => { ctx.moveTo(x + (bx + br) * s, base + by * s); ctx.ellipse(x + bx * s, base + by * s, br * s, br * s * .32, 0, 0, TAU); }); };
  can(); ctx.lineWidth = lw * 2; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); can(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(x - s * .8, base - s * 1.0, s * 1.6, s * .13); ctx.fillStyle = 'rgba(0,30,10,.2)'; ctx.fillRect(x - s * .8, base - s * .76, s * 1.6, s * .2); ctx.restore();
}
function tuft(ctx, x, y, s, t, col = '#3e7a35') {
  ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, s * .2); ctx.lineCap = 'round';
  for (const a of [-.55, 0, .55]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + a * s * .6, y - s * .6, x + a * s + Math.sin(t * 2 + x) * s * .08, y - s * (1 - Math.abs(a) * .3)); ctx.stroke(); }
}
function grassGround(ctx, y, t, seed = 5, c1 = '#93d265', c2 = '#5e9f45') {
  const g = ctx.createLinearGradient(0, y, 0, y + 900); g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.beginPath(); ctx.moveTo(-900, 2900); for (let x = -900; x <= 1980; x += 40) ctx.lineTo(x, y + Math.sin(x * .004 + seed) * 14);
  ctx.lineTo(1980, 2900); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#3e7a35'; ctx.stroke();
  const R = rng(seed);
  for (let i = 0; i < 46; i++) { const tx = -400 + R() * 1900, ty = y + 30 + Math.pow(R(), 1.4) * 800, s = 12 + (ty - y) * .05; tuft(ctx, tx, ty, s, t); }
  for (let i = 0; i < 26; i++) { const fx = -300 + R() * 1700, fy = y + 40 + R() * 700, r = 5 + (fy - y) * .012; circle(ctx, fx, fy, r); ctx.fillStyle = R() < .5 ? '#fff6d0' : '#ffd23a'; ctx.fill(); }
}
function highlandsBG(ctx, t, cam, o = {}) {
  const hz = o.horizon || 980;
  applyCam(ctx, cam, .05); drawSky(ctx, o.skyTop || '#4fb0ea', o.skyBot || '#fde6b6', -300, hz);
  if (o.sun) { applyCam(ctx, cam, .07); drawSun(ctx, o.sun[0], o.sun[1], o.sun[2], t, o.sunPow || 1); }
  applyCam(ctx, cam, .1); drawCloud(ctx, 180 + t * 7, 330, 100, 11); drawCloud(ctx, 860 + t * 5, 230, 80, 12, .95); drawCloud(ctx, 600 + t * 6, 500, 55, 13, .9);
  applyCam(ctx, cam, .18);
  mesa(ctx, 140, hz - 10, 560, 330, '#9fb6d8', '#bccde8', 1); mesa(ctx, 860, hz, 680, 420, '#94add3', '#b4c7e4', 2); mesa(ctx, 500, hz + 20, 420, 210, '#adc1e0', '#c8d7ee', 3);
  applyCam(ctx, cam, .3); hills(ctx, hz + 30, '#9ccc76', '#79a95a', 21, 34);
  for (const [ax, as] of [[60, 120], [380, 90], [760, 110], [1020, 80]]) acacia(ctx, ax, hz + 40 - Math.sin(ax * .01) * 10, as, '#5e9a4f', 3);
  applyCam(ctx, cam, .55); hills(ctx, hz + 120, '#86c45f', '#5f9c46', 22, 46);
  for (const [ax, as] of (o.acacias || [[120, 230], [980, 260]])) acacia(ctx, ax, hz + 140, as, '#3f8a42', 5);
  applyCam(ctx, cam, 1); grassGround(ctx, o.ground || 1150, t, o.seed || 5);
}

// ===== monastery (Ethiopian round church) =====
function juniper(ctx, x, base, h, col = '#2f6b45') {
  const w = h * .28;
  ctx.beginPath(); ctx.moveTo(x, base - h); ctx.quadraticCurveTo(x + w * 1.1, base - h * .45, x + w * .7, base - h * .05); ctx.lineTo(x - w * .7, base - h * .05); ctx.quadraticCurveTo(x - w * 1.1, base - h * .45, x, base - h); ctx.closePath();
  fillStroke(ctx, col, 5);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(0,20,10,.2)'; ctx.fillRect(x, base - h, w, h); ctx.restore();
  line(ctx, x, base - h * .05, x, base, 8, '#5a3d28');
}
function roundChurch(ctx, x, base, s, t, door = 0) {
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  const lw = 6 / s;
  const wall = () => { ctx.beginPath(); ctx.moveTo(-230, -330); ctx.lineTo(230, -330); ctx.lineTo(230, 0); ctx.ellipse(0, 0, 230, 40, 0, 0, Math.PI); ctx.closePath(); };
  wall(); const g = ctx.createLinearGradient(-230, 0, 230, 0); g.addColorStop(0, '#d9c39a'); g.addColorStop(.35, '#f7ebcf'); g.addColorStop(1, '#bfa57c'); ctx.fillStyle = g; ctx.fill();
  ctx.save(); wall(); ctx.clip(); ctx.fillStyle = '#b39773'; ctx.fillRect(-240, -60, 480, 120);
  ctx.strokeStyle = 'rgba(90,60,30,.35)'; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { const sx = -220 + i * 40; ctx.strokeRect(sx, -58, 40, 26); ctx.strokeRect(sx + 20, -32, 40, 30); } ctx.restore();
  wall(); fillStroke(ctx, null, lw);
  for (const wx of [-150, 150]) { ctx.beginPath(); ctx.moveTo(wx - 22, -170); ctx.lineTo(wx - 22, -220); ctx.arc(wx, -220, 22, Math.PI, 0); ctx.lineTo(wx + 22, -170); ctx.closePath(); fillStroke(ctx, '#3a2a22', lw * .8); }
  const arch = () => { ctx.beginPath(); ctx.moveTo(-58, 30); ctx.lineTo(-58, -150); ctx.arc(0, -150, 58, Math.PI, 0); ctx.lineTo(58, 30); ctx.closePath(); };
  arch(); fillStroke(ctx, '#2a1a14', lw);
  if (door < 1) {
    const lwid = 58 * (1 - door * .85);
    for (const sd of [-1, 1]) {
      ctx.save(); arch(); ctx.clip();
      ctx.beginPath(); ctx.rect(sd < 0 ? -58 : 58 - lwid, -210, lwid, 240); ctx.fillStyle = '#8a5a33'; ctx.fill();
      ctx.strokeStyle = 'rgba(50,25,10,.6)'; ctx.lineWidth = 3; for (let k = 1; k < 3; k++) { const px = (sd < 0 ? -58 : 58 - lwid) + lwid * k / 3; line(ctx, px, -210, px, 30, 3, 'rgba(50,25,10,.6)'); }
      ctx.restore();
    }
    arch(); fillStroke(ctx, null, lw);
  }
  const roof = () => { ctx.beginPath(); ctx.moveTo(-285, -318); ctx.lineTo(0, -650); ctx.lineTo(285, -318); ctx.ellipse(0, -318, 285, 46, 0, 0, Math.PI); ctx.closePath(); };
  roof(); const rg = ctx.createLinearGradient(-285, 0, 285, 0); rg.addColorStop(0, '#b98f45'); rg.addColorStop(.4, '#e2bd6c'); rg.addColorStop(1, '#a07a38'); ctx.fillStyle = rg; ctx.fill();
  ctx.save(); roof(); ctx.clip(); ctx.strokeStyle = 'rgba(110,70,20,.45)'; ctx.lineWidth = 4;
  for (let i = -9; i <= 9; i++) { ctx.beginPath(); ctx.moveTo(0, -650); ctx.lineTo(i * 34, -270); ctx.stroke(); }
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(0, -318 - k * 70, 285 - k * 62, 46 - k * 9, 0, 0, Math.PI); ctx.stroke(); }
  ctx.restore();
  roof(); fillStroke(ctx, null, lw);
  line(ctx, 0, -650, 0, -735, 7 / s + 4, INK); line(ctx, 0, -650, 0, -735, 4, '#d9b44a');
  for (const [ey, er] of [[-690, 15], [-730, 11]]) { ellipse(ctx, 0, ey, er * .8, er); fillStroke(ctx, '#fbf6ea', lw * .7); }
  ctx.restore();
}
function monasteryBG(ctx, t, cam, o = {}) {
  const hz = o.horizon || 1000;
  applyCam(ctx, cam, .05); drawSky(ctx, '#f0874a', '#fde3a3', -300, hz);
  applyCam(ctx, cam, .07); drawSun(ctx, o.sunX || 300, o.sunY || 640, 75, t, .85);
  applyCam(ctx, cam, .12); drawCloud(ctx, 760 + t * 5, 300, 90, 31, .85); drawCloud(ctx, 200 + t * 4, 220, 70, 32, .75);
  applyCam(ctx, cam, .2); hills(ctx, hz - 60, '#c98a7a', '#a8706a', 41, 50); hills(ctx, hz, '#b98472', '#966058', 42, 38);
  const cd = o.churchDepth ?? .5;
  applyCam(ctx, cam, cd); hills(ctx, hz + 70, '#9db464', '#738a45', 43, 30);
  const cx = o.churchX ?? 620, js = (o.churchS || .8) / .8; for (const [jx, jh] of [[cx - 380 * js, 330], [cx - 300 * js, 260], [cx + 330 * js, 300], [cx + 410 * js, 360]]) juniper(ctx, jx, (o.churchBase ?? hz + 90) - 10, jh * Math.min(js, 1.4));
  roundChurch(ctx, o.churchX ?? 620, o.churchBase ?? hz + 90, o.churchS || .8, t, o.door || 0);
  applyCam(ctx, cam, 1);
  const gy = o.ground || 1150;
  const g = ctx.createLinearGradient(0, gy, 0, gy + 800); g.addColorStop(0, '#e0b67c'); g.addColorStop(1, '#b98a55');
  ctx.beginPath(); ctx.moveTo(-900, 2900); for (let x = -900; x <= 1980; x += 40) ctx.lineTo(x, gy + Math.sin(x * .005) * 10); ctx.lineTo(1980, 2900); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#8f6236'; ctx.stroke();
  const R = rng(77); for (let i = 0; i < 26; i++) { const sx = -200 + R() * 1500, sy = gy + 40 + R() * 600, r = 8 + (sy - gy) * .03; ellipse(ctx, sx, sy, r * 1.4, r * .7); ctx.fillStyle = 'rgba(120,80,40,.35)'; ctx.fill(); }
}

// ===== Yemen at night =====
function nightStars(ctx, t, n = 90, seed = 31) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const x = R() * 1600 - 260, y = R() * 1000 - 260, r = 1.5 + R() * 3, sp = 1 + R() * 3, ph = R() * 10; const tw = .55 + .45 * Math.sin(t * sp + ph); circle(ctx, x, y, r); ctx.fillStyle = `rgba(255,250,220,${tw})`; ctx.fill(); }
}
function fullMoon(ctx, x, y, r) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, r * .8, x, y, r * 4); g.addColorStop(0, 'rgba(255,240,190,.35)'); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); ctx.restore();
  circle(ctx, x, y, r); fillStroke(ctx, '#fff3c4', 4, 'rgba(200,170,100,.8)');
  for (const [cx, cy, cr] of [[-.3, -.2, .2], [.25, .15, .14], [-.05, .35, .1], [.35, -.3, .08]]) { circle(ctx, x + cx * r, y + cy * r, cr * r); ctx.fillStyle = 'rgba(220,190,120,.45)'; ctx.fill(); }
}
function towerHouse(ctx, x, base, w, h, seed, o = {}) {
  const R = rng(seed), lit = o.lit ?? .65, col = o.col || '#7a4f36', trim = o.trim || '#ebe1cc', lw = o.lw ?? 4;
  const x0 = x - w / 2, top = base - h;
  const body = () => { ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x0 + w * .03, top); ctx.lineTo(x0 + w * .97, top); ctx.lineTo(x0 + w, base); ctx.closePath(); };
  body(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); body(); ctx.clip(); ctx.fillStyle = 'rgba(10,5,30,.25)'; ctx.fillRect(x + w * .2, top, w, h);
  const fl = Math.max(3, Math.round(h / (o.floorH || 110)));
  for (let f = 0; f < fl; f++) {
    const fb = base - h * f / fl, ft = base - h * (f + 1) / fl, fh = fb - ft;
    ctx.fillStyle = trim; ctx.fillRect(x0, ft + fh * .05, w, Math.max(4, fh * .06));
    ctx.fillStyle = trim; for (let zx = x0; zx < x0 + w; zx += 18) { ctx.beginPath(); ctx.moveTo(zx, ft + fh * .11); ctx.lineTo(zx + 9, ft + fh * .19); ctx.lineTo(zx + 18, ft + fh * .11); ctx.closePath(); ctx.fill(); }
    const n = w > 170 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const wx = x0 + w * (i + .5) / n, ww = Math.min(w / n * .46, fh * .34), wh = fh * .3, wy = fb - fh * .2 - wh, on = R() < lit;
      ctx.fillStyle = trim; rrect(ctx, wx - ww / 2 - 7, wy - ww / 2 - 7, ww + 14, wh + ww / 2 + 14, 5); ctx.fill();
      ctx.fillStyle = on ? '#ffcf6b' : '#251c2c'; ctx.fillRect(wx - ww / 2, wy, ww, wh);
      const qc = ['#ff5a4a', '#ffd84a', '#4ad07a', '#4aa8ff', '#ff5a4a'];
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(wx, wy); ctx.arc(wx, wy, ww / 2, Math.PI + k * Math.PI / 4, Math.PI + (k + 1) * Math.PI / 4); ctx.closePath(); ctx.fillStyle = on ? qc[(k + seed) % 5] : '#2c2236'; ctx.fill(); }
      line(ctx, wx - ww / 2, wy, wx + ww / 2, wy, 3, trim); line(ctx, wx, wy, wx, wy + wh, 3, trim);
      if (on && o.glow !== false) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(wx, wy + wh / 2, 2, wx, wy + wh / 2, ww * 1.6); g.addColorStop(0, 'rgba(255,190,90,.35)'); g.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = g; ctx.fillRect(wx - ww * 2, wy - ww * 2, ww * 4, ww * 4); ctx.restore(); }
    }
  }
  ctx.restore();
  ctx.fillStyle = trim; for (let zx = x0 + w * .03; zx < x0 + w * .97 - 10; zx += 26) { ctx.beginPath(); ctx.moveTo(zx, top); ctx.lineTo(zx + 13, top - 22); ctx.lineTo(zx + 26, top); ctx.closePath(); ctx.fill(); }
  body(); fillStroke(ctx, null, lw);
}
function yemenNightBG(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, .04); drawSky(ctx, '#0d1035', '#463b7d', -300, 1150); nightStars(ctx, t);
  applyCam(ctx, cam, .06); fullMoon(ctx, o.moonX || 790, o.moonY || 330, 78);
  applyCam(ctx, cam, .15);
  ctx.beginPath(); ctx.moveTo(-600, 1300); for (let x = -600; x <= 1700; x += 30) ctx.lineTo(x, 780 - Math.abs(Math.sin(x * .004 + 1)) * 210 - Math.sin(x * .013) * 30); ctx.lineTo(1700, 1300); ctx.closePath(); ctx.fillStyle = '#2a2556'; ctx.fill();
  applyCam(ctx, cam, .3);
  const R = rng(55);
  for (let i = 0; i < 14; i++) { const bx = -300 + i * 120 + R() * 40, bw = 80 + R() * 50, bh = 140 + R() * 170; ctx.fillStyle = '#1d1838'; ctx.fillRect(bx, 960 - bh, bw, bh + 400);
    for (let k = 0; k < 4; k++) if (R() < .5) { ctx.fillStyle = 'rgba(255,200,110,.8)'; ctx.fillRect(bx + 14 + R() * (bw - 30), 960 - bh + 20 + R() * (bh - 40), 9, 13); } }
  applyCam(ctx, cam, o.cityDepth ?? .6);
  const hb = o.houseBase ?? 1700;
  ctx.fillStyle = '#1a1533'; ctx.fillRect(-900, 1000, 2880, 1600);
  for (const [hx, hw, hh, sd] of (o.houses || [[80, 200, 860, 1], [300, 180, 1010, 2], [530, 220, 800, 3], [770, 190, 960, 4], [1000, 210, 880, 5]])) towerHouse(ctx, hx, hb, hw, hh, sd, { floorH: 128 });
}

// ===== parchment map =====
const MAPP = { lon0: 36.6, lat0: 28, kx: 46, ky: 52 };
const mapXY = (lon, lat) => [540 + (lon - MAPP.lon0) * MAPP.kx, 960 - (lat - MAPP.lat0) * MAPP.ky];
const SEAS = {
  red: [[32.55, 29.97], [32.62, 29.6], [32.75, 29.15], [33.1, 28.4], [33.55, 27.6], [33.85, 27.15], [34.25, 26.4], [34.6, 25.3], [35.0, 24.5], [35.5, 23.9], [35.6, 23.2], [36.4, 22.3], [36.9, 21.6], [37.25, 20.7], [37.2, 19.6], [37.5, 18.8], [38.3, 18.1], [38.8, 17.0], [39.35, 15.9], [39.5, 15.6], [40.2, 15.0], [40.8, 14.5], [41.6, 13.6], [42.3, 13.0], [42.9, 12.6], [43.3, 12.4], [43.1, 11.9], [43.2, 11.5], [44.0, 10.9], [44.6, 10.45], [45.5, 10.6], [46.8, 10.9], [48.0, 11.2], [49.5, 11.4], [51.3, 11.85], [53, 11.5], [53, 8], [62, 8], [62, 17], [52.2, 16.0], [51.0, 15.4], [49.5, 14.65], [48.0, 14.0], [46.8, 13.5], [45.6, 13.0], [45.0, 12.8], [44.3, 12.65], [43.5, 12.65], [43.3, 13.2], [43.25, 13.35], [43.05, 14.1], [42.95, 14.8], [42.75, 15.6], [42.6, 16.4], [42.55, 16.9], [42.0, 17.6], [41.5, 18.4], [41.08, 19.1], [40.3, 20.15], [39.6, 21.0], [39.15, 21.5], [39.0, 22.3], [38.9, 22.8], [38.4, 23.6], [38.05, 24.1], [37.3, 25.0], [36.5, 26.2], [35.7, 27.35], [35.2, 28.0], [34.6, 28.1], [34.85, 28.6], [34.95, 29.3], [35.0, 29.53], [34.9, 29.5], [34.68, 28.98], [34.5, 28.5], [34.35, 28.0], [34.25, 27.73], [33.95, 27.95], [33.6, 28.25], [33.2, 28.8], [32.9, 29.4], [32.7, 29.85]],
  med: [[18, 30.5], [24.0, 32.0], [25.15, 31.57], [26.5, 31.45], [27.25, 31.35], [28.3, 31.05], [28.95, 30.85], [29.9, 31.2], [30.35, 31.45], [31.0, 31.58], [31.8, 31.5], [32.3, 31.28], [33.0, 31.12], [33.8, 31.13], [34.45, 31.5], [34.77, 32.08], [34.95, 32.82], [35.2, 33.27], [35.5, 33.9], [35.84, 34.44], [35.88, 34.9], [35.78, 35.52], [35.95, 36.07], [36.17, 36.59], [35.79, 36.77], [35.38, 36.57], [34.64, 36.8], [33.88, 36.32], [32.83, 36.02], [32.0, 36.54], [31.4, 36.77], [30.7, 36.89], [30.57, 36.6], [30.15, 36.3], [29.64, 36.2], [29.11, 36.62], [28.64, 36.83], [28.27, 36.85], [27.69, 36.72], [27.43, 37.03], [27.27, 37.37], [27.25, 37.86], [26.6, 38.1], [26.3, 38.32], [26.7, 38.45], [27.0, 38.45], [26.8, 38.8], [26.9, 39.07], [26.7, 39.32], [26.9, 39.55], [26.07, 39.48], [26.1, 39.9], [26.2, 40.02], [26.18, 40.06], [26.27, 40.22], [26.45, 40.38], [26.65, 40.52], [26.85, 40.62], [26.5, 40.67], [26.08, 40.72], [25.88, 40.85], [24.5, 40.9], [23.0, 40.4], [18, 40.5]],
  marmara: [[26.68, 40.38], [27.0, 40.55], [27.51, 40.98], [28.0, 41.0], [28.25, 41.07], [28.58, 41.02], [28.98, 41.0], [29.03, 40.99], [29.2, 40.85], [29.4, 40.8], [29.9, 40.76], [29.45, 40.72], [29.27, 40.66], [29.0, 40.55], [29.1, 40.43], [28.88, 40.38], [28.3, 40.4], [27.97, 40.37], [27.8, 40.4], [27.85, 40.5], [27.5, 40.38], [27.2, 40.42], [26.85, 40.38]],
  dard: [[26.18, 40.02], [26.4, 40.12], [26.55, 40.25], [26.74, 40.4], [26.66, 40.45], [26.45, 40.3], [26.3, 40.17], [26.14, 40.08]],
  bosp: [[28.96, 41.0], [29.04, 41.04], [29.07, 41.15], [29.13, 41.24], [29.03, 41.26], [29.0, 41.15], [28.97, 41.06]],
  black: [[29.12, 41.23], [29.6, 41.18], [30.6, 41.1], [31.4, 41.3], [31.8, 41.45], [32.4, 41.75], [33.5, 42.0], [34.5, 41.95], [35.15, 42.02], [35.5, 41.65], [36.33, 41.29], [37.0, 41.15], [37.9, 41.0], [39.7, 41.0], [40.5, 41.05], [41.6, 41.6], [41.7, 42.5], [41.5, 46], [28.6, 46], [28.65, 44.17], [27.9, 43.2], [27.47, 42.5], [27.7, 42.42], [27.98, 41.88], [28.1, 41.63], [28.7, 41.35], [29.05, 41.25]],
};
const ISLES = {
  cyprus: [[32.27, 35.1], [32.9, 35.4], [33.6, 35.36], [34.6, 35.69], [34.55, 35.58], [33.95, 35.2], [34.08, 34.98], [33.6, 34.82], [33.0, 34.6], [32.4, 34.75], [32.3, 34.9]],
  crete: [[23.5, 35.3], [24.3, 35.36], [25.0, 35.42], [25.7, 35.3], [26.32, 35.28], [26.2, 35.0], [25.5, 34.98], [24.7, 34.93], [24.0, 35.1], [23.5, 35.2]],
  rhodes: [[27.85, 36.45], [28.25, 36.45], [28.15, 36.0], [27.75, 35.9], [27.7, 36.15]],
  lesbos: [[25.85, 39.2], [26.2, 39.38], [26.6, 39.3], [26.45, 39.0], [26.05, 39.05]],
  chios: [[25.85, 38.55], [26.15, 38.6], [26.15, 38.25], [25.95, 38.2]],
  samos: [[26.6, 37.8], [27.05, 37.75], [26.95, 37.65], [26.6, 37.68]],
};
const NILE = [[30.4, 31.45], [30.9, 30.6], [31.24, 30.05], [31.1, 29.3], [30.85, 28.3], [31.2, 27.2], [31.9, 26.4], [32.64, 25.69], [32.9, 24.6], [32.9, 24.09], [32.4, 23.2], [31.35, 21.8], [30.6, 20.6], [30.48, 19.17], [31.6, 18.5], [32.4, 18.9], [33.32, 19.53], [33.98, 17.7], [33.4, 16.4], [32.53, 15.6], [33.6, 13.8], [34.6, 12.0]];
const DAMIETTA = [[31.8, 31.5], [31.4, 30.7], [31.24, 30.05]];
function polyLL(ctx, pts, close = true) { ctx.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = mapXY(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); if (close) ctx.closePath(); }
function drawMap(ctx, t) {
  const g = ctx.createRadialGradient(540, 900, 300, 540, 900, 1600); g.addColorStop(0, '#f6e6bd'); g.addColorStop(1, '#d9bb83');
  ctx.fillStyle = g; ctx.fillRect(-1400, -1400, 3880, 4800);
  const R = rng(17);
  for (let i = 0; i < 40; i++) { const x = -300 + R() * 1700, y = -100 + R() * 2200, r = 30 + R() * 120; circle(ctx, x, y, r); ctx.fillStyle = `rgba(160,110,50,${.03 + R() * .04})`; ctx.fill(); }
  for (const k in SEAS) {
    polyLL(ctx, SEAS[k]); ctx.fillStyle = '#9fcac4'; ctx.fill();
    ctx.save(); polyLL(ctx, SEAS[k]); ctx.clip(); polyLL(ctx, SEAS[k]); ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(70,130,130,.3)'; ctx.stroke(); ctx.restore();
  }
  for (const k in SEAS) { polyLL(ctx, SEAS[k]); ctx.lineWidth = 4; ctx.strokeStyle = '#5a4630'; ctx.lineJoin = 'round'; ctx.stroke(); }
  for (const k in ISLES) { polyLL(ctx, ISLES[k]); fillStroke(ctx, '#efd9aa', 3.5, '#5a4630'); }
  for (const [pts, w] of [[NILE, 7], [DAMIETTA, 5]]) { polyLL(ctx, pts, false); ctx.lineWidth = w + 4; ctx.strokeStyle = '#5a4630'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = '#7fb8b4'; ctx.stroke(); }
  ctx.strokeStyle = 'rgba(60,110,110,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const [lo, la] of [[38.3, 20.2], [36.2, 24.2], [40.6, 16.2], [30.5, 33.6], [27.6, 34.3], [33.6, 33.8], [33.2, 42.9], [37.5, 42.6], [47.2, 12.2], [28.6, 38.6]]) {
    const [x, y] = mapXY(lo, la); for (const dy of [0, 16]) { ctx.beginPath(); ctx.moveTo(x - 22, y + dy); ctx.quadraticCurveTo(x - 11, y + dy - 9, x, y + dy); ctx.quadraticCurveTo(x + 11, y + dy + 9, x + 22, y + dy); ctx.stroke(); }
  }
  const lab = (s, lo, la, rot = 0, size = 34) => { const [x, y] = mapXY(lo, la); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `italic 600 ${size}px Lora`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(40,80,90,.75)'; ctx.fillText(s, 0, 0); ctx.restore(); };
  lab('Kızıldeniz', 37.6, 21.6, 1.07); lab('Akdeniz', 30.0, 33.2); lab('Karadeniz', 34.0, 43.0);
  const [px, py] = mapXY(30.9, 29.95);
  for (const [dx, s] of [[0, 34], [42, 26], [-36, 20]]) { ctx.beginPath(); ctx.moveTo(px + dx - s, py); ctx.lineTo(px + dx, py - s * 1.1); ctx.lineTo(px + dx + s, py); ctx.closePath(); fillStroke(ctx, '#e7c27a', 3, '#5a4630'); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(120,80,30,.3)'; ctx.fillRect(px + dx, py - s * 1.2, s, s * 1.2); ctx.restore(); }
}
const CITIES = { yemen: [44.2, 15.35], mekke: [39.83, 21.42], kahire: [31.24, 30.04], istanbul: [28.98, 41.01] };
const ROUTE = [['yemen', 'mekke', [42.6, 18.8]], ['mekke', 'kahire', [36.0, 27.8]], ['kahire', 'istanbul', [27.2, 35.6]]];
function routePt(seg, u) {
  const [a, b, c] = ROUTE[seg], A = CITIES[a], B = CITIES[b], iu = 1 - u;
  return mapXY(iu * iu * A[0] + 2 * iu * u * c[0] + u * u * B[0], iu * iu * A[1] + 2 * iu * u * c[1] + u * u * B[1]);
}
function drawRoute(ctx, prog, t) {   // prog 0..3 (segments done)
  ctx.save(); ctx.lineCap = 'round';
  for (let s = 0; s < 3; s++) {
    const u1 = clamp(prog - s); if (u1 <= 0) break;
    const pts = []; for (let i = 0; i <= 40; i++) pts.push(routePt(s, u1 * i / 40));
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
    ctx.setLineDash([26, 18]); ctx.lineDashOffset = -t * 60; ctx.lineWidth = 11; ctx.strokeStyle = '#8a2f1e'; ctx.stroke();
  }
  ctx.setLineDash([]); ctx.restore();
}
function mapPin(ctx, x, y, k, col = '#d8312b') {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); const sc = backOut(clamp(k)); ctx.scale(sc, sc);
  ellipse(ctx, 0, 0, 18, 7); ctx.fillStyle = 'rgba(60,30,10,.3)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-30, -40, -34, -78, 0, -80); ctx.bezierCurveTo(34, -78, 30, -40, 0, 0); ctx.closePath(); fillStroke(ctx, col, 5);
  circle(ctx, 0, -55, 12); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
}
function mapLabel(ctx, x, y, str, k, size = 46) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); const sc = backOut(clamp(k)); ctx.scale(sc, sc);
  ctx.font = `700 ${size}px Lora`; const w = ctx.measureText(str).width + size * .8, h = size * 1.3;
  rrect(ctx, -w / 2, -h / 2, w, h, 10); fillStroke(ctx, '#fff6dc', 4, '#5a4630');
  ctx.font = `700 ${size}px Lora`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#4a2a1a'; ctx.fillText(str, 0, size * .05);
  ctx.restore();
}

// ===== Istanbul coffeehouse, 1554 =====
function skyline(ctx, x0, base, s, col) {
  ctx.save(); ctx.translate(x0, base); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.fillRect(-40, -60, 760, 200);
  const dome = (x, r, h) => { ctx.fillRect(x - r, -h, r * 2, h); ctx.beginPath(); ctx.arc(x, -h, r, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 3, -h - r - 22, 6, 22); circle(ctx, x, -h - r - 26, 6); ctx.fill(); };
  const minaret = (x, h, w = 14) => { ctx.fillRect(x - w / 2, -h, w, h); ctx.fillRect(x - w / 2 - 6, -h * .72, w + 12, 7); ctx.beginPath(); ctx.moveTo(x - w / 2 - 2, -h); ctx.lineTo(x, -h - w * 3.4); ctx.lineTo(x + w / 2 + 2, -h); ctx.closePath(); ctx.fill(); };
  for (const [x, r, h] of [[120, 45, 80], [70, 24, 70], [175, 24, 70], [470, 70, 120], [400, 34, 100], [545, 34, 100], [640, 30, 70]]) dome(x, r, h);
  for (const [x, h] of [[20, 230], [225, 220], [360, 270], [585, 270], [700, 190]]) minaret(x, h);
  ctx.restore();
}
function ottomanArch(ctx, x0, x1, yb, ys, yt) {
  const xm = (x0 + x1) / 2;
  ctx.moveTo(x0, yb); ctx.lineTo(x0, ys); ctx.quadraticCurveTo(x0, yt + (ys - yt) * .25, xm, yt); ctx.quadraticCurveTo(x1, yt + (ys - yt) * .25, x1, ys); ctx.lineTo(x1, yb); ctx.closePath();
}
function iznikBand(ctx, x0, x1, y, h) {
  ctx.fillStyle = '#f6f3ea'; ctx.fillRect(x0, y, x1 - x0, h);
  for (let x = x0; x < x1; x += h) {
    const cx = x + h / 2, cy = y + h / 2;
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; ellipse(ctx, cx + Math.cos(a) * h * .2, cy + Math.sin(a) * h * .2, h * .17, h * .08, a); ctx.fillStyle = '#1f55a8'; ctx.fill(); }
    circle(ctx, cx, cy, h * .09); ctx.fillStyle = '#c8372d'; ctx.fill();
    for (const [dx, dy] of [[0, 0], [h, 0], [0, h], [h, h]]) { circle(ctx, x + dx, y + dy, h * .1); ctx.fillStyle = '#2bb3a6'; ctx.fill(); }
  }
  line(ctx, x0, y, x1, y, 5, INK); line(ctx, x0, y + h, x1, y + h, 5, INK);
}
function kahvehaneBG(ctx, t, cam, o = {}) {
  const wx0 = 330, wx1 = 750, wyb = 900, wys = 520, wyt = 330;
  applyCam(ctx, cam, .35);
  drawSky(ctx, '#f08f56', '#ffdca2', 200, 820);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sg = ctx.createRadialGradient(560, 700, 10, 560, 700, 260); sg.addColorStop(0, 'rgba(255,220,150,.8)'); sg.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = sg; ctx.fillRect(250, 400, 620, 600); ctx.restore();
  circle(ctx, 560, 720, 55); ctx.fillStyle = '#fff2c4'; ctx.fill();
  skyline(ctx, 205, 790, .9, '#6a3f6e');
  ctx.fillStyle = '#e59a72'; ctx.fillRect(100, 790, 900, 200);
  for (let i = 0; i < 8; i++) line(ctx, 420 + (i % 3) * 60 + Math.sin(t * 2 + i) * 10, 805 + i * 12, 520 + (i % 3) * 60 + Math.sin(t * 2 + i) * 10, 805 + i * 12, 4, 'rgba(255,230,180,.6)');
  applyCam(ctx, cam, 1);
  ctx.beginPath(); ctx.rect(-900, -900, 2880, 2300); ottomanArch(ctx, wx0, wx1, wyb, wys, wyt);
  ctx.fillStyle = '#e8c48f'; ctx.fill('evenodd');
  ctx.save(); ctx.beginPath(); ctx.rect(-900, -900, 2880, 2300); ottomanArch(ctx, wx0, wx1, wyb, wys, wyt); ctx.clip('evenodd');
  ctx.fillStyle = 'rgba(120,70,30,.12)'; for (let y = -200; y < 1200; y += 90) ctx.fillRect(-900, y, 2880, 4);
  ctx.restore();
  ctx.beginPath(); ottomanArch(ctx, wx0, wx1, wyb, wys, wyt); ctx.lineWidth = 34; ctx.strokeStyle = '#8a5a33'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(wx0, 760, wx1 - wx0, wyb - 760); ctx.clip();
  ctx.fillStyle = 'rgba(90,50,25,.25)'; ctx.fillRect(wx0, 760, wx1 - wx0, wyb - 760);
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 7;
  for (let d = -600; d < 600; d += 46) { line(ctx, wx0 + d, wyb, wx0 + d + 260, wyb - 260, 7, '#7a4a2a'); line(ctx, wx1 - d, wyb, wx1 - d - 260, wyb - 260, 7, '#7a4a2a'); }
  ctx.restore();
  line(ctx, wx0, 760, wx1, 760, 12, '#8a5a33'); line(ctx, wx0, 754, wx1, 754, 4, INK); line(ctx, wx0, 766, wx1, 766, 4, INK);
  iznikBand(ctx, -400, 1500, 930, 64);
  rrect(ctx, 330, 196, 420, 104, 14); fillStroke(ctx, '#7a3b22', 7);
  rrect(ctx, 344, 210, 392, 76, 8); ctx.lineWidth = 3; ctx.strokeStyle = '#e8b63c'; ctx.stroke();
  text(ctx, 'KAHVEHANE', 540, 236, 48, '#fbe7b5', INK, 0, 'Lora', 700);
  text(ctx, 'Tahtakale · 1554', 540, 272, 26, '#e8b63c', INK, 0, 'Lora', 700);
  for (const lx of [130, 950]) drawLantern(ctx, lx, 470, .9, .9, t);
  ctx.fillStyle = '#9e2f37'; rrect(ctx, -400, 1010, 1900, 130, 12); fillStroke(ctx, '#9e2f37', 6);
  for (let i = 0; i < 9; i++) { const cx = -120 + i * 160; rrect(ctx, cx, 960, 120, 70, 26); fillStroke(ctx, i % 2 ? '#3f8a6a' : '#e0a83a', 5); }
  const fg = ctx.createLinearGradient(0, 1130, 0, 1900); fg.addColorStop(0, '#8e2b2b'); fg.addColorStop(1, '#6a1f22'); ctx.fillStyle = fg; ctx.fillRect(-900, 1130, 2880, 1500);
  ctx.strokeStyle = '#e8b63c'; ctx.lineWidth = 6; ctx.strokeRect(-60, 1170, 1200, 900);
  for (let x = -40; x < 1160; x += 60) { ctx.beginPath(); ctx.moveTo(x, 1195); ctx.lineTo(x + 30, 1215); ctx.lineTo(x + 60, 1195); ctx.stroke(); }
  line(ctx, -900, 1130, 1980, 1130, 6, INK);
}

// ===== word cards (etymology) =====
function cardsBG(ctx, t) {
  ctx.fillStyle = '#fbe6bd'; ctx.fillRect(-900, -900, 2880, 3700);
  ctx.save(); ctx.translate(540, 700); ctx.rotate(t * .12);
  for (let i = 0; i < 18; i++) { ctx.rotate(TAU / 18); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-110, -2000); ctx.lineTo(110, -2000); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.32)'; ctx.fill(); }
  ctx.restore();
  const R = rng(23); for (let i = 0; i < 16; i++) drawBean(ctx, R() * 1080, R() * 1500, 22 + R() * 14, R() * TAU, .9, 3);
}
function wordCard(ctx, x, y, str, sub, k, o = {}) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); const sc = backOut(clamp(k)) * (o.scale || 1); ctx.scale(sc, sc);
  const size = o.size || 120; ctx.font = `700 ${size}px Lora`; const w = Math.max(ctx.measureText(str).width + 130, 460), h = size * 1.6;
  rrect(ctx, -w / 2 + 12, -h / 2 + 14, w, h, 26); ctx.fillStyle = 'rgba(60,30,20,.3)'; ctx.fill();
  rrect(ctx, -w / 2, -h / 2, w, h, 26); fillStroke(ctx, o.fill || '#fffaf0', 8);
  if (o.border) { rrect(ctx, -w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 16); ctx.lineWidth = 5; ctx.strokeStyle = o.border; ctx.stroke(); }
  text(ctx, str, 0, size * .06, size, o.col || INK, INK, 0, 'Lora', 700);
  if (sub) { ctx.font = '700 34px Poppins'; const sw = ctx.measureText(sub).width + 44; rrect(ctx, -sw / 2, -h / 2 - 26, sw, 52, 26); fillStroke(ctx, o.subFill || '#2f63c9', 5); text(ctx, sub, 0, -h / 2, 34, '#fff', INK, 0, 'Poppins', 700); }
  ctx.restore();
}
function downArrow(ctx, x, y0, y1, k, col = '#e0392f') {
  if (k <= 0) return;
  const ye = lerp(y0, y1, clamp(k));
  for (const [lw, c] of [[22, INK], [12, col]]) { line(ctx, x, y0, x, ye, lw, c); if (k >= .95) { line(ctx, x, y1, x - 34, y1 - 36, lw, c); line(ctx, x, y1, x + 34, y1 - 36, lw, c); } }
}

// ===== modern kitchen =====
function kitchenBG(ctx, t, cam) {
  applyCam(ctx, cam, .3);
  drawSky(ctx, '#7fcaf5', '#e3f5ff', 250, 900);
  drawCloud(ctx, 420 + t * 8, 420, 70, 51); drawCloud(ctx, 720 + t * 6, 330, 50, 52, .9);
  ctx.fillStyle = '#a9c7e6'; for (const [bx, bw, bh] of [[300, 90, 300], [400, 70, 220], [480, 110, 360], [600, 80, 260], [690, 100, 320]]) ctx.fillRect(bx, 900 - bh, bw, bh + 100);
  applyCam(ctx, cam, 1);
  const wx0 = 290, wx1 = 790, wy0 = 300, wy1 = 760;
  ctx.beginPath(); ctx.rect(-900, -900, 2880, 2300); ctx.rect(wx0, wy0, wx1 - wx0, wy1 - wy0); ctx.fillStyle = '#ffd9a6'; ctx.fill('evenodd');
  ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let x = -900; x < 1980; x += 120) ctx.fillRect(x, -900, 60, 2300);
  rrect(ctx, wx0 - 18, wy0 - 18, wx1 - wx0 + 36, wy1 - wy0 + 36, 10); ctx.lineWidth = 22; ctx.strokeStyle = '#fffaf2'; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  line(ctx, (wx0 + wx1) / 2, wy0, (wx0 + wx1) / 2, wy1, 12, '#fffaf2'); line(ctx, wx0, (wy0 + wy1) / 2, wx1, (wy0 + wy1) / 2, 12, '#fffaf2');
  for (const sd of [-1, 1]) { const cx = sd < 0 ? wx0 - 40 : wx1 + 40; ctx.beginPath(); ctx.moveTo(cx - 70, wy0 - 60); ctx.lineTo(cx + 70, wy0 - 60); ctx.quadraticCurveTo(cx + 40 * -sd + 10, wy0 + 300, cx + 60, wy1 + 120); ctx.lineTo(cx - 60, wy1 + 120); ctx.quadraticCurveTo(cx - 40, wy0 + 300, cx - 70, wy0 - 60); ctx.closePath(); fillStroke(ctx, '#f6c445', 6); }
  line(ctx, wx0 - 140, wy0 - 60, wx1 + 140, wy0 - 60, 12, '#8a5a33');
  rrect(ctx, 840, 520, 230, 22, 6); fillStroke(ctx, '#b07a42', 5);
  for (const [px, ph, pc] of [[880, 70, '#e8553a'], [950, 90, '#5fb3a1'], [1020, 60, '#f2b52a']]) { rrect(ctx, px - 22, 520 - ph, 44, ph, 8); fillStroke(ctx, pc, 5); }
  rrect(ctx, -60, 520, 260, 22, 6); fillStroke(ctx, '#b07a42', 5);
  rrect(ctx, 60, 440, 70, 80, 10); fillStroke(ctx, '#e8553a', 5);
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(95, 440); ctx.rotate(-1 + i * .5); ellipse(ctx, 0, -55, 18, 50); fillStroke(ctx, '#3fa35b', 4); ctx.restore(); }
  ctx.fillStyle = '#5fb3a1'; rrect(ctx, -900, 1010, 2880, 900, 0); fillStroke(ctx, '#5fb3a1', 6);
  for (let x = -60; x < 1200; x += 270) { rrect(ctx, x, 1050, 240, 600, 12); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,60,50,.5)'; ctx.stroke(); line(ctx, x + 200, 1110, x + 200, 1170, 8, '#e8e2d6'); }
  rrect(ctx, -900, 985, 2880, 40, 6); fillStroke(ctx, '#f4f1ea', 6);
}
