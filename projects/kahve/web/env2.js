// ---------- kahve reel: costumes, props, ui ----------
// drawStick hooks work in the figure's normalized space (height ~1); world props take px sizes.

// ---- costume hooks ----
function facialHair(ctx, hx, hy, hr, lw, o) {
  if (o.beard) {
    const L = o.beardLen || 1.45;
    ctx.beginPath();
    ctx.moveTo(hx - hr * .9, hy + hr * .05);
    ctx.quadraticCurveTo(hx - hr * .8, hy + hr * 1.0, hx, hy + hr * L);
    ctx.quadraticCurveTo(hx + hr * .8, hy + hr * 1.0, hx + hr * .9, hy + hr * .05);
    ctx.quadraticCurveTo(hx + hr * .62, hy + hr * .66, hx, hy + hr * .68);
    ctx.quadraticCurveTo(hx - hr * .62, hy + hr * .66, hx - hr * .9, hy + hr * .05);
    ctx.closePath(); fillStroke(ctx, o.beard, lw);
  }
  if (o.stache) {
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(hx, hy + hr * .17);
      ctx.quadraticCurveTo(hx + sd * hr * .35, hy + hr * .06, hx + sd * hr * .62, hy + hr * .24);
      ctx.quadraticCurveTo(hx + sd * hr * .76, hy + hr * .3, hx + sd * hr * .7, hy + hr * .1);
      ctx.quadraticCurveTo(hx + sd * hr * .84, hy + hr * .4, hx + sd * hr * .45, hy + hr * .36);
      ctx.quadraticCurveTo(hx + sd * hr * .2, hy + hr * .33, hx, hy + hr * .3);
      ctx.closePath(); fillStroke(ctx, o.stache, lw * .8);
    }
  }
}
window.HATS = {
  none() {},
  hair(ctx, hx, hy, hr, lw, o) {
    const c = o.hairCol || '#4a2f22';
    ctx.beginPath(); ctx.arc(hx, hy, hr * 1.05, Math.PI * .98, Math.PI * 2.02);
    const n = 6;
    for (let i = 0; i <= n; i++) { const u = i / n; ctx.lineTo(hx + hr * (1 - 2 * u), hy - hr * (i % 2 ? .52 : .68)); }
    ctx.closePath(); fillStroke(ctx, c, lw);
    ctx.beginPath(); ctx.moveTo(hx - hr * .15, hy - hr * 1.02); ctx.quadraticCurveTo(hx + hr * .05, hy - hr * 1.5, hx + hr * .42, hy - hr * 1.3);
    ctx.quadraticCurveTo(hx + hr * .2, hy - hr * 1.18, hx + hr * .25, hy - hr * .98); ctx.closePath(); fillStroke(ctx, c, lw);
    ellipse(ctx, hx - hr * .35, hy - hr * .85, hr * .25, hr * .08, -.3); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
  },
  wrap(ctx, hx, hy, hr, lw, o) {   // shepherd's head cloth with a tail
    const c = o.hatCol || '#f4ecdc';
    ctx.beginPath(); ctx.moveTo(hx - hr * .85, hy - hr * .55); ctx.quadraticCurveTo(hx - hr * 1.5, hy - hr * .3, hx - hr * 1.32, hy + hr * .5);
    ctx.lineTo(hx - hr * 1.02, hy + hr * .12); ctx.quadraticCurveTo(hx - hr * 1.0, hy - hr * .2, hx - hr * .7, hy - hr * .35); ctx.closePath(); fillStroke(ctx, c, lw);
    const sh = () => { ctx.beginPath(); ctx.moveTo(hx - hr * 1.06, hy - hr * .28); ctx.bezierCurveTo(hx - hr * 1.15, hy - hr * 1.45, hx + hr * 1.15, hy - hr * 1.45, hx + hr * 1.06, hy - hr * .28);
      ctx.quadraticCurveTo(hx, hy - hr * .52, hx - hr * 1.06, hy - hr * .28); ctx.closePath(); };
    sh(); ctx.fillStyle = c; ctx.fill();
    ctx.save(); sh(); ctx.clip();
    ctx.lineWidth = lw * .7; ctx.strokeStyle = 'rgba(140,110,70,.45)';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(hx - hr * 1.1, hy - hr * (.55 + i * .22)); ctx.quadraticCurveTo(hx, hy - hr * (.95 + i * .2), hx + hr * 1.1, hy - hr * (.45 + i * .3)); ctx.stroke(); }
    if (o.wrapBand) { ctx.lineWidth = hr * .16; ctx.strokeStyle = o.wrapBand; ctx.beginPath(); ctx.moveTo(hx - hr * 1.1, hy - hr * .42); ctx.quadraticCurveTo(hx, hy - hr * .64, hx + hr * 1.1, hy - hr * .4); ctx.stroke(); }
    ctx.fillStyle = 'rgba(30,10,40,.12)'; ctx.fillRect(hx + hr * .35, hy - hr * 2, hr, hr * 2);
    ctx.restore(); sh(); fillStroke(ctx, null, lw);
  },
  hood(ctx, hx, hy, hr, lw, o) {   // monk's hood around the face; replaces the head outline
    const c = o.hatCol || '#6e4325';
    ctx.beginPath();
    ctx.moveTo(hx - hr * 1.2, hy + hr * 1.12);
    ctx.bezierCurveTo(hx - hr * 1.55, hy - hr * .2, hx - hr * 1.1, hy - hr * 1.45, hx + hr * .05, hy - hr * 1.42);
    ctx.bezierCurveTo(hx + hr * 1.1, hy - hr * 1.45, hx + hr * 1.55, hy - hr * .2, hx + hr * 1.2, hy + hr * 1.12);
    ctx.closePath();
    ctx.ellipse(hx, hy + hr * .1, hr * .8, hr * .9, 0, 0, TAU, true);
    ctx.fillStyle = c; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(30,10,40,.2)'; ctx.fillRect(hx + hr * .55, hy - hr * 2, hr * 1.2, hr * 4); ctx.restore();
    ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(hx, hy + hr * .1, hr * .8, hr * .9, 0, 0, TAU); ctx.lineWidth = lw * 2.2; ctx.strokeStyle = 'rgba(40,20,10,.3)'; ctx.stroke();
    return true;
  },
  turban(ctx, hx, hy, hr, lw, o) {  // round wrapped turban with a small cap
    const c = o.hatCol || '#f4f0e4';
    if (o.capCol) { ctx.beginPath(); ctx.ellipse(hx, hy - hr * 1.12, hr * .5, hr * .42, 0, Math.PI, 0); ctx.closePath(); fillStroke(ctx, o.capCol, lw); }
    const sh = () => { ctx.beginPath(); ctx.ellipse(hx, hy - hr * .8, hr * 1.16, hr * .45, 0, 0, TAU); };
    sh(); ctx.fillStyle = c; ctx.fill();
    ctx.save(); sh(); ctx.clip();
    ctx.lineWidth = lw * .8; ctx.strokeStyle = 'rgba(120,100,70,.45)';
    for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(hx + i * hr * .3 - hr * .35, hy - hr * .3); ctx.quadraticCurveTo(hx + i * hr * .3, hy - hr * .8, hx + i * hr * .3 + hr * .4, hy - hr * 1.3); ctx.stroke(); }
    ctx.fillStyle = 'rgba(30,10,40,.12)'; ctx.fillRect(hx + hr * .4, hy - hr * 1.4, hr, hr * 1.2);
    ctx.restore(); sh(); fillStroke(ctx, null, lw);
  },
  kavuk(ctx, hx, hy, hr, lw, o) {   // tall Ottoman kavuk: a cap rising out of a big wrap
    const cap = o.kavukCol || '#c0392b', c = o.hatCol || '#f6f2e8';
    const cp = () => { ctx.beginPath(); ctx.moveTo(hx - hr * .62, hy - hr * 1.0); ctx.lineTo(hx - hr * .5, hy - hr * 2.15); ctx.quadraticCurveTo(hx, hy - hr * 2.42, hx + hr * .5, hy - hr * 2.15); ctx.lineTo(hx + hr * .62, hy - hr * 1.0); ctx.closePath(); };
    cp(); ctx.fillStyle = cap; ctx.fill();
    ctx.save(); cp(); ctx.clip(); ctx.fillStyle = 'rgba(30,10,40,.2)'; ctx.fillRect(hx + hr * .15, hy - hr * 2.6, hr, hr * 2); ctx.restore();
    cp(); fillStroke(ctx, null, lw);
    const sh = () => { ctx.beginPath(); ctx.ellipse(hx, hy - hr * 1.0, hr * 1.28, hr * .6, 0, 0, TAU); };
    sh(); ctx.fillStyle = c; ctx.fill();
    ctx.save(); sh(); ctx.clip();
    ctx.lineWidth = lw * .85; ctx.strokeStyle = 'rgba(130,110,80,.5)';
    for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(hx + i * hr * .28 - hr * .45, hy - hr * .38); ctx.quadraticCurveTo(hx + i * hr * .28, hy - hr * 1.0, hx + i * hr * .28 + hr * .45, hy - hr * 1.65); ctx.stroke(); }
    ctx.fillStyle = 'rgba(30,10,40,.12)'; ctx.fillRect(hx + hr * .45, hy - hr * 1.7, hr, hr * 1.4);
    ctx.restore(); sh(); fillStroke(ctx, null, lw);
  },
  beret(ctx, hx, hy, hr, lw, o) {   // 16th-century flat cap with a feather
    const c = o.hatCol || '#26203a';
    ctx.beginPath(); ctx.moveTo(hx + hr * .3, hy - hr * .95);
    ctx.bezierCurveTo(hx + hr * .8, hy - hr * 1.95, hx + hr * 1.7, hy - hr * 1.85, hx + hr * 2.05, hy - hr * 1.4);
    ctx.bezierCurveTo(hx + hr * 1.5, hy - hr * 1.42, hx + hr * 1.0, hy - hr * 1.22, hx + hr * .52, hy - hr * .82); ctx.closePath();
    fillStroke(ctx, o.featherCol || '#f6f3ec', lw);
    ctx.beginPath(); ctx.moveTo(hx + hr * .45, hy - hr * .9); ctx.quadraticCurveTo(hx + hr * 1.2, hy - hr * 1.45, hx + hr * 1.95, hy - hr * 1.42); ctx.lineWidth = lw * .6; ctx.strokeStyle = 'rgba(120,110,120,.6)'; ctx.stroke();
    ellipse(ctx, hx - hr * .1, hy - hr * .9, hr * 1.32, hr * .42, -.13); fillStroke(ctx, c, lw);
    ellipse(ctx, hx - hr * .3, hy - hr * 1.02, hr * .55, hr * .12, -.13); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx - hr * .04, hy - hr * .74, hr * .98, hr * .2, -.1, 0, Math.PI); fillStroke(ctx, o.bandCol || '#7a2433', lw);
  },
};
// torso decorations (drawStick deco hook)
function shawlDeco(ctx, torso, lw) {   // white cotton with a tibeb-striped sash
  ctx.save(); torso(); ctx.clip();
  ctx.translate(-.02, -.46); ctx.rotate(-.8);
  ctx.fillStyle = '#fbf7ee'; ctx.fillRect(-.4, -.065, .8, .13);
  const cols = ['#2f8f4e', '#f2c230', '#d8312b'];
  for (let i = 0; i < 3; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(-.4, -.045 + i * .03, .8, .03); }
  ctx.restore(); torso(); fillStroke(ctx, null, lw);
}
function cordDeco(ctx, torso, lw) {     // monk's rope belt
  ctx.save(); torso(); ctx.clip(); ctx.fillStyle = '#ead6a4'; ctx.fillRect(-.2, -.35, .4, .03); ctx.restore();
  line(ctx, .045, -.335, .06, -.2, .016, '#ead6a4'); circle(ctx, .062, -.195, .018); ctx.fillStyle = '#ead6a4'; ctx.fill();
}
const sashDeco = (col, trim = '#f2c230') => (ctx, torso, lw) => {
  ctx.save(); torso(); ctx.clip();
  ctx.fillStyle = col; ctx.fillRect(-.2, -.39, .4, .075);
  ctx.fillStyle = trim; ctx.fillRect(-.2, -.39, .4, .012); ctx.fillRect(-.2, -.327, .4, .012);
  ctx.fillStyle = trim; for (let i = 0; i < 5; i++) { circle(ctx, -.012, -.58 + i * .045, .011); ctx.fill(); }
  ctx.restore(); torso(); fillStroke(ctx, null, lw);
};
const hoodieDeco = (ctx, torso, lw) => {   // drawstrings + pocket
  line(ctx, -.035, -.6, -.04, -.5, .008, '#fff'); line(ctx, .035, -.6, .04, -.5, .008, '#fff');
  ctx.save(); torso(); ctx.clip(); rrect(ctx, -.09, -.42, .18, .1, .03); ctx.lineWidth = .008; ctx.strokeStyle = 'rgba(40,20,30,.45)'; ctx.stroke(); ctx.restore();
};
function ruff(ctx) {   // pleated white collar (drawStick collar hook)
  const n = 16, cy = -.585;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = i % 2 ? .15 : .172; const px = Math.cos(a) * r, py = cy + Math.sin(a) * r * .36; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath(); fillStroke(ctx, '#fbf8f1', .012);
  for (let i = 0; i < n; i += 2) { const a = i / n * TAU; line(ctx, Math.cos(a) * .05, cy + Math.sin(a) * .018, Math.cos(a) * .145, cy + Math.sin(a) * .052, .006, 'rgba(80,70,90,.5)'); }
}

