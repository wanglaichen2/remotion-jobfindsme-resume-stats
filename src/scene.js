// scene.js — 三幕纸艺应用窗口：找简历、公司与简历双重筛选、数据概览。
import * as THREE from "three";
import { makeClock, createPost, srnd } from "./handmade.js";
import { toTexture, FONT, setMaxAniso } from "./paper.js";
import * as A from "./art.js";
import { BAND, UI, T, SHOTS, SCENES, CURSOR, CAPS, S, CANDIDATES, COMPANIES, KPIS } from "./timeline.js";

const W = BAND.W, H = BAND.H, HP = Math.PI / 2, DEG = Math.PI / 180;
const WORLD_H = UI.WORLD_W * UI.H / UI.W;

const cnv = document.getElementById("stage");
const renderer = new THREE.WebGLRenderer({ canvas: cnv, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
setMaxAniso(Math.min(8, renderer.capabilities.getMaxAnisotropy()));

function readVars() {
  let v = {};
  try { v = (window.__hyperframes && window.__hyperframes.getVariables && window.__hyperframes.getVariables()) || {}; } catch (e) { v = {}; }
  const num = (x, d) => (x === undefined || x === null || x === "" || Number.isNaN(Number(x)) ? d : Number(x));
  return { fps: num(v.fps, 12), jitter: num(v.jitter, 1), boil: num(v.boil, 1), matter: num(v.matter, 1), flicker: num(v.flicker, 1) };
}
const VARS = readVars();
const frameAt = makeClock(VARS.fps);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x150e08);
const camera = new THREE.PerspectiveCamera(34, W / H, 0.2, 90);
const post = createPost(renderer, W, H);

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, u) => a + (b - a) * u;
const E = {
  out: (u) => 1 - Math.pow(1 - u, 3),
  inOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  sine: (u) => -(Math.cos(Math.PI * u) - 1) / 2,
  back: (u) => 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2),
};

function shotAt(t) {
  if (t <= SHOTS[0].t) return SHOTS[0];
  for (let i = 1; i < SHOTS.length; i++) {
    if (t < SHOTS[i].t) {
      const a = SHOTS[i - 1], b = SHOTS[i];
      const u = E.sine((t - a.t) / (b.t - a.t));
      return { y: lerp(a.y, b.y, u), dist: lerp(a.dist, b.dist, u), elev: lerp(a.elev, b.elev, u), azim: lerp(a.azim, b.azim, u) };
    }
  }
  return SHOTS[SHOTS.length - 1];
}

function paperMat(map, o = {}) {
  return new THREE.MeshStandardMaterial({
    map, color: 0xffffff, roughness: 0.94, metalness: 0,
    side: THREE.DoubleSide, transparent: true, alphaTest: o.alphaTest ?? 0.035,
    depthWrite: o.depthWrite !== false,
  });
}

function cut(parent, source, wu, x, y, z, o = {}) {
  const hu = wu * source.height / source.width;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(wu, hu), paperMat(toTexture(source), o));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  m.visible = false;
  m.userData.w = wu;
  m.userData.h = hu;
  parent.add(m);
  return m;
}

function uiPoint(px, py, lift = 0) {
  return {
    x: (px / UI.W - 0.5) * UI.WORLD_W,
    y: UI.Y + (0.5 - py / UI.H) * WORLD_H,
    z: UI.Z + lift,
  };
}

function uiCut(parent, source, px, py, widthPx, lift = 0.03, o = {}) {
  const p = uiPoint(px, py, lift);
  const m = cut(parent, source, widthPx / UI.W * UI.WORLD_W, p.x, p.y, p.z, o);
  m.userData.home = new THREE.Vector3(p.x, p.y, p.z);
  return m;
}

const O = {};

