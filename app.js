/* A Christmas surprise: a 3D journey in six scenes.
   welcome -> gifts -> letter -> history -> finale (light the tree + fireworks) -> pass it on */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const X = window.XMAS;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const smallScreen = Math.min(innerWidth, innerHeight) < 600;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => 1 - Math.pow(1 - t, 3);

/* ------------------------------------------------------------------ data from the link */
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

function fillText() {
  $('wTo').textContent = D.to || 'my friend';
  $('wFrom').textContent = D.from;
  $('lTo').textContent = D.to || 'friend';
  $('lFrom').textContent = D.from;
  const body = $('lBody');
  body.textContent = '';
  D.message.split(/\n\s*\n/).forEach(par => {
    const p = document.createElement('p');
    p.textContent = par.trim();
    body.appendChild(p);
  });
  document.title = D.to ? `A Christmas surprise for ${D.to}` : 'A Christmas surprise for you';
}
fillText();

/* ------------------------------------------------------------------ history cards */
const track = $('track');
track.innerHTML = X.history.map((h, i) =>
  `<article class="card" data-i="${i}">${X.art[h.art] || ''}<div class="txt"><p class="when"></p><h3></h3><p class="body"></p></div></article>`
).join('');
[...track.children].forEach((card, i) => {
  const h = X.history[i];
  card.querySelector('.when').textContent = h.when;
  card.querySelector('h3').textContent = h.title;
  card.querySelector('.body').textContent = h.text;
});

/* ------------------------------------------------------------------ sound */
let ac = null, master = null, noiseBuf = null, muted = false;
const mCalm = $('mCalm'), mBright = $('mBright');
let currentMusic = null;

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
  o.type = 'sine';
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
  // the blast: filtered noise
  const n = ac.createBufferSource(); n.buffer = noiseBuf;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass';
  lp.frequency.setValueAtTime(1600, t); lp.frequency.exponentialRampToValueAtTime(120, t + 1.2);
  const g = ac.createGain(); env(g, t, 0.9 * size, 0.005, 1.6);
  n.connect(lp); lp.connect(g); g.connect(master); n.start(t); n.stop(t + 1.8);
  // the thump
  const o = ac.createOscillator(), og = ac.createGain();
  o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.5);
  env(og, t, 0.8 * size, 0.005, 0.6);
  o.connect(og); og.connect(master); o.start(t); o.stop(t + 0.7);
  // the crackle that follows
  const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500; hp.connect(master);
  const count = reduce ? 8 : 26;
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
function setMusicVolume(v) { if (currentMusic) { try { currentMusic.volume = v; } catch (e) {} } }
$('snd').addEventListener('click', () => {
  muted = !muted;
  $('snd').textContent = muted ? 'Sound off' : 'Sound on';
  $('snd').setAttribute('aria-pressed', String(!muted));
  if (master) master.gain.value = muted ? 0 : 1;
  if (muted) { mCalm.pause(); mBright.pause(); }
  else { initAudio(); if (currentMusic) playMusic(currentMusic, currentMusic.volume || 0.8); }
});

/* ------------------------------------------------------------------ 3D */
if (!window.THREE) {
  $('err').hidden = false;
  $('err').textContent = 'The 3D scene could not load. Please check your connection and reload the page.';
  $('enterMusic').textContent = 'Could not load';
  return;
}
const canvas = $('c');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !smallScreen, powerPreference: 'high-performance' });
} catch (e) {
  $('err').hidden = false;
  $('err').textContent = 'This browser cannot show 3D. Try opening the link in Chrome or Safari.';
  $('enterMusic').textContent = 'Cannot show 3D';
  return;
}
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, smallScreen ? 1.6 : 2));

const NIGHT = 0x0b1430;
const scene = new THREE.Scene();
scene.background = new THREE.Color(NIGHT);
scene.fog = new THREE.FogExp2(NIGHT, 0.03);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 250);

function radial(size, stops) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d'), r = size / 2;
  const gr = g.createRadialGradient(r, r, 0, r, r, r);
  stops.forEach(([o, c]) => gr.addColorStop(o, c));
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(cv);
}
const dotTex = radial(64, [[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]);
const glowTex = radial(128, [[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]);
function glow(color, size, opacity) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  s.scale.set(size, size, 1);
  return s;
}

/* lights (fixed count, so materials never recompile) */
scene.add(new THREE.HemisphereLight(0x9db8ff, 0x223055, 0.6));
const moonLight = new THREE.DirectionalLight(0xc8d8ff, 0.5);
moonLight.position.set(-8, 12, 6); scene.add(moonLight);
const warm = new THREE.PointLight(0xffb45a, 0, 10, 2);
warm.position.set(0, 2.2, 0); scene.add(warm);
const flashes = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffffff, 0, 40, 1.5); scene.add(l); return { l, t: 1 }; });
let flashIdx = 0;