// ---- the goat (side view, faces +x; s = body length in px) ----
function goatEye(ctx, ex, ey, o, t, lw) {
  const k = o.eyes || 'normal', look = o.look || [0, 0];
  if (k === 'happy') { ctx.beginPath(); ctx.arc(ex, ey + .018, .036, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); return; }
  if (k === 'closed') { ctx.beginPath(); ctx.arc(ex, ey - .012, .036, Math.PI * .15, Math.PI * .85); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); return; }
  if (k === 'x') { line(ctx, ex - .03, ey - .03, ex + .03, ey + .03, lw, INK); line(ctx, ex + .03, ey - .03, ex - .03, ey + .03, lw, INK); return; }
  const r = k === 'wide' ? .07 : .054;
  circle(ctx, ex, ey, r); ctx.fillStyle = '#fffef8'; ctx.fill();
  ctx.save(); circle(ctx, ex, ey, r); ctx.clip();
  if (k === 'spiral') {
    ctx.beginPath(); for (let a = 0; a < 14; a += .3) { const rr = .004 + a * .0036; const px = ex + Math.cos(a + t * 9) * rr, py = ey + Math.sin(a + t * 9) * rr; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.lineWidth = lw * .6; ctx.strokeStyle = INK; ctx.stroke();
  } else {
    const px = ex + look[0] * r * .4, py = ey + look[1] * r * .4;
    if (k === 'wide') { circle(ctx, px, py, .02); ctx.fillStyle = INK; ctx.fill(); }
    else { rrect(ctx, px - .031, py - .011, .062, .022, .011); ctx.fillStyle = INK; ctx.fill(); }
    circle(ctx, px - .013, py - .017, .009); ctx.fillStyle = '#fff'; ctx.fill();
    if (k === 'half' || k === 'smug') { ctx.fillStyle = o.col || '#f7f2e8'; ctx.fillRect(ex - r - .01, ey - r - .01, r * 2 + .02, r * 1.02); line(ctx, ex - r, ey, ex + r, ey, lw * .8, INK); }
  }
  ctx.restore();
  circle(ctx, ex, ey, r); ctx.lineWidth = lw * .8; ctx.strokeStyle = INK; ctx.stroke();
  if (o.brow != null) { ctx.save(); ctx.translate(ex, ey - r - .028); ctx.rotate(o.brow); line(ctx, -.042, 0, .042, 0, lw * .9, INK); ctx.restore(); }
}
function drawGoat(ctx, x, y, s, o = {}) {
  const t = o.t || 0, flip = o.flip || 1;
  const col = o.col || '#f7f2e8', hornC = o.horn || '#e2cc9c';
  const lw = Math.max(.03, 2.4 / s);
  const rear = o.rear || 0, L = o.legs || {}, hs = o.headScale || 1.32;
  ctx.save(); ctx.translate(x, y);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (o.shadow !== false) { ctx.save(); ctx.scale(s, s); ellipse(ctx, rear > .4 ? -.22 * flip : 0, 0, rear > .4 ? .26 : .46, .055); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill(); ctx.restore(); }
  ctx.scale(s * flip, s * (o.squash || 1));
  ctx.translate(0, -(o.hop || 0));
  if (o.lean) ctx.rotate(o.lean);
  const leg = (x0, y0, a, len = .44) => {
    const [a1, a2] = a || [0, 0];
    const kx = x0 + Math.sin(a1) * len * .5, ky = y0 + Math.cos(a1) * len * .5;
    const b = a1 + a2, fx = kx + Math.sin(b) * len * .5, fy = ky + Math.cos(b) * len * .5;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy);
    ctx.lineWidth = .06; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(-b); rrect(ctx, -.04, -.012, .08, .05, .016); ctx.fillStyle = '#3b2b25'; ctx.fill(); ctx.lineWidth = lw * .7; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  };
  const hip = [-.24, -.45];
  leg(-.17, -.47, L.BR); leg(-.29, -.47, L.BL);
  ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(-rear); ctx.translate(-hip[0], -hip[1]);
  leg(.3, -.47, L.FR); leg(.19, -.47, L.FL);
  ctx.save(); ctx.translate(-.38, -.72); ctx.rotate(-.6 + (o.wag ? Math.sin(t * 20) * .45 : 0));
  ctx.beginPath(); ctx.moveTo(-.035, .03); ctx.quadraticCurveTo(-.06, -.1, 0, -.16); ctx.quadraticCurveTo(.05, -.07, .035, .03); ctx.closePath(); fillStroke(ctx, col, lw); ctx.restore();
  const nk = [.28, -.78], hrot = (o.headRot || 0) + rear * (o.headKeep ?? .85);
  const headT = () => { ctx.translate(nk[0], nk[1]); ctx.rotate(hrot); ctx.translate(-nk[0], -nk[1]); };
  ctx.save(); headT();
  ctx.beginPath(); ctx.moveTo(.13, -.76); ctx.quadraticCurveTo(.25, -.92, .35, -1.0); ctx.lineTo(.5, -.92); ctx.quadraticCurveTo(.42, -.75, .38, -.56); ctx.closePath(); fillStroke(ctx, col, lw);
  ctx.restore();
  const body = () => { ctx.beginPath(); ctx.ellipse(0, -.6, .4, .23, 0, 0, TAU); };
  body(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); body(); ctx.clip();
  if (o.spots) { ctx.fillStyle = o.spots; ellipse(ctx, -.16, -.74, .14, .09, .3); ctx.fill(); ellipse(ctx, .16, -.48, .1, .07, -.2); ctx.fill(); }
  ctx.fillStyle = 'rgba(30,10,40,.13)'; ctx.fillRect(-.5, -.55, 1, .3);
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ellipse(ctx, -.06, -.76, .2, .045, -.05); ctx.fill();
  ctx.restore();
  body(); fillStroke(ctx, null, lw);
  if (o.bell) { line(ctx, .25, -.8, .31, -.7, lw * .8, '#d8312b'); ctx.beginPath(); ctx.moveTo(.29, -.71); ctx.lineTo(.35, -.71); ctx.lineTo(.37, -.63); ctx.lineTo(.27, -.63); ctx.closePath(); fillStroke(ctx, '#f2c230', lw * .7); }
  ctx.save(); headT();
  ctx.translate(.4, -.98); ctx.scale(hs, hs); ctx.translate(-.46, 1.06);
  const hl = lw / hs;
  ctx.save(); ctx.translate(.47, -1.13); ctx.rotate(-.5 + (o.earFlap ? Math.sin(t * 16) * .35 : 0));
  ellipse(ctx, -.11, 0, .12, .042); fillStroke(ctx, col, hl); ellipse(ctx, -.11, .004, .075, .018); ctx.fillStyle = '#efb3a8'; ctx.fill(); ctx.restore();
  const horn = (dx, c) => { ctx.beginPath(); ctx.moveTo(.45 + dx, -1.2); ctx.quadraticCurveTo(.39 + dx, -1.45, .24 + dx, -1.43); ctx.quadraticCurveTo(.45 + dx, -1.33, .62 + dx, -1.22); ctx.closePath(); fillStroke(ctx, c, hl * .85); };
  horn(.07, mix(hornC, '#8a7050', .25)); horn(0, hornC);
  const head = () => { ctx.beginPath(); ctx.moveTo(.44, -1.1); ctx.quadraticCurveTo(.45, -1.27, .6, -1.26); ctx.quadraticCurveTo(.71, -1.24, .79, -1.07); ctx.quadraticCurveTo(.85, -.99, .79, -.955); ctx.quadraticCurveTo(.68, -.925, .58, -.965); ctx.quadraticCurveTo(.46, -.99, .44, -1.1); ctx.closePath(); };
  head(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); head(); ctx.clip(); ctx.fillStyle = 'rgba(30,10,40,.1)'; ctx.fillRect(.4, -1.03, .5, .2); if (o.spots) { ctx.fillStyle = o.spots; ellipse(ctx, .5, -1.2, .08, .06); ctx.fill(); } ctx.restore();
  head(); fillStroke(ctx, null, hl);
  ctx.beginPath(); ctx.moveTo(.6, -.965); ctx.quadraticCurveTo(.6, -.88, .635, -.83); ctx.quadraticCurveTo(.665, -.9, .685, -.955); ctx.closePath(); fillStroke(ctx, o.beardCol || col, hl);
  ellipse(ctx, .79, -1.02, .012, .008, .4); ctx.fillStyle = INK; ctx.fill();
  const m = o.mouth || 'smile', chew = m === 'chew' ? Math.sin(t * 15) * .012 : 0;
  if (m === 'open' || m === 'bleat') { ellipse(ctx, .745, -.965, m === 'bleat' ? .046 : .03, m === 'bleat' ? .036 : .022); fillStroke(ctx, '#7a2630', hl * .8); }
  else { ctx.beginPath(); ctx.moveTo(.8, -.975 + chew); ctx.quadraticCurveTo(.75, -.952 + chew * 1.4, .7, -.972); ctx.lineWidth = hl * .9; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); }
  if (o.cherry) drawCherry(ctx, .815, -.95 + chew, .042, '#d7263d', hl * .8);
  if (o.blush) { ellipse(ctx, .68, -1.06, .04, .022); ctx.fillStyle = 'rgba(240,120,120,.45)'; ctx.fill(); }
  goatEye(ctx, .615, -1.14, o, t, hl);
  ctx.restore();
  ctx.restore();
  ctx.restore();
}
function goatDance(t, ph = 0, amt = 1) {
  const b = t * 8 + ph, sb = Math.sin(b);
  return {
    rear: amt * (1.22 + sb * .06), hop: amt * Math.max(0, Math.sin(b * 2)) * .06, lean: amt * Math.sin(b * .5) * .08,
    headRot: amt * Math.sin(b) * .16,
    legs: { BL: [amt * (sb * .25 - .08), -amt * Math.max(0, sb) * .6], BR: [amt * (-sb * .25 - .08), -amt * Math.max(0, -sb) * .6],
            FL: [amt * (.6 + sb * .35), amt * 1.0 * sb], FR: [amt * (.35 - sb * .35), -amt * 1.0 * sb] },
  };
}
function goatWalk(t, sp = 9, amp = .35) {
  const a = Math.sin(t * sp), b = Math.sin(t * sp + Math.PI);
  return { legs: { BL: [a * amp, -Math.max(0, Math.sin(t * sp + 1)) * .5], FR: [a * amp, -Math.max(0, Math.sin(t * sp + 1)) * .5],
                   BR: [b * amp, -Math.max(0, Math.sin(t * sp + 1 + Math.PI)) * .5], FL: [b * amp, -Math.max(0, Math.sin(t * sp + 1 + Math.PI)) * .5] },
           hop: Math.abs(Math.sin(t * sp)) * .02 };
}