async function build() {
  await Promise.all([
    document.fonts.load(FONT.serif(900, 64)), document.fonts.load(FONT.serif(500, 64)),
    document.fonts.load(FONT.hand(64)), document.fonts.load(FONT.type(64)),
  ]).catch(() => null);

  const key = new THREE.SpotLight(0xffdfb4, 44, 34, 0.86, 0.94, 1.18);
  key.position.set(-4, 7.4, 6.2);
  key.target.position.set(0, 0.4, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 3;
  key.shadow.camera.far = 34;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 3;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xc8d6ec, 1.15);
  rim.position.set(5, 3.5, -6);
  const fill = new THREE.DirectionalLight(0xffcfa0, 0.42);
  fill.position.set(4, 1.5, 7);
  const amb = new THREE.HemisphereLight(0xffe9cf, 0x241811, 0.52);
  scene.add(rim, fill, amb);
  O.key = key;
  O.keyBase = key.intensity;

  const wood = toTexture(A.drawWood(1024, 1024), { repeat: [7, 7] });
  const table = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.82, metalness: 0 }));
  table.rotation.x = -HP;
  table.position.set(0, -0.65, 2);
  table.receiveShadow = true;
  scene.add(table);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(46, 26), new THREE.MeshStandardMaterial({ map: toTexture(A.drawWall(1024)), roughness: 0.98, metalness: 0 }));
  wall.position.set(0, 7, -7.2);
  wall.receiveShadow = true;
  scene.add(wall);

  O.g1 = new THREE.Group();
  O.g2 = new THREE.Group();
  O.g3 = new THREE.Group();
  scene.add(O.g1, O.g2, O.g3);

  O.shell1 = uiCut(O.g1, A.drawResumeSearchShell(), 700, 400, 1400, 0);
  O.query = uiCut(O.g1, A.drawQueryTag(), 680, 176, 650, 0.04);
  O.find = uiCut(O.g1, A.drawUiButton(S.find), 1210, 176, 180, 0.06);
  O.cards1 = CANDIDATES.map((candidate, i) => uiCut(O.g1, A.drawCandidateCard(candidate, i), [450, 820, 1190][i], 495, 300, 0.05 + i * 0.012));
  O.count1 = uiCut(O.g1, A.drawCountTag(S.count1), 1190, 278, 260, 0.11);

  O.shell2 = uiCut(O.g2, A.drawFilterShell(), 700, 400, 1400, 0);
  O.companies = COMPANIES.map((company, i) => {
    const m = uiCut(O.g2, A.drawCompanyRow(company, i, false), 490, [360, 510, 660][i], 340, 0.04 + i * 0.01);
    m.userData.normalMap = m.material.map;
    m.userData.selectedMap = toTexture(A.drawCompanyRow(company, i, true));
    return m;
  });
  O.resumes = CANDIDATES.map((candidate, i) => uiCut(O.g2, A.drawFilterResumeRow(candidate, i), 1030, [360, 510, 660][i], 540, 0.05 + i * 0.01));
  O.filterChip = uiCut(O.g2, A.drawFilterChip(), 1030, 255, 180, 0.11);
  O.badges = [0, 1].map((i) => uiCut(O.g2, A.drawBadge(S.pass), 1235, [390, 540][i], 110, 0.13));
  O.filtered = uiCut(O.g2, A.drawCountTag(S.filtered, 280, 64, true), 1120, 185, 280, 0.15);

  O.shell3 = uiCut(O.g3, A.drawDashboardShell(), 700, 400, 1400, 0);
  O.kpis = KPIS.map((kpi, i) => uiCut(O.g3, A.drawKpi(kpi, i), [420, 680, 940, 1200][i], 270, 230, 0.04 + i * 0.01));
  O.charts = [
    uiCut(O.g3, A.drawIndustryChart(), 560, 555, 520, 0.05),
    uiCut(O.g3, A.drawChannelChart(), 1090, 465, 480, 0.06),
    uiCut(O.g3, A.drawCityChart(), 1090, 640, 480, 0.07),
  ];
  O.refresh = uiCut(O.g3, A.drawUiButton(S.refresh, 100, 64), 1300, 149, 100, 0.10);
  O.done = uiCut(O.g3, A.drawCountTag(S.done, 300, 64, true), 730, 72, 300, 0.15);

  O.cursor = cut(scene, A.drawCursor(), 0.30, 0, 0, 1, { alphaTest: 0.02, depthWrite: false });
  O.ripple = cut(scene, A.drawRipple(), 0.42, 0, 0, 0.9, { alphaTest: 0.02, depthWrite: false });
  O.ripple2 = cut(scene, A.drawRipple(), 0.34, 0, 0, 0.88, { alphaTest: 0.02, depthWrite: false });
  O.cursor.castShadow = O.ripple.castShadow = O.ripple2.castShadow = false;
  O.cursor.renderOrder = O.ripple.renderOrder = O.ripple2.renderOrder = 20;
  O.cur = {};
  O.clicks = {};
  for (const sc of ["s1", "s2", "s3"]) {
    O.cur[sc] = CURSOR.filter((c) => c.sc === sc);
    O.clicks[sc] = O.cur[sc].filter((c) => c.click);
  }
  buildCaptions();
}

function pop(m, t, t0, fr, seed, duration = 0.28) {
  if (t < t0) {
    m.visible = false;
    return 0;
  }
  m.visible = true;
  const u = clamp((t - t0) / duration, 0, 1);
  const s = clamp(E.back(u), 0.001, 1.08);
  const home = m.userData.home;
  m.scale.set(s, s, 1);
  m.position.set(
    home.x + srnd(seed, fr) * 0.0018 * VARS.jitter,
    home.y - (1 - E.out(u)) * 0.12,
    home.z - (1 - E.out(u)) * 0.06,
  );
  m.rotation.z = (1 - u) * 0.045 + srnd(seed + 1, fr) * 0.0035 * VARS.jitter;
  return s;
}

