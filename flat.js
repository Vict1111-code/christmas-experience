/* The simple version of the Christmas surprise, for phones and browsers that can't run 3D.
   app.js loads this file only when 3D is not available. Same journey, drawn on a flat canvas:
   welcome -> gifts -> letter -> history -> finale (light the tree + fireworks) -> pass it on */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const X = window.XMAS;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => 1 - Math.pow(1 - t, 3);
const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
document.documentElement.dataset.engine = 'flat';

/* ================================================================== data from the link */
function toB64url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64url(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
}
const clean = (v, max) => typeof v === 'string'
  ? v.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max)
  : '';
function readData() {
  const d = { ...X.defaults, wishes: [...X.defaults.wishes] };
  let q;
  try { q = new URLSearchParams(location.search); } catch (e) { return d; }
  const raw = q.get('d');
  if (raw) {
    try {
      const o = JSON.parse(fromB64url(raw));
      if (o && typeof o === 'object') {
        if (clean(o.t, 40)) d.to = clean(o.t, 40);
        if (clean(o.f, 40)) d.from = clean(o.f, 40);
        if (clean(o.m, 600)) d.message = clean(o.m, 600);
        if (Array.isArray(o.w)) o.w.slice(0, 5).forEach((w, i) => { const c = clean(w, 120); if (c) d.wishes[i] = c; });
      }
    } catch (e) { /* a broken link still opens with the defaults */ }
  }
  if (clean(q.get('to'), 40)) d.to = clean(q.get('to'), 40);
  if (clean(q.get('from'), 40)) d.from = clean(q.get('from'), 40);
  return d;
}
const D = readData();

$('wTo').textContent = D.to || 'my friend';
$('wFrom').textContent = D.from;
$('lTo').textContent = D.to || 'friend';
$('lFrom').textContent = D.from;
$('wName').textContent = D.to || '';
$('lBody').textContent = '';
D.message.split(/\n\s*\n/).forEach(par => {
  const p = document.createElement('p');
  p.textContent = par.trim();
  $('lBody').appendChild(p);
});
document.title = D.to ? `A Christmas surprise for ${D.to}` : 'A Christmas surprise for you';

/* ================================================================== history cards */
const track = $('track');
track.innerHTML = X.history.map(h =>
  `<article class="card">${X.art[h.art] || ''}<div class="txt"><p class="when"></p><h3></h3><p class="body"></p></div></article>`
).join('');
[...track.children].forEach((card, i) => {
  const h = X.history[i];
  card.querySelector('.when').textContent = h.when;
  card.querySelector('h3').textContent = h.title;
  card.querySelector('.body').textContent = h.text;
});