/* ground, hills, far pines */
const snowMat = new THREE.MeshStandardMaterial({ color: 0xe6eeff, roughness: 1 });
const ground = new THREE.Mesh(new THREE.CircleGeometry(70, 64), snowMat);
ground.rotation.x = -Math.PI / 2; scene.add(ground);
for (let i = 0; i < 26; i++) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), snowMat);
  const a = Math.random() * Math.PI * 2, r = 4.5 + Math.random() * 14;
  m.position.set(Math.cos(a) * r, -0.2, Math.sin(a) * r);
  m.scale.set(1 + Math.random() * 2.2, 0.3 + Math.random() * 0.4, 1 + Math.random() * 2.2);
  scene.add(m);
}
const farPine = new THREE.MeshStandardMaterial({ color: 0x174a38, roughness: 0.9, flatShading: true });
for (let i = 0; i < (smallScreen ? 26 : 40); i++) {
  const a = Math.random() * Math.PI * 2, r = 7.5 + Math.random() * 16, s = 0.6 + Math.random() * 1.2;
  const p = new THREE.Group();
  [[1, 1.6, 0.3], [0.75, 1.3, 1.1], [0.5, 1, 1.8]].forEach(([rr, h, y]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(rr, h, 7), farPine);
    c.position.y = y + h / 2; p.add(c);
  });
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 7), snowMat);
  cap.position.y = 2.6; p.add(cap);
  p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
  p.scale.setScalar(s); scene.add(p);
}

/* sky */
{
  const n = 700, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = Math.random() * Math.PI * 2, u = 0.08 + Math.random() * 0.9, r = 90;
    pos[i * 3] = Math.cos(t) * Math.sqrt(1 - u * u) * r;
    pos[i * 3 + 1] = u * r;
    pos[i * 3 + 2] = Math.sin(t) * Math.sqrt(1 - u * u) * r;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 0.5, map: dotTex, transparent: true, depthWrite: false, fog: false, color: 0xdfe8ff })));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff4d6, fog: false }));
  moon.position.set(-34, 30, -46); scene.add(moon);
  const mg = glow(0xbcd0ff, 26, 0.45); mg.position.copy(moon.position); scene.add(mg);
}

/* the tree */
const clickable = [];
const proxyMat = new THREE.MeshBasicMaterial();
const tree = new THREE.Group(); scene.add(tree);
const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.8, 10), new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.9 }));
trunk.position.y = 0.4; tree.add(trunk);
const pineMat = new THREE.MeshStandardMaterial({ color: 0x1f7a4d, roughness: 0.8, flatShading: true });
const tiers = [[1.7, 1.6, 0.6], [1.35, 1.4, 1.4], [1.0, 1.2, 2.1], [0.65, 1.0, 2.75]];
tiers.forEach(([r, h, base]) => {
  const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), pineMat);
  c.position.y = base + h / 2; tree.add(c);
});
function surf(y) {
  let best = 0;
  for (const [r, h, base] of tiers) if (y >= base && y <= base + h) best = Math.max(best, r * (1 - (y - base) / h));
  return best;
}
const bulbGeo = new THREE.SphereGeometry(0.055, 8, 6);
const palette = [0xffd166, 0xff4d6d, 0x5ce1e6, 0xff9f1c, 0x9bff6b, 0xffffff];
const bulbs = [];
for (let i = 0; i < 80; i++) {
  const t = i / 80, y = 0.72 + t * 2.95, a = t * Math.PI * 2 * 6.5, r = surf(y) + 0.04;
  const col = new THREE.Color(palette[i % palette.length]);
  const m = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(0.12) }));
  m.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
  tree.add(m);
  bulbs.push({ m, col, t, ph: Math.random() * 6.28, sp: 1.5 + Math.random() * 2.5 });
}
const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
const ornCols = [0xd7263d, 0xffcc4d, 0x3a86ff, 0xe8ecff];
const orns = [];
for (let i = 0; i < 14; i++) {
  const y = 0.9 + (i / 14) * 2.45 + Math.random() * 0.15, a = i * 2.4 + Math.random() * 0.4, r = surf(y) + 0.07;
  const c = ornCols[i % 4];
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshStandardMaterial({ color: c, metalness: 0.5, roughness: 0.25, emissive: c, emissiveIntensity: 0.12 }));
  m.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
  m.userData = { note: notes[i % notes.length], wob: 0 };
  tree.add(m); orns.push(m);
  const px = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), proxyMat);
  px.visible = false; px.position.copy(m.position); px.userData = { kind: 'orn', ref: m };
  tree.add(px); clickable.push(px);
}
const shape = new THREE.Shape();
for (let i = 0; i < 10; i++) {
  const r = i % 2 ? 0.16 : 0.38, a = (i / 10) * Math.PI * 2 + Math.PI / 2;
  if (i) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r); else shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
}
shape.closePath();
const starGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
starGeo.center();
const starMat = new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: 0xffb800, emissiveIntensity: 0.2, metalness: 0.4, roughness: 0.3 });
const star = new THREE.Mesh(starGeo, starMat);
star.position.y = 4.0; tree.add(star);
const starGlow = glow(0xffd27a, 2.4, 0); starGlow.position.y = 4.0; tree.add(starGlow);
{
  const px = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 6), proxyMat);
  px.visible = false; px.position.y = 4.0; px.userData = { kind: 'star' };
  tree.add(px); clickable.push(px);
}