const capEls = [];
function buildCaptions() {
  const host = document.getElementById("caps");
  if (!host) return;
  CAPS.forEach((c) => {
    const cv = A.captionStrip(c.s);
    cv.className = "cap";
    host.appendChild(cv);
    capEls.push(cv);
  });
}

function poseCaptions(t) {
  let active = -1;
  for (let i = 0; i < CAPS.length; i++) if (t >= CAPS[i].t0 && t < CAPS[i].t1) active = i;
  for (let i = 0; i < capEls.length; i++) {
    const el = capEls[i];
    if (i !== active) { el.style.opacity = "0"; continue; }
    const u = clamp((t - CAPS[i].t0) / 0.16, 0, 1);
    const s = 0.9 + 0.1 * E.out(u);
    el.style.opacity = "1";
    el.style.transform = `translate(-50%, 0) scale(${s.toFixed(4)}) rotate(${(-1.2 * (1 - u)).toFixed(3)}deg)`;
  }
}

function cursorAt(list, t) {
  if (!list || !list.length) return null;
  const first = list[0], last = list[list.length - 1];
  if (t < first.t - 0.45 || t > last.t + 0.45) return null;
  const alpha = Math.min(clamp((t - first.t + 0.45) / 0.18, 0, 1), clamp(last.t + 0.45 - t, 0, 1) / 0.18);
  let p = { px: first.px, py: first.py };
  if (t < first.t) {
    const u = E.out(clamp((t - first.t + 0.45) / 0.45, 0, 1));
    p = { px: p.px + (1 - u) * 150, py: p.py - (1 - u) * 90 };
  }
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1], b = list[i], dur = b.dur ?? 0.3;
    if (t < b.t - dur) break;
    const e = E.inOut(clamp((t - b.t + dur) / dur, 0, 1));
    p = { px: lerp(a.px, b.px, e), py: lerp(a.py, b.py, e) };
  }
  let press = 1;
  for (const c of list) if (c.click && Math.abs(t - c.t) < 0.07) press = 0.82;
  return { ...p, alpha: clamp(alpha, 0, 1), press };
}

function posePointer(t, sc, fr) {
  const p = cursorAt(O.cur[sc], t);
  if (p && p.alpha > 0.02) {
    const q = uiPoint(p.px, p.py, 0.72);
    O.cursor.visible = true;
    O.cursor.scale.set(p.press, p.press, 1);
    O.cursor.position.set(q.x + 0.11 + srnd(71, fr) * 0.0016, q.y - 0.16 + srnd(72, fr) * 0.0014, q.z);
    O.cursor.rotation.z = -0.05 + srnd(73, fr) * 0.012;
    O.cursor.material.opacity = p.alpha;
  } else O.cursor.visible = false;

  let hit = null;
  for (const c of O.clicks[sc]) if (t >= c.t && t <= c.t + 0.42) hit = c;
  if (hit) {
    const q = uiPoint(hit.px, hit.py, 0.68);
    const u = (t - hit.t) / 0.34;
    const s = 0.5 + E.out(clamp(u, 0, 1));
    O.ripple.visible = u < 1;
    O.ripple.scale.set(s, s, 1);
    O.ripple.position.set(q.x, q.y, q.z);
    O.ripple.material.opacity = clamp(1 - u, 0, 1) * 0.95;
    const v = clamp((t - hit.t - 0.06) / 0.36, 0, 1);
    const s2 = 0.7 + 1.3 * E.out(v);
    O.ripple2.visible = v > 0 && v < 1;
    O.ripple2.scale.set(s2, s2, 1);
    O.ripple2.position.set(q.x, q.y, q.z - 0.01);
    O.ripple2.material.opacity = 0.5 * clamp(1 - v, 0, 1);
  } else {
    O.ripple.visible = false;
    O.ripple2.visible = false;
  }
}

function updateS1(t, fr) {
  pop(O.shell1, t, T.shell1, fr, 10, 0.38);
  pop(O.query, t, T.query, fr, 12);
  const findScale = pop(O.find, t, T.shell1 + 0.25, fr, 14);
  if (findScale && Math.abs(t - T.find) < 0.09) O.find.scale.multiplyScalar(0.92);
  O.cards1.forEach((m, i) => pop(m, t, T.cards1[i], fr, 20 + i * 3));
  pop(O.count1, t, T.count1, fr, 32);
}