// ---- coffee plant, cherries, beans ----
function drawCherry(ctx, x, y, r, col = '#d7263d', lw) {
  lw = lw ?? r * .2;
  circle(ctx, x, y, r); fillStroke(ctx, col, lw);
  ellipse(ctx, x - r * .35, y - r * .38, r * .28, r * .18, -.5); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
  circle(ctx, x + r * .22, y + r * .52, r * .14); ctx.fillStyle = 'rgba(60,10,20,.5)'; ctx.fill();
}
function drawBean(ctx, x, y, r, ang = 0, roast = 0, lw) {
  const col = roast < .5 ? mix('#a8bb6e', '#c99a5b', roast * 2) : mix('#c99a5b', '#4a2a19', (roast - .5) * 2);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ellipse(ctx, 0, 0, r, r * .72); fillStroke(ctx, col, lw ?? r * .16);
  ctx.beginPath(); ctx.moveTo(-r * .62, 0); ctx.bezierCurveTo(-r * .2, -r * .22, r * .2, r * .22, r * .62, 0); ctx.lineWidth = r * .14; ctx.strokeStyle = 'rgba(40,20,10,.65)'; ctx.lineCap = 'round'; ctx.stroke();
  ellipse(ctx, -r * .35, -r * .32, r * .24, r * .11, -.3); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill();
  ctx.restore();
}
// coffee shrub: y = ground, s = height in px. Returns cluster centres in world coords.
function drawBush(ctx, x, y, s, t = 0, o = {}) {
  const R = rng(o.seed || 7), LW = (o.lw ?? 6) / s;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.shadow !== false) { ellipse(ctx, 0, 0, .5, .05); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill(); }
  const sw = Math.sin(t * 1.7) * .012 + (o.rustle || 0) * Math.sin(t * 38) * .02;
  ctx.lineCap = 'round';
  for (const [bx, by, w] of [[0, -.6, .05], [-.27, -.45, .032], [.28, -.48, .032]]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(bx * .3, by * .5, bx + sw, by); ctx.lineWidth = w + LW; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = '#6b4a2e'; ctx.stroke(); }
  const blobs = [[0, -.52, .3], [-.27, -.4, .23], [.28, -.42, .23], [-.14, -.73, .22], [.16, -.75, .22], [0, -.92, .17], [-.42, -.22, .14], [.42, -.24, .14], [0, -.3, .25]];
  const bx = b => b[0] + sw * -b[1];
  const mass = () => { ctx.beginPath(); blobs.forEach(b => { ctx.moveTo(bx(b) + b[2], b[1]); ctx.arc(bx(b), b[1], b[2], 0, TAU); }); };
  mass(); ctx.lineWidth = LW * 2; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#2b6a3c'; ctx.fill();
  ctx.save(); mass(); ctx.clip();
  ctx.beginPath(); blobs.forEach(b => { const X = bx(b) - b[2] * .2; ctx.moveTo(X + b[2] * .7, b[1] - b[2] * .2); ctx.arc(X, b[1] - b[2] * .2, b[2] * .7, 0, TAU); }); ctx.fillStyle = '#3a8a4c'; ctx.fill();
  ctx.restore();
  const leaves = [];
  for (let i = 0; i < (o.leaves || 36); i++) {
    const b = blobs[Math.floor(R() * blobs.length)], a = R() * TAU, d = Math.sqrt(R()) * b[2] * .85;
    leaves.push([bx(b) + Math.cos(a) * d, b[1] + Math.sin(a) * d, R() * TAU, .065 + R() * .03, R() < .5]);
  }
  leaves.sort((p, q) => p[1] - q[1]);
  for (const [lx, ly, la, ll, light] of leaves) {
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(la);
    ctx.beginPath(); ctx.moveTo(-ll, 0); ctx.quadraticCurveTo(0, -ll * .55, ll, 0); ctx.quadraticCurveTo(0, ll * .55, -ll, 0); ctx.closePath();
    fillStroke(ctx, light ? '#55b565' : '#3d8f4e', LW * .7);
    line(ctx, -ll * .75, 0, ll * .75, 0, LW * .4, 'rgba(20,60,30,.55)');
    ctx.restore();
  }
  const out = [], R2 = rng((o.seed || 7) + 50), nc = o.clusters ?? 9;
  for (let i = 0; i < nc; i++) {
    const b = blobs[i % blobs.length], a = R2() * TAU, d = R2() * b[2] * .65;
    const cx = bx(b) + Math.cos(a) * d, cy = b[1] + Math.sin(a) * d;
    out.push([x + cx * s, y + cy * s]);
    const n = 3 + Math.floor(R2() * 3);
    const jit = []; for (let j = 0; j < n; j++) jit.push([(j - (n - 1) / 2) * .046 + (R2() - .5) * .02, (R2() - .5) * .04, R2() < (o.ripe ?? .85), R2()]);
    if (o.hide && o.hide.includes(i)) continue;
    for (const [jx, jy, ripe, c] of jit) drawCherry(ctx, cx + jx, cy + jy, .034 * (o.cherryScale || 1), ripe ? (c < .5 ? '#d7263d' : '#c21f37') : (c < .5 ? '#f08a24' : '#8fbf4a'), LW * .8);
  }
  ctx.restore();
  return out;
}