/* gifts */
const giftCols = [[0xd7263d, 0xffd166], [0x1f6b4a, 0xfff4e0], [0x3a5bd9, 0xffcc4d], [0xffcc4d, 0xd7263d], [0x8e3bd1, 0xffe6f0]];
const gifts = giftCols.map(([box, rib], i) => {
  const g = new THREE.Group();
  const w = 0.55 + (i % 3) * 0.12, h = 0.45 + ((i + 1) % 3) * 0.12;
  const bodyMat = new THREE.MeshStandardMaterial({ color: box, roughness: 0.6 });
  const ribMat = new THREE.MeshStandardMaterial({ color: rib, roughness: 0.4, metalness: 0.3 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), bodyMat); body.position.y = h / 2; g.add(body);
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, h + 0.01, 0.08), ribMat); r1.position.y = h / 2; g.add(r1);
  const r2 = r1.clone(); r2.rotation.y = Math.PI / 2; g.add(r2);
  const lid = new THREE.Group(); lid.position.y = h; g.add(lid);
  const lm = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.12, w + 0.06), bodyMat); lm.position.y = 0.06; lid.add(lm);
  const l1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.07, 0.13, 0.09), ribMat); l1.position.y = 0.06; lid.add(l1);
  const l2 = l1.clone(); l2.rotation.y = Math.PI / 2; lid.add(l2);
  const bowGeo = new THREE.TorusGeometry(0.1, 0.03, 8, 16);
  [-1, 1].forEach(s => { const b = new THREE.Mesh(bowGeo, ribMat); b.position.set(s * 0.09, 0.2, 0); b.rotation.z = s * 0.5; lid.add(b); });
  const a = (i / 5) * Math.PI * 2 + 0.35, rr = 2.25 + (i % 2) * 0.35;
  g.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr);
  g.rotation.y = a * 1.7;
  scene.add(g);
  const px = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, h + 0.7, w + 0.45), proxyMat);
  px.visible = false; px.position.y = (h + 0.3) / 2; px.userData = { kind: 'gift', idx: i };
  g.add(px); clickable.push(px);
  const orb = glow(rib, 1.1, 0); orb.position.y = h; g.add(orb);
  return { g, lid, h, box, rib, opened: false, t: -1, orb };
});
$('dots').innerHTML = gifts.map(() => '<i></i>').join('');

/* falling snow */
const SN = reduce ? 300 : (smallScreen ? 800 : 1200);
const sp = new Float32Array(SN * 3), sv = new Float32Array(SN);
for (let i = 0; i < SN; i++) {
  sp[i * 3] = (Math.random() - 0.5) * 34; sp[i * 3 + 1] = Math.random() * 18; sp[i * 3 + 2] = (Math.random() - 0.5) * 34;
  sv[i] = 0.35 + Math.random() * 0.8;
}
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ size: 0.13, map: dotTex, transparent: true, depthWrite: false, opacity: 0.9 })));