/* ================================================================== sound */
let ac = null, master = null, noiseBuf = null, muted = false, currentMusic = null;
const mCalm = $('mCalm'), mBright = $('mBright');
function initAudio() {
  if (ac) { if (ac.resume) ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  } catch (e) { ac = null; }
}
function env(g, t, peak, attack, decay) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}
function bell(f, when = 0, vol = 0.14, dur = 1.6) {
  if (!ac || muted) return;
  const t = ac.currentTime + when, g = ac.createGain();
  env(g, t, vol, 0.01, dur);
  g.connect(master);
  [[1, 1], [2.76, 0.3], [5.4, 0.1]].forEach(([m, a]) => {
    const o = ac.createOscillator(), og = ac.createGain();
    o.frequency.value = f * m; og.gain.value = a;
    o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.1);
  });
}
function whistle(dur) {
  if (!ac || muted) return;
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(rand(500, 700), t);
  o.frequency.exponentialRampToValueAtTime(rand(1300, 1900), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.035, t + 0.1);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function boom(size = 1) {
  if (!ac || muted) return;
  const t = ac.currentTime + 0.04;
  const n = ac.createBufferSource(); n.buffer = noiseBuf;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass';
  lp.frequency.setValueAtTime(1600, t); lp.frequency.exponentialRampToValueAtTime(120, t + 1.2);
  const g = ac.createGain(); env(g, t, 0.9 * size, 0.005, 1.6);
  n.connect(lp); lp.connect(g); g.connect(master); n.start(t); n.stop(t + 1.8);
  const o = ac.createOscillator(), og = ac.createGain();
  o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.5);
  env(og, t, 0.8 * size, 0.005, 0.6);
  o.connect(og); og.connect(master); o.start(t); o.stop(t + 0.7);
  const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500; hp.connect(master);
  const count = reduce ? 8 : 20;
  for (let i = 0; i < count; i++) {
    const ct = t + 0.55 + Math.random() * 1.1;
    const c = ac.createBufferSource(); c.buffer = noiseBuf; c.playbackRate.value = rand(0.6, 1.6);
    const cg = ac.createGain(); env(cg, ct, rand(0.08, 0.25) * size, 0.002, rand(0.02, 0.06));
    c.connect(cg); cg.connect(hp); c.start(ct, Math.random()); c.stop(ct + 0.1);
  }
}
function playMusic(el, vol = 0.8) {
  if (currentMusic && currentMusic !== el) currentMusic.pause();
  currentMusic = el;
  if (muted || !el) return;
  try { el.volume = vol; } catch (e) {}
  const p = el.play();
  if (p && p.catch) p.catch(() => {});
}
$('snd').addEventListener('click', () => {
  muted = !muted;
  $('snd').textContent = muted ? 'Sound off' : 'Sound on';
  $('snd').setAttribute('aria-pressed', String(!muted));
  if (master) master.gain.value = muted ? 0 : 1;
  if (muted) { mCalm.pause(); mBright.pause(); }
  else { initAudio(); if (currentMusic) playMusic(currentMusic, currentMusic.volume || 0.8); }
});

/* ================================================================== the flat scene */
const S = { scene: 'welcome', started: false, treeLit: false, holding: false, holdT: 0, fireworksOn: false, finaleShown: false, bursts: 0, opened: [false, false, false, false, false] };
const old = $('c');
const cv = document.createElement('canvas');
cv.id = 'c'; cv.className = 'flat';
cv.setAttribute('aria-label', 'A Christmas tree on a snowy hill at night');
old.replaceWith(cv);
const g = cv.getContext('2d');
let W = 0, Hh = 0;
const L = {};
function layout() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; Hh = innerHeight;
  cv.width = W * dpr; cv.height = Hh * dpr; cv.style.width = W + 'px'; cv.style.height = Hh + 'px';
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  L.groundY = Hh * 0.78;
  L.treeH = Math.min(Hh * 0.5, W * 0.85);
  L.treeW = L.treeH * 0.72;
  L.cx = W / 2;
  L.top = L.groundY - L.treeH;
  L.gs = clamp(Math.min(L.treeW * 0.2, W * 0.13), 30, 90);
  const off = [-2, -1, 0, 1, 2];
  const step = Math.min(L.treeW * 0.5, W * 0.18);
  L.gifts = off.map((o, i) => ({ x: L.cx + o * step, y: L.groundY + (i % 2 ? L.gs * 0.3 : L.gs * 0.1), s: L.gs * (i === 2 ? 1.05 : 0.9) }));
}
addEventListener('resize', layout); layout();
const stars = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random() * 0.7, r: rand(0.5, 1.6), p: rand(0, 6) }));
const snow = Array.from({ length: reduce ? 60 : 160 }, () => ({ x: Math.random(), y: Math.random(), v: rand(0.03, 0.09), r: rand(1, 2.6), p: rand(0, 6) }));
const lights = Array.from({ length: 56 }, (_, i) => ({ t: i / 56, col: ['#ffd166', '#ff4d6d', '#5ce1e6', '#ff9f1c', '#9bff6b', '#ffffff'][i % 6], ph: rand(0, 6) }));
const giftCols = [['#d7263d', '#ffd166'], ['#1f6b4a', '#fff4e0'], ['#3a5bd9', '#ffcc4d'], ['#ffcc4d', '#d7263d'], ['#8e3bd1', '#ffe6f0']];
const giftAnim = [-1, -1, -1, -1, -1];
const parts = [], rockets = [];
let lightsOn = 0, lightsTarget = 0, spread = 0, spreading = false, holdF = 0, flashA = 0, time = 0;