// ---- handheld & small props ----
function drawBasket(ctx, x, y, s, o = {}) {   // (x,y) = top of the handle; s = width
  const LW = (o.lw ?? 6) / s;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-.4, .55); ctx.bezierCurveTo(-.42, -.05, .42, -.05, .4, .55);
  ctx.lineWidth = .07 + LW; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = .07 - LW * .4; ctx.strokeStyle = '#c99a55'; ctx.stroke();
  if (o.full !== false) { const R = rng(5); for (let i = 0; i < 11; i++) drawCherry(ctx, -.36 + (i % 6) * .145 + (R() - .5) * .03, .52 - Math.floor(i / 6) * .08 - R() * .03, .075, R() < .8 ? '#d7263d' : '#c21f37', LW * .8); }
  const bodyP = () => { ctx.beginPath(); ctx.moveTo(-.5, .52); ctx.lineTo(.5, .52); ctx.lineTo(.4, 1.0); ctx.quadraticCurveTo(0, 1.07, -.4, 1.0); ctx.closePath(); };
  bodyP(); ctx.fillStyle = '#c48c4a'; ctx.fill();
  ctx.save(); bodyP(); ctx.clip(); ctx.strokeStyle = 'rgba(90,50,20,.55)'; ctx.lineWidth = .025;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-.6, .6 + i * .1); ctx.lineTo(.6, .6 + i * .1); ctx.stroke(); }
  for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * .09, .5); ctx.lineTo(i * .075, 1.1); ctx.stroke(); }
  ctx.fillStyle = 'rgba(30,10,40,.18)'; ctx.fillRect(.15, .4, .5, .8); ctx.restore();
  bodyP(); fillStroke(ctx, null, LW);
  rrect(ctx, -.54, .46, 1.08, .1, .05); fillStroke(ctx, '#a8743a', LW);
  ctx.restore();
}
const staffProp = (tilt = 0) => (ctx, k, p, ang, side) => {
  if (k !== 'R') return;
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(tilt);
  line(ctx, 0, .3, 0, -.46, .032, INK); line(ctx, 0, .3, 0, -.46, .016, '#b07a42');
  ctx.beginPath(); ctx.moveTo(0, -.45); ctx.arc(.055, -.45, .055, Math.PI, Math.PI * 2.15);
  ctx.lineWidth = .032; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = .016; ctx.strokeStyle = '#b07a42'; ctx.stroke();
  ctx.restore();
};
function drawCup(ctx, x, y, s, o = {}) {   // small handleless cup; (x,y) base centre, s = rim width
  const LW = (o.lw ?? 5) / s;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  const by = o.zarf ? -.16 : 0;
  if (o.zarf) { ctx.beginPath(); ctx.moveTo(-.3, 0); ctx.lineTo(.3, 0); ctx.lineTo(.16, by - .02); ctx.lineTo(-.16, by - .02); ctx.closePath(); fillStroke(ctx, '#d9a93e', LW); }
  const cup = () => { ctx.beginPath(); ctx.moveTo(-.5, by - .78); ctx.bezierCurveTo(-.48, by - .1, -.3, by, 0, by); ctx.bezierCurveTo(.3, by, .48, by - .1, .5, by - .78); ctx.closePath(); };
  cup(); ctx.fillStyle = o.col || '#fbf8f1'; ctx.fill();
  ctx.save(); cup(); ctx.clip();
  ctx.fillStyle = o.band || '#2f63c9'; ctx.fillRect(-.6, by - .64, 1.2, .1);
  if (o.zarf) { ctx.fillStyle = '#d9a93e'; ctx.fillRect(-.6, by - .45, 1.2, .5); ctx.fillStyle = 'rgba(120,70,10,.55)'; for (let i = -2; i <= 2; i++) { circle(ctx, i * .17, by - .25, .045); ctx.fill(); } }
  ctx.fillStyle = 'rgba(30,10,40,.14)'; ctx.fillRect(.18, by - 1, .4, 1);
  ctx.restore();
  cup(); fillStroke(ctx, null, LW);
  ellipse(ctx, 0, by - .78, .5, .12); fillStroke(ctx, o.fill ? '#3a2016' : '#efe9de', LW);
  if (o.fill) { ellipse(ctx, -.14, by - .8, .16, .035); ctx.fillStyle = 'rgba(255,225,180,.4)'; ctx.fill(); }
  ctx.restore();
}
function drawMug(ctx, x, y, s, o = {}) {   // modern mug; (x,y) base centre, s = width
  const LW = (o.lw ?? 6) / s, c = o.col || '#e8553a';
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(.5, -.55, .22, .25, 0, -Math.PI / 2, Math.PI / 2);
  ctx.lineWidth = .17 + LW * 2; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = .17; ctx.strokeStyle = c; ctx.stroke();
  const m = () => { rrect(ctx, -.5, -1.1, 1.0, 1.1, .14); };
  m(); ctx.fillStyle = c; ctx.fill();
  ctx.save(); m(); ctx.clip(); ctx.fillStyle = 'rgba(30,10,40,.18)'; ctx.fillRect(.18, -1.2, .4, 1.3); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(-.38, -1.0, .1, .85); ctx.restore();
  m(); fillStroke(ctx, null, LW);
  heart(ctx, -.02, -.58, .17, '#fff', LW * .7);
  ellipse(ctx, 0, -1.1, .5, .1); fillStroke(ctx, '#3a2016', LW);
  ctx.restore();
}
function drawJebena(ctx, x, y, s, ang = 0, o = {}) {   // Ethiopian clay pot; (x,y) base centre, s = height. Returns the spout tip.
  const LW = (o.lw ?? 6) / s, clay = o.col || '#33241d';
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-.05, -.82); ctx.bezierCurveTo(-.42, -.84, -.44, -.42, -.2, -.36);
  ctx.lineWidth = .075 + LW; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = .05; ctx.strokeStyle = clay; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(.16, -.36); ctx.quadraticCurveTo(.4, -.42, .5, -.66); ctx.lineTo(.43, -.69); ctx.quadraticCurveTo(.34, -.48, .12, -.47); ctx.closePath(); fillStroke(ctx, clay, LW);
  ctx.beginPath(); ctx.moveTo(-.085, -.5); ctx.lineTo(-.065, -.9); ctx.lineTo(.065, -.9); ctx.lineTo(.085, -.5); ctx.closePath(); fillStroke(ctx, clay, LW);
  circle(ctx, 0, -.28, .28); ctx.fillStyle = clay; ctx.fill();
  ctx.save(); circle(ctx, 0, -.28, .28); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(.08, -.6, .3, .6);
  ctx.strokeStyle = '#c9a063'; ctx.lineWidth = .025; ctx.beginPath(); ctx.moveTo(-.3, -.42); ctx.quadraticCurveTo(0, -.36, .3, -.42); ctx.stroke();
  ctx.fillStyle = '#c9a063'; for (let i = -2; i <= 2; i++) { circle(ctx, i * .09, -.33, .014); ctx.fill(); }
  ctx.restore();
  circle(ctx, 0, -.28, .28); fillStroke(ctx, null, LW);
  ellipse(ctx, -.12, -.36, .045, .1, -.5); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill();
  ellipse(ctx, 0, -.9, .095, .03); fillStroke(ctx, clay, LW);
  ctx.restore();
  const c = Math.cos(ang), sn = Math.sin(ang), px = .47 * s, py = -.68 * s;
  return [x + px * c - py * sn, y + px * sn + py * c];
}
function drawIbrik(ctx, x, y, s, ang = 0, o = {}) {   // copper ewer; (x,y) base centre, s = height. Returns the spout tip.
  const LW = (o.lw ?? 6) / s, cu = '#cd7a3c';
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-.12, -.76); ctx.bezierCurveTo(-.5, -.8, -.48, -.3, -.24, -.24);
  ctx.lineWidth = .07 + LW; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = .045; ctx.strokeStyle = cu; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(.2, -.3); ctx.bezierCurveTo(.44, -.35, .42, -.72, .64, -.86); ctx.lineTo(.6, -.92); ctx.bezierCurveTo(.36, -.78, .36, -.46, .16, -.43); ctx.closePath(); fillStroke(ctx, cu, LW);
  const b = () => { ctx.beginPath(); ctx.moveTo(-.1, -.72); ctx.bezierCurveTo(-.12, -.55, -.32, -.45, -.3, -.2); ctx.quadraticCurveTo(-.28, 0, 0, 0); ctx.quadraticCurveTo(.28, 0, .3, -.2); ctx.bezierCurveTo(.32, -.45, .12, -.55, .1, -.72); ctx.closePath(); };
  b(); ctx.fillStyle = cu; ctx.fill();
  ctx.save(); b(); ctx.clip(); ctx.fillStyle = 'rgba(90,30,0,.28)'; ctx.fillRect(.08, -.8, .3, .9); ctx.fillStyle = '#f2b47a'; ctx.fillRect(-.22, -.5, .05, .4);
  ctx.strokeStyle = 'rgba(90,40,10,.6)'; ctx.lineWidth = .02; ctx.beginPath(); ctx.moveTo(-.4, -.3); ctx.quadraticCurveTo(0, -.25, .4, -.3); ctx.stroke(); ctx.restore();
  b(); fillStroke(ctx, null, LW);
  ellipse(ctx, 0, -.74, .14, .045); fillStroke(ctx, cu, LW); ctx.beginPath(); ctx.arc(0, -.76, .1, Math.PI, 0); ctx.closePath(); fillStroke(ctx, cu, LW); circle(ctx, 0, -.88, .035); fillStroke(ctx, '#e8a35e', LW);
  ctx.restore();
  const c = Math.cos(ang), sn = Math.sin(ang), px = .62 * s, py = -.89 * s;
  return [x + px * c - py * sn, y + px * sn + py * c];
}
function pour(ctx, a, b, t, w = 10, alpha = 1) {   // coffee stream from a to b
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.lineCap = 'round';
  const cx = (a[0] + b[0]) / 2 + 10, cy = Math.min(a[1], b[1]) - 10;
  const drawP = (lw, col) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(cx + Math.sin(t * 20) * 2, cy, b[0], b[1]); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke(); };
  drawP(w + 6, INK); drawP(w, '#4a2614'); drawP(w * .3, 'rgba(255,220,170,.45)');
  ctx.restore();
}
function steam(ctx, x, y, h, t, a = 1, n = 3, w = 9) {
  if (a <= 0) return;
  ctx.save(); ctx.lineCap = 'round';
  const g = ctx.createLinearGradient(0, y, 0, y - h); g.addColorStop(0, `rgba(255,255,255,${.85 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  for (let i = 0; i < n; i++) {
    const ox = (i - (n - 1) / 2) * w * 2.8, ph = i * 1.7;
    ctx.beginPath();
    for (let k = 0; k <= 24; k++) { const u = k / 24; const yy = y - u * h; const xx = x + ox + Math.sin(u * 7 + ph - t * 4) * w * 1.5 * u; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.lineWidth = w; ctx.strokeStyle = g; ctx.stroke();
  }
  ctx.restore();
}
function candle(ctx, x, y, s, t, seed = 0, glow = 1) {   // (x,y) base; s = height
  if (glow > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const fl = .9 + Math.sin(t * 17 + seed) * .06 + Math.sin(t * 7 + seed * 2) * .04;
    const g = ctx.createRadialGradient(x, y - s * 1.2, 5, x, y - s * 1.2, s * 4); g.addColorStop(0, `rgba(255,190,90,${.42 * glow * fl})`); g.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.fillStyle = g; ctx.fillRect(x - s * 4, y - s * 5.2, s * 8, s * 8); ctx.restore();
  }
  rrect(ctx, x - s * .15, y - s, s * .3, s, s * .06); fillStroke(ctx, '#f3e6c4', 4);
  ctx.fillStyle = 'rgba(30,10,40,.15)'; ctx.fillRect(x + s * .03, y - s + 3, s * .1, s - 6);
  line(ctx, x, y - s, x, y - s * 1.1, 3, INK);
  const fy = y - s * 1.1, fh = s * .42 * (1 + Math.sin(t * 13 + seed) * .08), sway = Math.sin(t * 5 + seed) * s * .03;
  ctx.beginPath(); ctx.moveTo(x - s * .1, fy + 2); ctx.quadraticCurveTo(x - s * .12, fy - fh * .5, x + sway, fy - fh); ctx.quadraticCurveTo(x + s * .12, fy - fh * .5, x + s * .1, fy + 2); ctx.closePath();
  fillStroke(ctx, '#ffb43a', 3); ellipse(ctx, x + sway * .4, fy - fh * .32, s * .045, fh * .22); ctx.fillStyle = '#fff3b0'; ctx.fill();
}

// ---- fire & smell ----
function drawFire(ctx, x, y, s, t, o = {}) {   // (x,y) ground centre; s = flame height
  const p = o.power ?? 1, fl = o.flare || 0;
  ctx.save(); ctx.translate(x, y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const R0 = s * (2.2 + fl * 1.5) * (.75 + .25 * p);
  const g = ctx.createRadialGradient(0, -s * .35, s * .1, 0, -s * .35, R0); g.addColorStop(0, `rgba(255,160,60,${.5 * p + .3 * fl})`); g.addColorStop(1, 'rgba(255,100,30,0)');
  ctx.fillStyle = g; ctx.fillRect(-R0, -s * .35 - R0, R0 * 2, R0 * 2); ctx.restore();
  const stone = (i, front) => { const a = Math.PI * (i / 8) * (front ? 1 : -1); const sx = Math.cos(a) * s * .66, sy = Math.sin(a) * s * .16; ellipse(ctx, sx, sy, s * .13, s * .08); fillStroke(ctx, front ? '#8d8590' : '#77707c', s * .025); };
  for (let i = 1; i < 8; i++) stone(i, false);
  for (const sgn of [1, -1]) { ctx.save(); ctx.rotate(.28 * sgn); rrect(ctx, -s * .5, -s * .08, s, s * .15, s * .07); fillStroke(ctx, '#7a4a2a', s * .025); ellipse(ctx, s * .47 * sgn, 0, s * .045, s * .065); ctx.fillStyle = '#d9a066'; ctx.fill(); ctx.restore(); }
  if (o.embers) { ellipse(ctx, 0, -s * .02, s * .42, s * .1); ctx.fillStyle = '#e8622c'; ctx.fill(); }
  const tongue = (ox, sc, col, ph, lw) => {
    const h = s * sc * (p + fl * .9) * (1 + .1 * Math.sin(t * 13 + ph) + .06 * Math.sin(t * 23 + ph * 2));
    const w = s * .3 * sc * (.85 + .15 * p + fl * .4); const tip = Math.sin(t * 9 + ph) * w * .5;
    ctx.beginPath(); ctx.moveTo(ox - w, -s * .04);
    ctx.bezierCurveTo(ox - w * 1.2, -h * .45, ox - w * .3 + tip * .5, -h * .7, ox + tip, -h);
    ctx.bezierCurveTo(ox + w * .4 + tip * .5, -h * .7, ox + w * 1.2, -h * .45, ox + w, -s * .04);
    ctx.closePath(); fillStroke(ctx, col, lw);
  };
  if (p > 0 || fl > 0) {
    const Ls = [[-.3, .68, 0], [.3, .74, 2], [0, 1.0, 4]];
    for (const [ox, sc, ph] of Ls) tongue(ox * s, sc, '#e8452c', ph, s * .035);
    for (const [ox, sc, ph] of Ls) tongue(ox * s, sc * .72, '#f8a12b', ph + .5, 0);
    for (const [ox, sc, ph] of Ls) tongue(ox * s, sc * .42, '#ffe27a', ph + 1, 0);
    for (let i = 0; i < 12; i++) { const life = (t * .9 + i * .137) % 1; const sx = Math.sin(i * 7.1 + life * 3) * s * .45, sy = -s * (.4 + life * 1.7 * (1 + fl)); circle(ctx, sx, sy, s * .028 * (1 - life)); ctx.fillStyle = `rgba(255,214,100,${(1 - life) * Math.min(1, p + fl)})`; ctx.fill(); }
  }
  for (let i = 1; i < 8; i++) stone(i, true);
  ctx.restore();
}
function aroma(ctx, p0, c, p1, t, a = 1, o = {}) {   // wavy smell ribbon along p0 -> c -> p1, revealed up to a
  if (a <= 0) return;
  const n = 50, pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n * a, iu = 1 - u;
    const x = iu * iu * p0[0] + 2 * iu * u * c[0] + u * u * p1[0], y = iu * iu * p0[1] + 2 * iu * u * c[1] + u * u * p1[1];
    const dx = 2 * iu * (c[0] - p0[0]) + 2 * u * (p1[0] - c[0]), dy = 2 * iu * (c[1] - p0[1]) + 2 * u * (p1[1] - c[1]);
    const Ln = Math.hypot(dx, dy) || 1, wob = Math.sin(u * (o.freq || 3) * TAU - t * 5 + (o.ph || 0)) * (o.amp || 28) * Math.min(1, u * 4);
    pts.push([x - dy / Ln * wob, y + dx / Ln * wob, i / n]);
  }
  const W = o.w || 26;
  ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha *= o.alpha ?? 1;
  for (const [extra, col] of [[8, o.edge || 'rgba(120,70,40,.55)'], [0, o.col || 'rgba(255,240,214,.95)']]) {
    for (let i = 0; i < pts.length - 1; i++) {
      const u = pts[i][2], w = W * (.3 + .7 * Math.sin(Math.PI * Math.min(1, .15 + u * .85)));
      ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.lineWidth = w + extra; ctx.strokeStyle = col; ctx.stroke();
    }
  }
  ctx.restore();
}

// ---- little symbols ----
function heart(ctx, x, y, r, col = '#ff4f7b', lw = 4) {
  ctx.beginPath(); ctx.moveTo(x, y + r * .9);
  ctx.bezierCurveTo(x - r * 1.4, y - r * .1, x - r * .7, y - r * 1.2, x, y - r * .45);
  ctx.bezierCurveTo(x + r * .7, y - r * 1.2, x + r * 1.4, y - r * .1, x, y + r * .9);
  ctx.closePath(); fillStroke(ctx, col, lw);
}
function note(ctx, x, y, s, rot = 0, col = '#fff') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const shape = (lw, c) => {
    ellipse(ctx, 0, 0, s * .32, s * .24, -.4); ctx.fillStyle = c; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.stroke(); }
    line(ctx, s * .28, -s * .05, s * .28, -s * 1.1, s * .1 + lw, c);
    ctx.beginPath(); ctx.moveTo(s * .28, -s * 1.1); ctx.quadraticCurveTo(s * .72, -s * .9, s * .6, -s * .48); ctx.lineWidth = s * .1 + lw; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke();
  };
  shape(s * .14, INK); shape(0, col);
  ctx.restore();
}
function zzz(ctx, x, y, t, a = 1, s = 50) {
  if (a <= 0) return;
  for (let i = 0; i < 3; i++) {
    const u = (t * .55 + i / 3) % 1, al = a * Math.sin(Math.PI * u);
    text(ctx, 'z', x + u * s * 1.4 + Math.sin(u * 6) * 8, y - u * s * 2.6, s * (.6 + u * .7), `rgba(255,255,255,${al})`, `rgba(34,28,34,${al})`, s * .16, 'Poppins', 700);
  }
}
function confetti(ctx, t, x, y, n = 40, seed = 3, spread = 700, a = 1) {
  if (t <= 0 || a <= 0) return;
  const R = rng(seed), cols = ['#e0392f', '#f2b52a', '#2f63c9', '#3fa35b', '#7a4bc4', '#ff7eb6'];
  ctx.save(); ctx.globalAlpha *= a;
  const k = 2.4, d = (1 - Math.exp(-k * t)) / k;
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + (R() - .5) * 2.6, sp = spread * (.45 + R() * .8), spin = R() * 10 - 5, r0 = R() * TAU, fq = 4 + R() * 6;
    const px = x + Math.cos(ang) * sp * d, py = y + Math.sin(ang) * sp * d + 260 * t * t;
    ctx.save(); ctx.translate(px, py); ctx.rotate(r0 + t * spin); ctx.scale(1, Math.cos(t * fq));
    ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-10, -6, 20, 12); ctx.restore();
  }
  ctx.restore();
}

// ---- ui: tags, stamps, arrows, magnifier ----
function tag(ctx, x, y, str, k = 1, o = {}) {   // sticker label that pops in with k (0..1)
  if (k <= 0) return;
  const size = o.size || 64, font = o.font || 'Poppins';
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); const sc = backOut(clamp(k)); ctx.scale(sc, sc);
  ctx.font = `700 ${size}px ${font}`; const w = ctx.measureText(str).width + size * .9, h = size * 1.42;
  rrect(ctx, -w / 2 + 8, -h / 2 + 10, w, h, h * .3); ctx.fillStyle = 'rgba(20,10,20,.35)'; ctx.fill();
  rrect(ctx, -w / 2, -h / 2, w, h, h * .3); fillStroke(ctx, o.fill || '#fff4d6', size * .09);
  text(ctx, str, 0, size * .04, size, o.col || INK, INK, 0, font, 700);
  if (o.sub) text(ctx, o.sub, 0, h / 2 + size * .5, size * .46, '#fff', INK, size * .13, 'Poppins', 700);
  ctx.restore();
}
function stamp(ctx, x, y, str, k, o = {}) {   // rubber stamp slam; k 0..1
  if (k <= 0) return;
  const size = o.size || 150, col = o.col || '#d22b2b', p = clamp(k);
  const sc = lerp(2.3, 1, easeOut(clamp(p * 1.7)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.16); ctx.scale(sc, sc); ctx.globalAlpha *= clamp(p * 3);
  ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width + size * .7, h = size * 1.32;
  ctx.fillStyle = o.paper || 'rgba(255,248,235,.0)'; rrect(ctx, -w / 2, -h / 2, w, h, size * .12); ctx.fill();
  ctx.lineWidth = size * .08; ctx.strokeStyle = col; rrect(ctx, -w / 2, -h / 2, w, h, size * .12); ctx.stroke();
  ctx.lineWidth = size * .03; rrect(ctx, -w / 2 + size * .14, -h / 2 + size * .14, w - size * .28, h - size * .28, size * .07); ctx.stroke();
  text(ctx, str, 0, size * .07, size, col, col, 0, 'Poppins', 700);
  const R = rng(9); ctx.fillStyle = o.wear || 'rgba(245,232,205,.55)';
  for (let i = 0; i < 70; i++) { circle(ctx, (R() - .5) * w, (R() - .5) * h, 2 + R() * 6); ctx.fill(); }
  ctx.restore();
}
function arrowLabel(ctx, x, y, tx, ty, str, k, o = {}) {   // label at (x,y), hand-drawn arrow to (tx,ty); k reveals
  if (k <= 0) return;
  const col = o.col || '#e0392f', size = o.size || 64;
  const sx = x + (o.dx ?? 0), sy = y + size * .75;
  const cx = (sx + tx) / 2 + (o.bend ?? 120), cy = (sy + ty) / 2;
  const ak = clamp((k - .15) / .6), n = 30, pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n * ak, iu = 1 - u; pts.push([iu * iu * sx + 2 * iu * u * cx + u * u * tx, iu * iu * sy + 2 * iu * u * cy + u * u * ty]); }
  if (ak > 0) {
    for (const [lw, c] of [[size * .24, INK], [size * .13, col]]) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
    if (ak > .97) {
      const a = Math.atan2(ty - pts[n - 3][1], tx - pts[n - 3][0]);
      for (const [lw, c] of [[size * .24, INK], [size * .13, col]]) for (const sg of [-1, 1]) line(ctx, tx, ty, tx - Math.cos(a + sg * .55) * size * .55, ty - Math.sin(a + sg * .55) * size * .55, lw, c);
    }
  }
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -.06); const sc = backOut(clamp(k / .3)); ctx.scale(sc, sc);
  text(ctx, str, 0, 0, size, col, INK, size * .22, 'Poppins', 700); text(ctx, str, 0, 0, size, col, INK, 0, 'Poppins', 700);
  ctx.restore();
}
function magnifier(ctx, x, y, r, k, drawInside) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); const sc = backOut(clamp(k)); ctx.scale(sc, sc);
  ctx.save(); ctx.rotate(.75); rrect(ctx, r * .98, -r * .13, r * .95, r * .26, r * .1); fillStroke(ctx, '#7a4a2a', r * .045); ctx.restore();
  ctx.save(); circle(ctx, 0, 0, r); ctx.clip(); drawInside(ctx); ctx.restore();
  circle(ctx, 0, 0, r); ctx.lineWidth = r * .13; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = r * .07; ctx.strokeStyle = '#d9b44a'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * .8, -2.7, -2.0); ctx.lineWidth = r * .07; ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}
function flash(ctx, a, col = '#fff') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function speedLines(ctx, cx, cy, a, t, seed = 4, col = 'rgba(255,255,255,.7)') {
  if (a <= 0) return;
  const R = rng(seed); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a);
  for (let i = 0; i < 46; i++) { const ang = R() * TAU, r0 = 380 + R() * 220 + ((t * 900 + R() * 400) % 300), len = 200 + R() * 400, w = 3 + R() * 7;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); ctx.lineTo(cx + Math.cos(ang) * (r0 + len), cy + Math.sin(ang) * (r0 + len)); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
}

// world position of a point given in the goat's head space (same transforms as drawGoat)
function goatPt(x, y, s, o, P) {
  const flip = o.flip || 1, rear = o.rear || 0, hs = o.headScale || 1.32;
  const rot = (q, c, a) => { const dx = q[0] - c[0], dy = q[1] - c[1], cs = Math.cos(a), sn = Math.sin(a); return [c[0] + dx * cs - dy * sn, c[1] + dx * sn + dy * cs]; };
  let p = [.4 + hs * (P[0] - .46), -.98 + hs * (P[1] + 1.06)];
  p = rot(p, [.28, -.78], (o.headRot || 0) + rear * (o.headKeep ?? .85));
  p = rot(p, [-.24, -.45], -rear);
  if (o.lean) p = rot(p, [0, 0], o.lean);
  p = [p[0], p[1] - (o.hop || 0)];
  return [x + p[0] * s * flip, y + p[1] * s * (o.squash || 1)];
}
const GOAT_TOP = [.55, -1.27], GOAT_MOUTH = [.79, -.96], GOAT_EYE = [.615, -1.14];
function discoBall(ctx, x, y, r, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, r * .5, x, y, r * 3); g.addColorStop(0, 'rgba(200,220,255,.35)'); g.addColorStop(1, 'rgba(200,220,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); ctx.restore();
  circle(ctx, x, y, r); ctx.fillStyle = '#b8c2d8'; ctx.fill();
  ctx.save(); circle(ctx, x, y, r); ctx.clip();
  const rot = t * 2;
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
    const u = ((i / 5 + rot * .2) % 2 + 3) % 2 - 1, v = j / 5;
    const px = x + Math.sin(u * Math.PI / 2) * r * Math.cos(v * Math.PI / 2), py = y + Math.sin(v * Math.PI / 2) * r;
    const b = .5 + .5 * Math.sin(i * 1.7 + j * 2.3 + t * 6);
    ctx.fillStyle = `rgba(${200 + 55 * b},${210 + 45 * b},255,1)`; ctx.fillRect(px - r * .08, py - r * .08, r * .15, r * .15);
  }
  ctx.fillStyle = 'rgba(30,10,60,.25)'; ctx.fillRect(x + r * .2, y - r, r, r * 2);
  ctx.restore();
  circle(ctx, x, y, r); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  sparkle(ctx, x - r * .4, y - r * .5, r * .35, .5 + .5 * Math.sin(t * 9));
}
function discoSpots(ctx, t, cx, cy, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const cols = ['255,90,160', '90,200,255', '255,230,90', '140,255,140'];
  for (let i = 0; i < 14; i++) { const ang = i * 2.4 + t * 1.3, rr = 160 + (i % 5) * 90; const x = cx + Math.cos(ang) * rr * 1.6, y = cy + Math.sin(ang) * rr * .5;
    ellipse(ctx, x, y, 34, 14); ctx.fillStyle = `rgba(${cols[i % 4]},${.45 * a})`; ctx.fill(); }
  ctx.restore();
}
function scrollBanner(ctx, x, y, w, k, title, sub, k2) {   // parchment that unrolls sideways
  if (k <= 0) return;
  const hw = w / 2 * easeOut(clamp(k)), h = 190;
  rrect(ctx, x - hw, y - h / 2, hw * 2, h, 6); fillStroke(ctx, '#f3e0b5', 6, '#5a4630');
  ctx.save(); rrect(ctx, x - hw, y - h / 2, hw * 2, h, 6); ctx.clip();
  ctx.fillStyle = 'rgba(160,110,50,.15)'; for (let i = 0; i < 6; i++) { circle(ctx, x - w / 2 + i * w / 5, y + (i % 2 ? 30 : -40), 50); ctx.fill(); }
  if (k2 > 0) {
    ctx.globalAlpha = clamp(k2);
    text(ctx, title, x, y - 22, 84, '#7a2f1e', INK, 0, 'Lora', 700);
    text(ctx, sub, x, y + 52, 40, '#5a4630', INK, 0, 'Lora', 700);
  }
  ctx.restore();
  for (const sd of [-1, 1]) { rrect(ctx, x + sd * hw - 26, y - h / 2 - 22, 52, h + 44, 22); fillStroke(ctx, '#e2c48a', 6, '#5a4630'); ctx.fillStyle = 'rgba(90,60,30,.25)'; ctx.fillRect(x + sd * hw + 2, y - h / 2 - 16, 20, h + 32); }
}
function redX(ctx, x, y, r, k) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); const sc = backOut(clamp(k)); ctx.scale(sc, sc); ctx.rotate(.05);
  for (const [lw, c] of [[r * .34, INK], [r * .22, '#e8322f']]) { line(ctx, -r, -r, r, r, lw, c); line(ctx, r, -r, -r, r, lw, c); }
  ctx.restore();
}