/* ------------------------------------------------------------------ particles: sparkles, fireworks */
const bursts = [];
function makePoints(n, size) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const mat = new THREE.PointsMaterial({ size, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}
/* kind: 'peony' sphere, 'ring' flat ring, 'willow' slow drooping gold */
function burst(pos, cols, n, speed, grav, life, size, kind = 'peony', glitter = false) {
  const pts = makePoints(n, size);
  const p = pts.geometry.attributes.position.array, c = pts.geometry.attributes.color.array, base = new Float32Array(n * 3), v = [];
  const axis = new THREE.Vector3(rand(-0.4, 0.4), 1, rand(-0.4, 0.4)).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
  for (let i = 0; i < n; i++) {
    p[i * 3] = pos.x; p[i * 3 + 1] = pos.y; p[i * 3 + 2] = pos.z;
    let d;
    if (kind === 'ring') {
      const a = (i / n) * Math.PI * 2;
      d = new THREE.Vector3(Math.cos(a), rand(-0.05, 0.05), Math.sin(a)).applyQuaternion(q).multiplyScalar(speed * rand(0.92, 1.05));
    } else {
      d = new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(speed * (kind === 'willow' ? rand(0.5, 1) : rand(0.75, 1.05)));
    }
    v.push(d);
    const col = new THREE.Color(cols[i % cols.length]);
    base[i * 3] = col.r; base[i * 3 + 1] = col.g; base[i * 3 + 2] = col.b;
  }
  c.set(base);
  scene.add(pts);
  bursts.push({ pts, v, base, age: 0, life, grav, drag: kind === 'willow' ? 2.2 : 1.5, glitter, glitterDone: false, size });
}

const fwPalettes = [
  [0xffd166, 0xfff2c2], [0xff4d6d, 0xffc2d1], [0x5ce1e6, 0xe8ffff], [0x9bff6b, 0xffd166],
  [0xc77dff, 0xffe6f0], [0xff9f1c, 0xffffff], [0xffffff, 0x9ad0ff], [0x00c853, 0xffffff]
];
const rockets = [];
let burstCount = 0;
function launchRocket(target) {
  const start = new THREE.Vector3(target.x + rand(-1.2, 1.2), 0.2, target.z + rand(-1.2, 1.2));
  const trail = makePoints(18, 0.16);
  scene.add(trail);
  const head = glow(0xffe0a0, 0.6, 1);
  scene.add(head);
  const dur = rand(0.85, 1.15);
  rockets.push({ start, target: target.clone(), t: 0, dur, trail, head, hist: [] });
  whistle(dur);
}
function explode(pos) {
  burstCount++;
  const pal = fwPalettes[(Math.random() * fwPalettes.length) | 0];
  const r = Math.random();
  const kind = r < 0.2 ? 'ring' : r < 0.4 ? 'willow' : 'peony';
  const n = reduce ? 70 : (smallScreen ? 150 : 220);
  if (kind === 'willow') burst(pos, [0xffcf70, 0xffb347, 0xfff2c2], n, 4.2, 1.6, 2.6, 0.2, 'willow', true);
  else burst(pos, pal, n, kind === 'ring' ? 5.2 : 5.6, 1.1, 2.1, 0.22, kind, Math.random() < 0.5);
  // inner core
  burst(pos, [0xffffff, pal[0]], 40, 1.6, 0.6, 0.8, 0.18);
  const f = flashes[flashIdx++ % flashes.length];
  f.l.position.copy(pos); f.l.color.setHex(pal[0]); f.t = 0;
  boom(clamp(1.1 - pos.distanceTo(camera.position) / 60, 0.5, 1));
  if (scene_ === 'finale') onBurst();
}

/* sparks that spell words */
let word = null;
function sampleText(lines, count) {
  const W = 1024, lh = 170, H = lh * lines.length + 40;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((ln, i) => {
    let fs = 150;
    g.font = `700 ${fs}px "Mountains of Christmas", Georgia, serif`;
    while (g.measureText(ln).width > W * 0.94 && fs > 40) { fs -= 6; g.font = `700 ${fs}px "Mountains of Christmas", Georgia, serif`; }
    g.fillText(ln, W / 2, 20 + lh * i + lh / 2);
  });
  const data = g.getImageData(0, 0, W, H).data, pts = [];
  for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) if (data[(y * W + x) * 4 + 3] > 128) pts.push([x / W - 0.5, 0.5 - y / H]);
  const out = [];
  for (let i = 0; i < count; i++) out.push(pts.length ? pts[(Math.random() * pts.length) | 0] : [0, 0]);
  return { pts: out, aspect: W / H };
}
function wordTargets(lines, count) {
  const s = sampleText(lines, count);
  const dist = 14;
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  const right = new THREE.Vector3().crossVectors(dir, camera.up).normalize();
  const up = new THREE.Vector3().crossVectors(right, dir).normalize();
  const viewH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const viewW = viewH * camera.aspect;
  let w = viewW * 0.9, h = w / s.aspect;
  if (h > viewH * 0.5) { h = viewH * 0.5; w = h * s.aspect; }
  const center = camera.position.clone().addScaledVector(dir, dist).addScaledVector(up, viewH * 0.12);
  return s.pts.map(([x, y]) => center.clone().addScaledVector(right, x * w).addScaledVector(up, y * h));
}
function spellWords() {
  const N = reduce ? 700 : (smallScreen ? 1100 : 1700);
  const narrow = camera.aspect < 1;
  const a = wordTargets(narrow ? ['Merry', 'Christmas'] : ['Merry Christmas'], N);
  const b = wordTargets(narrow ? ['Happy New Year', '2027'] : ['Happy New Year 2027'], N);
  const center = a.reduce((m, p) => m.add(p), new THREE.Vector3()).multiplyScalar(1 / N);
  const pts = makePoints(N, smallScreen ? 0.13 : 0.11);
  const p = pts.geometry.attributes.position.array, c = pts.geometry.attributes.color.array;
  const start = [], base = new Float32Array(N * 3), tw = new Float32Array(N);
  const cols = [0xffd166, 0xfff2c2, 0xffffff, 0xffb347];
  for (let i = 0; i < N; i++) {
    const s = center.clone().add(new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(0.4));
    start.push(s); p[i * 3] = s.x; p[i * 3 + 1] = s.y; p[i * 3 + 2] = s.z;
    const col = new THREE.Color(cols[i % cols.length]);
    base[i * 3] = col.r; base[i * 3 + 1] = col.g; base[i * 3 + 2] = col.b;
    tw[i] = Math.random() * 6.28;
  }
  c.set(base);
  scene.add(pts);
  word = { pts, start, a, b, base, tw, t: 0, v: null };
  boom(1.2);
  const f = flashes[flashIdx++ % flashes.length]; f.l.position.copy(center); f.l.color.setHex(0xffd166); f.t = 0;
  $('sr').textContent = 'Merry Christmas. Happy New Year 2027.';
}
function updateWords(dt) {
  if (!word) return;
  const w = word; w.t += dt;
  const p = w.pts.geometry.attributes.position.array, c = w.pts.geometry.attributes.color.array, N = w.a.length;
  // timeline: 0-1.6 fly to words A, hold to 5.5, 5.5-7 morph to B, hold to 11.5, then fall
  const t = w.t;
  if (t < 11.5) {
    let from, to, k;
    if (t < 1.6) { from = w.start; to = w.a; k = ease(t / 1.6); }
    else if (t < 5.5) { from = w.a; to = w.a; k = 1; }
    else if (t < 7) { from = w.a; to = w.b; k = ease((t - 5.5) / 1.5); }
    else { from = w.b; to = w.b; k = 1; }
    for (let i = 0; i < N; i++) {
      const f = from[i], g = to[i];
      const wob = 0.015 * Math.sin(t * 3 + w.tw[i]);
      p[i * 3] = f.x + (g.x - f.x) * k + wob; p[i * 3 + 1] = f.y + (g.y - f.y) * k + wob; p[i * 3 + 2] = f.z + (g.z - f.z) * k;
      const s = 0.55 + 0.45 * Math.sin(t * 6 + w.tw[i]);
      c[i * 3] = w.base[i * 3] * s; c[i * 3 + 1] = w.base[i * 3 + 1] * s; c[i * 3 + 2] = w.base[i * 3 + 2] * s;
    }
  } else {
    if (!w.v) { w.v = []; for (let i = 0; i < N; i++) w.v.push(new THREE.Vector3(rand(-0.6, 0.6), rand(-0.2, 0.6), rand(-0.6, 0.6))); onWordsDone(); }
    const fade = Math.max(0, 1 - (t - 11.5) / 2.5);
    for (let i = 0; i < N; i++) {
      const v = w.v[i]; v.y -= 1.2 * dt;
      p[i * 3] += v.x * dt; p[i * 3 + 1] += v.y * dt; p[i * 3 + 2] += v.z * dt;
      const s = fade * (0.5 + 0.5 * Math.sin(t * 12 + w.tw[i]));
      c[i * 3] = w.base[i * 3] * s; c[i * 3 + 1] = w.base[i * 3 + 1] * s; c[i * 3 + 2] = w.base[i * 3 + 2] * s;
    }
    if (fade <= 0) { scene.remove(w.pts); w.pts.geometry.dispose(); w.pts.material.dispose(); word = null; }
  }
  w.pts.geometry.attributes.position.needsUpdate = true;
  w.pts.geometry.attributes.color.needsUpdate = true;
}