function burst(x, y, cols, n, speed, grav, life, size) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = speed * rand(0.55, 1);
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: grav, life: life * rand(0.8, 1.1), age: 0, c: cols[i % cols.length], r: size * rand(0.7, 1.2) });
  }
}
const fwCols = [['#ffd166', '#fff2c2'], ['#ff4d6d', '#ffc2d1'], ['#5ce1e6', '#e8ffff'], ['#9bff6b', '#ffd166'], ['#c77dff', '#ffe6f0'], ['#ff9f1c', '#ffffff']];
function launchTo(x, y, big) {
  const dur = rand(0.8, 1.1);
  rockets.push({ x0: x + rand(-30, 30), y0: Hh, x, y, t: 0, dur, big, hist: [] });
  whistle(dur);
}
function launchRandom() { launchTo(rand(W * 0.15, W * 0.85), rand(Hh * 0.12, Hh * 0.42)); }
function explode(x, y, big) {
  const k = Math.min(W, Hh);
  burst(x, y, fwCols[(Math.random() * fwCols.length) | 0], Math.round((reduce ? 60 : 130) * (big ? 1.6 : 1)), k * (big ? 0.55 : 0.4), k * 0.25, big ? 2.6 : 2, big ? 3.2 : 2.4);
  burst(x, y, ['#ffffff'], 30, k * 0.12, k * 0.1, 0.7, 2);
  flashA = 0.35;
  boom(big ? 1.2 : 1);
  if (S.scene === 'finale' && S.fireworksOn) onBurst();
}
function giftAt(x, y) {
  for (let i = 0; i < 5; i++) { const q = L.gifts[i]; if (Math.abs(x - q.x) < q.s * 0.75 && y > q.y - q.s * 1.6 && y < q.y + 14) return i; }
  return -1;
}
const onStar = (x, y) => Math.hypot(x - L.cx, y - (L.top - 6)) < Math.max(48, L.treeW * 0.16);
let downAt = null;
cv.addEventListener('pointerdown', e => {
  downAt = { x: e.clientX, y: e.clientY };
  if (S.scene === 'finale' && !S.treeLit && onStar(e.clientX, e.clientY)) { initAudio(); startHold(); }
});
cv.addEventListener('pointerup', e => {
  if (S.holding) endHold(false);
  if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 12 || !S.started) return;
  const x = e.clientX, y = e.clientY;
  if (S.fireworksOn) { launchTo(x, Math.min(y, Hh * 0.6)); return; }
  if (S.scene === 'gifts') { const i = giftAt(x, y); if (i >= 0) { openGift(i); return; } }
  if (Math.abs(x - L.cx) < L.treeW / 2 && y > L.top && y < L.groundY) bell(NOTES[(Math.random() * NOTES.length) | 0], 0, 0.16, 1.8);
});
cv.addEventListener('pointercancel', () => { if (S.holding) endHold(false); });

function tri(cx, topY, w, h, col) { g.fillStyle = col; g.beginPath(); g.moveTo(cx, topY); g.lineTo(cx + w / 2, topY + h); g.lineTo(cx - w / 2, topY + h); g.closePath(); g.fill(); }
function starShape(x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.42 : r, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
function halo(x, y, R, col, a) {
  if (a <= 0.01 || R <= 0) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, R);
  gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.globalAlpha = 1;
}
function glowDot(x, y, r, col, a) {
  if (r > 6) { halo(x, y, r * 3, col, a * 0.5); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; return; }
  const op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
  halo(x, y, r * 3, col, a * 0.45);
  g.globalCompositeOperation = op;
  g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1;
}