function updateS2(t, fr) {
  pop(O.shell2, t, T.shell2, fr, 40, 0.36);
  O.companies.forEach((m, i) => {
    const s = pop(m, t, T.companies[i], fr, 50 + i * 3);
    if (!s) return;
    const selected = t >= T.companyPick && i === 1;
    const map = selected ? m.userData.selectedMap : m.userData.normalMap;
    if (m.material.map !== map) {
      m.material.map = map;
      m.material.needsUpdate = true;
    }
    m.material.opacity = t >= T.companyPick && i !== 1 ? 0.34 : 1;
    if (selected) m.scale.multiplyScalar(1.025 + Math.sin((t - T.companyPick) * 8) * 0.008);
  });
  O.resumes.forEach((m, i) => {
    const shown = pop(m, t, T.resumes[i], fr, 70 + i * 3);
    if (!shown) return;
    if (i === 2 && t >= T.resumePick) {
      const u = clamp((t - T.resumePick) / 0.52, 0, 1);
      m.material.opacity = 1 - E.out(u) * 0.94;
      m.position.y -= E.out(u) * 0.08;
      m.visible = m.material.opacity > 0.08;
    } else m.material.opacity = 1;
  });
  pop(O.filterChip, t, T.resumePick, fr, 82);
  O.badges.forEach((m, i) => pop(m, t, T.passes[i], fr, 86 + i * 3, 0.20));
  pop(O.filtered, t, T.filtered, fr, 94, 0.22);
}

function updateS3(t, fr) {
  pop(O.shell3, t, T.shell3, fr, 100, 0.36);
  O.kpis.forEach((m, i) => pop(m, t, T.kpis[i], fr, 110 + i * 3));
  O.charts.forEach((m, i) => pop(m, t, T.charts[i], fr, 130 + i * 3, 0.32));
  const refreshScale = pop(O.refresh, t, T.shell3 + 0.05, fr, 142, 0.20);
  if (refreshScale && (Math.abs(t - 12.05) < 0.08 || Math.abs(t - T.refresh) < 0.09)) O.refresh.scale.multiplyScalar(0.90);
  pop(O.done, t, T.done, fr, 148, 0.22);
}

const _v = new THREE.Vector3();
function update(t, fr) {
  const sc = t < SCENES[1].t0 ? "s1" : t < SCENES[2].t0 ? "s2" : "s3";
  O.g1.visible = sc === "s1";
  O.g2.visible = sc === "s2";
  O.g3.visible = sc === "s3";
  if (sc === "s1") updateS1(t, fr);
  else if (sc === "s2") updateS2(t, fr);
  else updateS3(t, fr);
  posePointer(t, sc, fr);
  poseCaptions(t);

  const s = shotAt(t);
  const ce = Math.cos(s.elev * DEG), se = Math.sin(s.elev * DEG);
  camera.position.set(Math.sin(s.azim * DEG) * ce * s.dist, s.y + se * s.dist, Math.cos(s.azim * DEG) * ce * s.dist);
  camera.lookAt(0, s.y, 0);
  O.key.target.position.set(0, s.y, 0);
  O.key.position.set(-4, s.y + 7, 6.2);

  const warm = clamp(t / 0.6, 0, 1);
  const endLift = clamp((t - T.spot[0]) / (T.spot[1] - T.spot[0]), 0, 1);
  O.key.intensity = O.keyBase * warm * (1 + 0.18 * endLift);
  const P = post.uniforms;
  P.focusDist.value = s.dist * 0.97;
  P.focusRange.value = 4.4;
  P.maxBlur.value = 2.4;
  P.seed.value = fr % 113;
  P.boil.value = 0.5 * VARS.boil;
  P.grain.value = 0.03 * VARS.matter;
  P.flicker.value = 1 + srnd(972, fr) * 0.012 * VARS.flicker;
  P.exposure.value = 1;
  P.vignette.value = 0.62;
  P.warmth.value = 0.26;
  const spot = endLift > 0 ? 0.34 * endLift : 0;
  if (spot > 0) {
    _v.set(0, UI.Y, UI.Z).project(camera);
    P.spot.value.set((_v.x + 1) / 2, (_v.y + 1) / 2, spot);
  } else P.spot.value.set(0.5, 0.5, 0);
}

let ready = false, lastFrame = -1;
function renderAt(time) {
  if (!ready) return;
  const { frame, t } = frameAt(Math.max(0, time));
  if (frame === lastFrame) return;
  lastFrame = frame;
  update(t, frame);
  post.render(scene, camera);
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["jobfindsme"] = build().then(() => {
  ready = true;
  lastFrame = -1;
  renderAt(window.__hfThreeTime || 0);
});
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