/* ------------------------------------------------------------------ camera */
const target = new THREE.Vector3(0, 1.9, 0);
const tTarget = target.clone();
let theta = 0.5, phi = 1.0, rad = 24, tTheta = 0.5, tPhi = 1.0, tRad = 24, baseRad = 9;
let autoSpin = 0, zoomed = false, lastInteract = 0;
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  baseRad = camera.aspect < 0.75 ? 12.5 : 9;
}
addEventListener('resize', resize);
resize();

const ptrs = new Map();
let moved = 0, pinch0 = 0, rad0 = 0;
canvas.addEventListener('pointerdown', e => {
  try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1) {
    moved = 0;
    if (scene_ === 'finale' && !treeLit && pick(e.clientX, e.clientY)?.kind === 'star') startHold();
  } else if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    pinch0 = Math.hypot(a.x - b.x, a.y - b.y) || 1; rad0 = tRad; moved = 99;
  }
  lastInteract = performance.now();
  canvas.style.cursor = 'grabbing';
});
canvas.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) {
    if (e.pointerType === 'mouse' && started) canvas.style.cursor = (fireworksOn || pick(e.clientX, e.clientY)) ? 'pointer' : 'grab';
    return;
  }
  const prev = ptrs.get(e.pointerId);
  const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!started || camLocked) return;
  if (ptrs.size === 1) {
    tTheta -= dx * 0.006;
    tPhi = clamp(tPhi - dy * 0.005, 0.55, 1.5);
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 12) endHold(false);
  } else if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    tRad = clamp(rad0 * pinch0 / (Math.hypot(a.x - b.x, a.y - b.y) || 1), 5, 18); zoomed = true;
  }
  lastInteract = performance.now();
});
function endPtr(e) {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (holding) endHold(false);
  if (e.type === 'pointerup' && ptrs.size === 0 && moved < 10) tap(e.clientX, e.clientY);
  canvas.style.cursor = 'grab';
}
canvas.addEventListener('pointerup', endPtr);
canvas.addEventListener('pointercancel', endPtr);
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  if (!started || camLocked) return;
  tRad = clamp(tRad + e.deltaY * 0.01, 5, 18); zoomed = true; lastInteract = performance.now();
}, { passive: false });

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function setRay(x, y) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
}
function pick(x, y) {
  setRay(x, y);
  const hit = ray.intersectObjects(clickable, false)[0];
  if (!hit) return null;
  const u = hit.object.userData;
  if (u.kind === 'gift' && (gifts[u.idx].opened || scene_ !== 'gifts')) return null;
  if (u.kind === 'star' && scene_ !== 'finale') return null;
  return u;
}
function skyPoint(x, y) {
  setRay(x, y);
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir); dir.y = 0; dir.normalize();
  const planePoint = target.clone().addScaledVector(dir, 6);
  const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(dir.clone().negate(), planePoint);
  const out = new THREE.Vector3();
  if (!ray.ray.intersectPlane(plane, out)) return null;
  out.y = clamp(out.y, 6, 14);
  return out;
}
function tap(x, y) {
  if (!started) return;
  if (fireworksOn && !word) {
    const u = pick(x, y);
    if (u && u.kind === 'orn') { ringOrn(u.ref); return; }
    const p = skyPoint(x, y);
    if (p) launchRocket(p);
    return;
  }
  const u = pick(x, y);
  if (!u) return;
  if (u.kind === 'gift') openGift(u.idx);
  else if (u.kind === 'orn') ringOrn(u.ref);
}