function draw(dt) {
  time += dt;
  if (S.holding && !S.treeLit) {
    S.holdT += dt;
    holdF = clamp(S.holdT / 1.3, 0, 1);
    $('holdFill').style.height = (holdF * 100).toFixed(0) + '%';
    if (holdF >= 1) { endHold(true); lightTree(); }
  }
  const sky = g.createLinearGradient(0, 0, 0, Hh);
  sky.addColorStop(0, '#060b20'); sky.addColorStop(1, '#1d2c66');
  g.fillStyle = sky; g.fillRect(0, 0, W, Hh);
  g.fillStyle = '#e7eeff';
  for (const s of stars) { g.globalAlpha = 0.5 + 0.5 * Math.sin(time * 1.5 + s.p); g.beginPath(); g.arc(s.x * W, s.y * Hh, s.r, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  halo(W * 0.15, Hh * 0.14, Math.min(W, Hh) * 0.16, '#9db8ff', 0.45); g.fillStyle = '#fff4d6'; g.beginPath(); g.arc(W * 0.15, Hh * 0.14, Math.min(W, Hh) * 0.05, 0, 7); g.fill();
  g.fillStyle = '#dfe8fb';
  g.beginPath(); g.ellipse(W * 0.2, L.groundY + Hh * 0.08, W * 0.7, Hh * 0.18, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(W * 0.85, L.groundY + Hh * 0.1, W * 0.6, Hh * 0.18, 0, 0, 7); g.fill();
  g.fillStyle = '#eef3ff'; g.fillRect(0, L.groundY + Hh * 0.06, W, Hh);

  if (spreading) { spread = Math.min(1, spread + dt / 2.4); lightsTarget = 1; if (spread >= 1) spreading = false; }
  lightsOn += (lightsTarget - lightsOn) * Math.min(1, dt * 1.4);
  if (lightsOn > 0.05) halo(L.cx, L.groundY - L.treeH * 0.45, L.treeW * 0.9, '#ffb45a', lightsOn * 0.3);
  g.fillStyle = '#5a3a22'; g.fillRect(L.cx - L.treeW * 0.06, L.groundY - L.treeH * 0.12, L.treeW * 0.12, L.treeH * 0.14);
  [[1, 0.42, 0.5], [0.8, 0.62, 0.38], [0.6, 0.8, 0.3], [0.38, 1, 0.24]].forEach(([w, topF, h]) => tri(L.cx, L.groundY - L.treeH * topF, L.treeW * w, L.treeH * h, '#1f7a4d'));
  for (const b of lights) {
    const y = L.groundY - L.treeH * (0.12 + b.t * 0.8);
    const halfW = L.treeW * 0.5 * (1 - b.t * 0.85) * 0.85;
    const x = L.cx + Math.sin(b.t * Math.PI * 2 * 5.5) * halfW;
    const on = S.treeLit ? (b.t <= spread ? 1 : 0.15) : 1;
    glowDot(x, y, Math.max(2.5, L.treeW * 0.018), b.col, clamp(0.15 + lightsOn * on * (0.55 + 0.45 * Math.sin(time * 3 + b.ph)), 0, 1));
  }
  const sp = 1 + (S.scene === 'finale' && !S.treeLit ? 0.12 * Math.sin(time * 4) + holdF * 0.3 : 0);
  const sa = S.treeLit ? 1 : (S.scene === 'finale' ? 0.55 + holdF * 0.45 : 0.4 + lightsOn * 0.5);
  halo(L.cx, L.top - 6, L.treeW * 0.3 * sp, '#ffe38a', sa * 0.8);
  g.fillStyle = '#ffd34d'; starShape(L.cx, L.top - 6, L.treeW * 0.1 * sp);

  L.gifts.forEach((q, i) => {
    const [box, rib] = giftCols[i], s = q.s;
    const bob = (!S.opened[i] && S.scene === 'gifts' && !reduce) ? Math.max(0, Math.sin(time * 2.6 + i * 1.4)) * 4 : 0;
    const by = q.y - s - bob;
    g.fillStyle = box; g.fillRect(q.x - s / 2, by, s, s);
    g.fillStyle = rib; g.fillRect(q.x - s * 0.07, by, s * 0.14, s);
    let lidY = by - s * 0.18, lidA = 1;
    if (giftAnim[i] >= 0) { giftAnim[i] += dt; const t = Math.min(1, giftAnim[i] / 1.2); lidY -= ease(t) * s * 1.6; lidA = Math.max(0, 1 - Math.max(0, (t - 0.5) * 2)); }
    if (lidA > 0) {
      g.globalAlpha = lidA;
      g.fillStyle = box; g.fillRect(q.x - s * 0.56, lidY, s * 1.12, s * 0.2);
      g.fillStyle = rib; g.fillRect(q.x - s * 0.07, lidY, s * 0.14, s * 0.2);
      g.beginPath(); g.ellipse(q.x - s * 0.14, lidY - s * 0.08, s * 0.14, s * 0.08, -0.5, 0, 7); g.fill();
      g.beginPath(); g.ellipse(q.x + s * 0.14, lidY - s * 0.08, s * 0.14, s * 0.08, 0.5, 0, 7); g.fill();
      g.globalAlpha = 1;
    }
  });

  g.fillStyle = '#fff';
  for (const f of snow) {
    f.y += f.v * dt * (reduce ? 0.4 : 1); f.x += Math.sin(time + f.p) * 0.0006;
    if (f.y > 1) { f.y = -0.02; f.x = Math.random(); }
    g.globalAlpha = 0.85; g.beginPath(); g.arc(f.x * W, f.y * Hh, f.r, 0, 7); g.fill();
  }
  g.globalAlpha = 1;

  g.globalCompositeOperation = 'lighter';
  for (let j = rockets.length - 1; j >= 0; j--) {
    const r = rockets[j]; r.t += dt;
    const f = Math.min(1, r.t / r.dur), e = 1 - Math.pow(1 - f, 2);
    const x = r.x0 + (r.x - r.x0) * e, y = r.y0 + (r.y - r.y0) * e;
    r.hist.unshift([x, y]); if (r.hist.length > 14) r.hist.pop();
    r.hist.forEach(([hx, hy], i) => glowDot(hx, hy, 2.2 * (1 - i / 14), '#ffcf8a', 1 - i / 14));
    if (f >= 1) { rockets.splice(j, 1); explode(x, y, r.big); }
  }
  for (let j = parts.length - 1; j >= 0; j--) {
    const p = parts[j]; p.age += dt;
    p.vy += p.g * dt; p.vx *= 1 - 1.2 * dt; p.vy *= 1 - 1.2 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    const life = p.age / p.life; let a = Math.max(0, 1 - life * life);
    if (life > 0.5 && Math.random() < 0.3) a *= 0.2;
    glowDot(p.x, p.y, p.r * (1 - life * 0.4), p.c, a);
    if (p.age >= p.life) parts.splice(j, 1);
  }
  g.globalCompositeOperation = 'source-over';
  if (flashA > 0) { g.fillStyle = `rgba(255,240,200,${flashA * 0.25})`; g.fillRect(0, 0, W, Hh); flashA = Math.max(0, flashA - dt); }
}
let last = performance.now();
function loop(now) { const dt = Math.min((now - last) / 1000, 0.05) || 0.016; last = now; draw(dt); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

/* ================================================================== gifts */
let wishTimer = 0;
function showWish(text) {
  $('wishText').textContent = text;
  $('wish').classList.add('show');
  clearTimeout(wishTimer);
  wishTimer = setTimeout(() => $('wish').classList.remove('show'), 4200);
}
$('dots').innerHTML = S.opened.map(() => '<i></i>').join('');
function markDots() {
  [...$('dots').children].forEach((d, i) => d.classList.toggle('done', S.opened[i]));
  const left = S.opened.filter(o => !o).length;
  $('nextGift').hidden = left === 0;
  $('toLetter').hidden = left !== 0;
  $('hint').textContent = left === 0 ? 'All your gifts are open. Your letter is waiting.'
    : left === 5 ? 'Tap a gift under the tree to open it.'
    : `${left} ${left === 1 ? 'gift' : 'gifts'} left. Tap one to open it.`;
}
function openGift(i) {
  if (S.scene !== 'gifts' || S.opened[i]) return;
  S.opened[i] = true;
  giftAnim[i] = 0; lightsTarget = Math.max(lightsTarget, 0.4);
  const q = L.gifts[i], k = Math.min(W, Hh);
  burst(q.x, q.y - q.s * 1.2, [giftCols[i][0], giftCols[i][1], '#ffd166', '#ffffff'], reduce ? 40 : 90, k * 0.2, k * 0.3, 1.4, 2.2);
  const b = NOTES[i % 4];
  [b, b * 1.25, b * 1.5, b * 2].forEach((f, n) => bell(f, n * 0.11, 0.12, 1.8));
  showWish(D.wishes[i]);
  markDots();
}
$('nextGift').addEventListener('click', () => { const i = S.opened.findIndex(o => !o); if (i >= 0) openGift(i); });

/* ================================================================== finale */
function startHold() { if (S.treeLit) return; S.holding = true; S.holdT = 0; }
function endHold(done) {
  S.holding = false;
  if (!done) { S.holdT = 0; holdF = 0; $('holdFill').style.height = '0%'; }
}
const holdBtn = $('holdBtn');
holdBtn.addEventListener('pointerdown', e => { e.preventDefault(); initAudio(); startHold(); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => holdBtn.addEventListener(ev, () => { if (S.holding) endHold(false); }));
holdBtn.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !S.treeLit) { e.preventDefault(); lightTree(); } });
holdBtn.addEventListener('contextmenu', e => e.preventDefault());
function lightTree() {
  if (S.treeLit) return;
  S.treeLit = true; S.holding = false;
  holdBtn.hidden = true;
  $('fHint').textContent = 'The tree is lit! Get ready…';
  spreading = true; spread = 0;
  const k = Math.min(W, Hh);
  burst(L.cx, L.top - 6, ['#ffd166', '#fff4d6', '#ffb800'], reduce ? 50 : 110, k * 0.25, k * 0.1, 1.6, 2.4);
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, n) => bell(f, n * 0.12, 0.12, 2.2));
  playMusic(mBright, 0.5);
  setTimeout(startFireworks, reduce ? 1200 : 2600);
}
function startFireworks() {
  S.fireworksOn = true;
  $('fHint').textContent = 'Tap anywhere in the sky to launch fireworks!';
  $('stepName').textContent = 'Fireworks';
  setTimeout(launchRandom, 400);
  setTimeout(launchRandom, 1300);
}
function onBurst() {
  S.bursts++;
  if (!S.finaleShown && S.bursts >= 5) showWords();
}
function showWords() {
  S.finaleShown = true;
  $('fHint').textContent = '';
  launchTo(W / 2, Hh * 0.32, true);
  setTimeout(() => launchTo(W * 0.25, Hh * 0.22), 450);
  setTimeout(() => launchTo(W * 0.75, Hh * 0.24), 800);
  setTimeout(() => { $('words').classList.add('lit'); $('w1').classList.add('on'); }, 1500);
  setTimeout(() => { $('w2').classList.add('on'); bell(1046.5, 0, 0.12, 2); bell(1318.5, 0.15, 0.12, 2); }, 4000);
  setTimeout(() => {
    $('stepName').textContent = 'Merry Christmas!';
    $('fHint').textContent = 'Keep tapping the sky for more fireworks.';
    $('toPass').hidden = false; $('again').hidden = false;
  }, 6200);
  for (let n = 1; n <= 6; n++) setTimeout(() => { if (S.scene === 'finale') launchRandom(); }, 2000 + n * 1500);
}
$('again').addEventListener('click', () => { for (let n = 0; n < 5; n++) setTimeout(launchRandom, n * 450); });