/* ------------------------------------------------------------------ gifts and ornaments */
const tmp = new THREE.Vector3();
let wishTimer = 0;
function ringOrn(m) {
  m.userData.wob = 1;
  bell(m.userData.note, 0, 0.16, 1.8);
  m.getWorldPosition(tmp);
  burst(tmp, [m.material.color.getHex(), 0xffffff], 24, 1.2, 0.6, 0.9, 0.09);
}
function showWish(text) {
  $('wishText').textContent = text;
  $('wish').classList.add('show');
  clearTimeout(wishTimer);
  wishTimer = setTimeout(() => $('wish').classList.remove('show'), 4000);
}
function markDots() {
  [...$('dots').children].forEach((d, i) => d.classList.toggle('done', gifts[i].opened));
  const left = gifts.filter(g => !g.opened).length;
  $('nextGift').hidden = left === 0;
  $('toLetter').hidden = left !== 0;
  $('hint').textContent = left === 0 ? 'All your gifts are open. Your letter is waiting.'
    : left === 5 ? 'Drag to look around. Tap a gift to open it.'
    : `${left} ${left === 1 ? 'gift' : 'gifts'} left to open.`;
}
function openGift(i) {
  const gf = gifts[i];
  if (gf.opened) return;
  gf.opened = true; gf.t = 0;
  lightsTarget = Math.max(lightsTarget, 0.35);
  markDots();
  gf.g.getWorldPosition(tmp); tmp.y += gf.h + 0.1;
  burst(tmp, [gf.box, gf.rib, 0xffd166, 0xffffff], reduce ? 60 : 130, 2.4, 1.6, 1.5, 0.12);
  const b = notes[i % 4];
  [b, b * 1.25, b * 1.5, b * 2].forEach((f, k) => bell(f, k * 0.11, 0.12, 1.8));
  showWish(D.wishes[i]);
}
$('nextGift').addEventListener('click', () => {
  const i = gifts.findIndex(g => !g.opened);
  if (i < 0) return;
  const a = Math.atan2(gifts[i].g.position.x, gifts[i].g.position.z);
  tTheta = a + Math.round((theta - a) / (Math.PI * 2)) * Math.PI * 2;
  lastInteract = performance.now();
  setTimeout(() => openGift(i), 450);
});

/* ------------------------------------------------------------------ light the tree, fireworks */
let lightsOn = 0, lightsTarget = 0, treeLit = false, spread = 0, spreading = false;
let holding = false, holdT = 0, fireworksOn = false, camLocked = false, wordsShown = false, autoLaunch = 0;
function startHold() { if (treeLit) return; holding = true; holdT = 0; }
function endHold(done) {
  holding = false;
  if (!done) { holdT = 0; $('holdFill').style.height = '0%'; }
}
const holdBtn = $('holdBtn');
holdBtn.addEventListener('pointerdown', e => { e.preventDefault(); initAudio(); startHold(); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => holdBtn.addEventListener(ev, () => { if (holding) endHold(false); }));
holdBtn.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !treeLit) { e.preventDefault(); lightTree(); } });
holdBtn.addEventListener('contextmenu', e => e.preventDefault());

function lightTree() {
  if (treeLit) return;
  treeLit = true; holding = false; spreading = true; spread = 0;
  holdBtn.hidden = true;
  $('fHint').textContent = 'The tree is lit. Get ready…';
  star.getWorldPosition(tmp);
  burst(tmp, [0xffd166, 0xfff4d6, 0xffb800], reduce ? 60 : 140, 2.6, 0.5, 1.6, 0.14);
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, k) => bell(f, k * 0.12, 0.12, 2.2));
  playMusic(mBright, 0.55);
  setTimeout(startFireworks, reduce ? 1200 : 2800);
}
function startFireworks() {
  fireworksOn = true;
  tTarget.set(0, 4.2, 0); tPhi = 1.42; tRad = baseRad + 4; zoomed = false;
  $('fHint').textContent = 'Tap the sky to launch fireworks.';
  $('stepName').textContent = 'Fireworks';
  autoLaunch = 2;
}
function onBurst() {
  if (!wordsShown && burstCount >= 5) {
    wordsShown = true;
    $('fHint').textContent = '';
    camLocked = true;
    setTimeout(() => { launchFinalRocket(); }, 900);
  }
}
function launchFinalRocket() {
  // one big rocket that becomes the words
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  const p = camera.position.clone().addScaledVector(dir, 14);
  const r = { start: new THREE.Vector3(p.x, 0.2, p.z), target: p, t: 0, dur: 1.2, trail: makePoints(18, 0.2), head: glow(0xfff2c2, 0.9, 1), hist: [], final: true };
  scene.add(r.trail); scene.add(r.head);
  rockets.push(r);
  whistle(1.2);
}
function onWordsDone() {
  camLocked = false;
  $('stepName').textContent = 'Merry Christmas!';
  $('fHint').textContent = 'Keep tapping the sky for more fireworks.';
  $('toPass').hidden = false;
  $('again').hidden = false;
}
$('again').addEventListener('click', () => { autoLaunch = 4; });

/* ------------------------------------------------------------------ scenes */
let scene_ = 'welcome', started = false;
const screens = ['welcome', 'letter', 'history', 'pass'];
const bars = { gifts: 'giftsBar', finale: 'finaleBar' };
const stepNames = { gifts: 'Your gifts', letter: '', history: '', finale: 'Light the tree', pass: '' };
function go(s) {
  scene_ = s;
  screens.forEach(id => $(id).classList.toggle('show', id === s));
  Object.entries(bars).forEach(([k, id]) => $(id).classList.toggle('show', k === s));
  $('hud').classList.toggle('on', s !== 'welcome');
  $('stepName').textContent = stepNames[s] || '';
  if (s === 'gifts') { tTarget.set(0, 1.9, 0); tPhi = 1.2; tRad = baseRad; }
  if (s === 'letter' || s === 'history') { tTarget.set(0, 2.2, 0); tPhi = 1.15; tRad = baseRad + 3; }
  if (s === 'finale') { tTarget.set(0, 2.4, 0); tPhi = 1.25; tRad = baseRad + 1; }
  if (s === 'pass') { tTarget.set(0, 3, 0); tPhi = 1.3; tRad = baseRad + 3; }
  if (s === 'history') setTimeout(hUpdate, 80);
  const focus = { letter: 'toHistory', history: 'track', pass: 'fTo' }[s];
  if (focus) setTimeout(() => { try { $(focus).focus({ preventScroll: true }); } catch (e) {} }, 400);
}
function begin(withSound) {
  if (started) return;
  started = true;
  muted = !withSound;
  $('snd').textContent = muted ? 'Sound off' : 'Sound on';
  $('snd').setAttribute('aria-pressed', String(!muted));
  initAudio();
  if (master) master.gain.value = muted ? 0 : 1;
  playMusic(mCalm, 0.8);
  lastInteract = performance.now() - 3000;
  go('gifts');
  markDots();
  setTimeout(() => { lightsTarget = 0.35; [659.25, 783.99, 1046.5].forEach((f, k) => bell(f, k * 0.15, 0.08, 2)); }, reduce ? 100 : 1500);
}
$('enterMusic').addEventListener('click', () => begin(true));
$('enterQuiet').addEventListener('click', () => begin(false));
$('toLetter').addEventListener('click', () => go('letter'));
$('toHistory').addEventListener('click', () => go('history'));
$('toFinale').addEventListener('click', () => go('finale'));
$('toPass').addEventListener('click', () => { go('pass'); });
$('restart').addEventListener('click', () => {
  location.href = location.pathname + location.search;
});