/* ================================================================== scenes */
const screens = ['welcome', 'letter', 'history', 'pass'];
const bars = { gifts: 'giftsBar', finale: 'finaleBar' };
const stepNames = { gifts: 'Your gifts', finale: 'Light the tree' };
function go(s) {
  S.scene = s;
  $('wish').classList.remove('show');
  screens.forEach(id => $(id).classList.toggle('show', id === s));
  Object.entries(bars).forEach(([k, id]) => $(id).classList.toggle('show', k === s));
  $('hud').classList.toggle('on', s !== 'welcome');
  $('words').hidden = s !== 'finale';
  $('stepName').textContent = stepNames[s] || '';
  if (s === 'history') setTimeout(hUpdate, 80);
  const focus = { letter: 'toHistory', history: 'track', pass: 'fTo' }[s];
  if (focus) setTimeout(() => { try { $(focus).focus({ preventScroll: true }); } catch (e) {} }, 400);
}
function begin(withSound) {
  if (S.started) return;
  S.started = true;
  muted = !withSound;
  $('snd').textContent = muted ? 'Sound off' : 'Sound on';
  $('snd').setAttribute('aria-pressed', String(!muted));
  initAudio();
  if (master) master.gain.value = muted ? 0 : 1;
  playMusic(mCalm, 0.8);
  go('gifts');
  markDots();
  setTimeout(() => { lightsTarget = 0.4; [659.25, 783.99, 1046.5].forEach((f, k) => bell(f, k * 0.15, 0.08, 2)); }, reduce ? 100 : 1400);
}
$('enterMusic').addEventListener('click', () => begin(true));
$('enterQuiet').addEventListener('click', () => begin(false));
$('toLetter').addEventListener('click', () => go('letter'));
$('toHistory').addEventListener('click', () => go('history'));
$('toFinale').addEventListener('click', () => go('finale'));
$('toPass').addEventListener('click', () => go('pass'));
$('restart').addEventListener('click', () => { location.href = location.pathname + location.search; });