/* history carousel */
let hIndex = 0;
function hUpdate() {
  const cards = [...track.children];
  const mid = track.scrollLeft + track.clientWidth / 2;
  let best = 0, bd = Infinity;
  cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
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

/* ------------------------------------------------------------------ pass it on */
$('fWishes').innerHTML = D.wishes.map((_, i) => `<label>Wish ${i + 1}<input id="fw${i}" maxlength="120"></label>`).join('');
D.wishes.forEach((w, i) => { $('fw' + i).value = w; });
$('fMsg').value = D.message;
let lastLink = '';
$('passForm').addEventListener('submit', e => {
  e.preventDefault();
  const to = clean($('fTo').value, 40), from = clean($('fFrom').value, 40) || 'A friend';
  const m = clean($('fMsg').value, 600) || X.defaults.message;
  const w = D.wishes.map((d, i) => clean($('fw' + i).value, 120) || X.defaults.wishes[i]);
  const data = toB64url(JSON.stringify({ t: to, f: from, m, w }));
  lastLink = `${location.origin}${location.pathname}?d=${data}`;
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

/* ------------------------------------------------------------------ main loop */
const clock = new THREE.Clock();
let time = 0;
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05);
  time += dt;

  // camera
  const idle = performance.now() - lastInteract > 4500;
  if (started && !reduce && !camLocked && idle && !fireworksOn) tTheta += dt * (scene_ === 'gifts' ? 0.12 : 0.07);
  if (!started && !reduce) tTheta += dt * 0.05;
  const k = 1 - Math.exp(-dt * (rad > 16 ? 1.4 : 4));
  theta += (tTheta - theta) * k; phi += (tPhi - phi) * k; rad += (tRad - rad) * k;
  target.lerp(tTarget, k);
  camera.position.set(target.x + rad * Math.sin(phi) * Math.sin(theta), target.y + rad * Math.cos(phi), target.z + rad * Math.sin(phi) * Math.cos(theta));
  camera.lookAt(target);

  // hold to light
  if (holding && !treeLit) {
    holdT += dt;
    const f = clamp(holdT / 1.3, 0, 1);
    $('holdFill').style.height = (f * 100).toFixed(0) + '%';
    starMat.emissiveIntensity = 0.2 + f * 0.8;
    if (f >= 1) { endHold(true); lightTree(); }
  }
  if (spreading) { spread = Math.min(1, spread + dt / 2.4); lightsTarget = 1; if (spread >= 1) spreading = false; }

  // tree lights
  lightsOn += (lightsTarget - lightsOn) * Math.min(1, dt * 1.4);
  for (const b of bulbs) {
    const on = treeLit ? (b.t <= spread ? 1 : 0.15) : 1;
    const bright = lightsOn * on * (reduce ? 0.85 : 0.55 + 0.45 * Math.sin(time * b.sp + b.ph));
    b.m.material.color.copy(b.col).multiplyScalar(0.12 + bright * 0.88);
  }
  warm.intensity = lightsOn * 1.8;
  star.rotation.y += dt * (reduce ? 0.2 : 0.8);
  if (!holding) starMat.emissiveIntensity = 0.2 + (treeLit ? 1 : lightsOn * 0.5);
  starGlow.material.opacity = (treeLit ? 0.9 : lightsOn * 0.4) * (0.8 + 0.2 * Math.sin(time * 2));
  if (scene_ === 'finale' && !treeLit) starGlow.material.opacity = 0.35 + 0.3 * Math.sin(time * 3); // invite the tap

  for (const m of orns) {
    const u = m.userData;
    if (u.wob > 0) { u.wob = Math.max(0, u.wob - dt * 0.9); m.rotation.z = Math.sin(time * 18) * 0.5 * u.wob; m.scale.setScalar(1 + 0.25 * u.wob); }
  }

  // gifts
  gifts.forEach((gf, i) => {
    if (!gf.opened && !reduce && scene_ === 'gifts') gf.g.position.y = Math.max(0, Math.sin(time * 2.6 + i * 1.4)) * 0.05;
    if (gf.t >= 0 && gf.t < 1.6) {
      gf.t += dt;
      const t = Math.min(1, gf.t / 1.2), e = ease(t);
      gf.lid.position.y = gf.h + e * 1.7;
      gf.lid.rotation.x = e * 1.3; gf.lid.rotation.z = e * 0.7;
      gf.lid.scale.setScalar(Math.max(0.001, 1 - Math.max(0, (t - 0.55) / 0.45)));
      gf.orb.position.y = gf.h + e * 1.4;
      gf.orb.material.opacity = Math.sin(Math.min(1, gf.t / 1.6) * Math.PI) * 0.95;
      if (gf.t >= 1.6) { gf.lid.visible = false; gf.orb.material.opacity = 0; }
    }
  });

  // snow
  const arr = snowGeo.attributes.position.array, sf = reduce ? 0.4 : 1;
  for (let i = 0; i < SN; i++) {
    arr[i * 3 + 1] -= sv[i] * dt * sf;
    arr[i * 3] += Math.sin(time * 0.6 + i) * dt * 0.15 * sf;
    if (arr[i * 3 + 1] < 0) { arr[i * 3 + 1] = 18; arr[i * 3] = (Math.random() - 0.5) * 34; arr[i * 3 + 2] = (Math.random() - 0.5) * 34; }
  }
  snowGeo.attributes.position.needsUpdate = true;

  // auto rockets at the start of the show
  if (fireworksOn && autoLaunch > 0 && !word && Math.random() < dt * 1.6) {
    autoLaunch--;
    const dir = new THREE.Vector3(); camera.getWorldDirection(dir); dir.y = 0; dir.normalize();
    const side = new THREE.Vector3(-dir.z, 0, dir.x);
    launchRocket(target.clone().addScaledVector(dir, 6).addScaledVector(side, rand(-5, 5)).setY(rand(8, 12)));
  }

  // rockets
  for (let j = rockets.length - 1; j >= 0; j--) {
    const r = rockets[j];
    r.t += dt;
    const f = Math.min(1, r.t / r.dur), e = 1 - Math.pow(1 - f, 2);
    const pos = new THREE.Vector3().lerpVectors(r.start, r.target, e);
    pos.x += Math.sin(r.t * 30) * 0.03;
    r.head.position.copy(pos);
    r.hist.unshift(pos.clone()); if (r.hist.length > 18) r.hist.pop();
    const tp = r.trail.geometry.attributes.position.array, tc = r.trail.geometry.attributes.color.array;
    for (let i = 0; i < 18; i++) {
      const h = r.hist[Math.min(i, r.hist.length - 1)];
      tp[i * 3] = h.x + rand(-0.03, 0.03); tp[i * 3 + 1] = h.y; tp[i * 3 + 2] = h.z;
      const s = (1 - i / 18) * 0.9;
      tc[i * 3] = s; tc[i * 3 + 1] = s * 0.75; tc[i * 3 + 2] = s * 0.4;
    }
    r.trail.geometry.attributes.position.needsUpdate = true; r.trail.geometry.attributes.color.needsUpdate = true;
    if (f >= 1) {
      scene.remove(r.trail); scene.remove(r.head);
      r.trail.geometry.dispose(); r.trail.material.dispose(); r.head.material.dispose();
      rockets.splice(j, 1);
      if (r.final) spellWords(); else explode(pos);
    }
  }

  // bursts
  for (let j = bursts.length - 1; j >= 0; j--) {
    const b = bursts[j];
    b.age += dt;
    const a = b.pts.geometry.attributes.position.array, c = b.pts.geometry.attributes.color.array;
    const drag = Math.max(0, 1 - b.drag * dt), life = b.age / b.life;
    const fade = Math.max(0, 1 - life * life);
    for (let i = 0; i < b.v.length; i++) {
      const v = b.v[i];
      v.y -= b.grav * dt; v.multiplyScalar(drag);
      a[i * 3] += v.x * dt; a[i * 3 + 1] += v.y * dt; a[i * 3 + 2] += v.z * dt;
      let s = fade;
      if (b.glitter && life > 0.45) s *= Math.random() < 0.5 ? 1.4 : 0.1;
      c[i * 3] = b.base[i * 3] * s; c[i * 3 + 1] = b.base[i * 3 + 1] * s; c[i * 3 + 2] = b.base[i * 3 + 2] * s;
    }
    b.pts.material.size = b.size * (1 - life * 0.5);
    b.pts.geometry.attributes.position.needsUpdate = true; b.pts.geometry.attributes.color.needsUpdate = true;
    if (b.age >= b.life) { scene.remove(b.pts); b.pts.geometry.dispose(); b.pts.material.dispose(); bursts.splice(j, 1); }
  }
  updateWords(dt);

  // flashes
  for (const f of flashes) { f.t += dt; f.l.intensity = f.t < 0.6 ? 4 * (1 - f.t / 0.6) : 0; }

  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// fonts are used by the spelled words, so wait for them before saying ready
const ready = () => {
  $('enterMusic').disabled = false; $('enterQuiet').disabled = false;
  $('enterMusic').textContent = 'Enter with music';
};
if (document.fonts && document.fonts.load) {
  Promise.race([document.fonts.load('700 40px "Mountains of Christmas"'), new Promise(r => setTimeout(r, 2500))]).then(ready, ready);
} else ready();
})();