/* history carousel */
let hIndex = 0;
function hUpdate() {
  const cards = [...track.children];
  const mid = track.scrollLeft + track.clientWidth / 2;
  let best = 0, bd = Infinity;
  cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
  if (track.clientWidth > 0 && track.scrollWidth > track.clientWidth && track.scrollLeft >= track.scrollWidth - track.clientWidth - 4) best = cards.length - 1;
  hIndex = best;
  $('hCount').textContent = `${best + 1} of ${cards.length}`;
  $('hPrev').disabled = best === 0;
  $('hNext').disabled = best === cards.length - 1;
  if (best === cards.length - 1) $('toFinale').hidden = false;
}
function hGo(i) {
  const c = track.children[clamp(i, 0, track.children.length - 1)];
  track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
}
track.addEventListener('scroll', () => requestAnimationFrame(hUpdate), { passive: true });
$('hPrev').addEventListener('click', () => hGo(hIndex - 1));
$('hNext').addEventListener('click', () => hGo(hIndex + 1));
track.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { e.preventDefault(); hGo(hIndex + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); hGo(hIndex - 1); }
});
hUpdate();

/* pass it on */
$('fWishes').innerHTML = D.wishes.map((_, i) => `<label>Wish ${i + 1}<input id="fw${i}" maxlength="120"></label>`).join('');
D.wishes.forEach((w, i) => { $('fw' + i).value = w; });
$('fMsg').value = D.message;
let lastLink = '';
$('passForm').addEventListener('submit', e => {
  e.preventDefault();
  const to = clean($('fTo').value, 40), from = clean($('fFrom').value, 40) || 'A friend';
  const m = clean($('fMsg').value, 600) || X.defaults.message;
  const w = D.wishes.map((d, i) => clean($('fw' + i).value, 120) || X.defaults.wishes[i]);
  lastLink = `${location.origin}${location.pathname}?d=${toB64url(JSON.stringify({ t: to, f: from, m, w }))}`;
  $('oLink').value = lastLink;
  $('oTo').textContent = to || 'your friend';
  $('share').hidden = !navigator.share;
  const msg = `${to ? to + ', ' : ''}${from} sent you a Christmas surprise. Open it here:`;
  $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(`${msg} ${lastLink}`);
  $('out').hidden = false;
  $('copied').textContent = '';
  setTimeout(() => $('out').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }), 50);
});
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(lastLink); $('copied').textContent = 'Link copied.'; }
  catch (e) { $('oLink').select(); try { document.execCommand('copy'); $('copied').textContent = 'Link copied.'; } catch (er) { $('copied').textContent = 'Select the link above and copy it.'; } }
});
$('share').addEventListener('click', async () => {
  const to = clean($('fTo').value, 40);
  try { await navigator.share({ title: 'A Christmas surprise', text: to ? `A Christmas surprise for ${to}` : 'A Christmas surprise for you', url: lastLink }); } catch (e) {}
});
$('creditsBtn').addEventListener('click', () => { const d = $('credits'); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); });

/* ready */
const ready = () => {
  $('enterMusic').disabled = false; $('enterQuiet').disabled = false;
  $('enterMusic').textContent = 'Enter with music';
};
if (document.fonts && document.fonts.load) {
  Promise.race([document.fonts.load('700 40px "Mountains of Christmas"'), new Promise(r => setTimeout(r, 2500))]).then(ready, ready);
} else ready();
})();
