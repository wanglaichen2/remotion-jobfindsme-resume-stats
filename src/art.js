// art.js — every printed pixel is drawn here at build time. Three sets: the JD box + generic resume
// (scene 1), the work bench with six step cards (scene 2), and the night diorama with twelve
// applications that gather into one sheet (scene 3). Kit functions at the top are shared.
import { canvas, paperFill, FONT, stampDistress } from "./paper.js";
import { stream } from "./handmade.js";
import { S, CAPS, NAV, CANDIDATES, COMPANIES, KPIS, CHARTS } from "./timeline.js";

const INK = "#221b14", MUTED = "#6f5d49", FAINT = "#9d8974", RED = "#9e2f24", KRAFT = "#c9a878";
const CREAM = "#f4ecdd", PAPER = "#fdf8ec";

// ------------------------------------------------------------------ drawing kit
function t(g, s, x, y, o = {}) {
  g.save();
  g.translate(x, y);
  if (o.rot) g.rotate(o.rot);
  g.font = o.font || FONT.serif(500, 44);
  g.fillStyle = o.color || INK;
  g.textAlign = o.align || "left";
  g.textBaseline = o.baseline || "alphabetic";
  if (o.spacing) g.letterSpacing = `${o.spacing}px`;
  if (o.alpha != null) g.globalAlpha = o.alpha;
  if (o.maxW) g.fillText(s, 0, 0, o.maxW); else g.fillText(s, 0, 0);
  g.restore();
}

function rule(g, x0, y, x1, color = "rgba(34,27,20,0.22)", w = 2) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(x1, y);
  g.stroke();
  g.restore();
}

function grain(g, w, h, seed, n = 1400, alpha = 0.05) {
  const r = stream(seed);
  g.save();
  for (let i = 0; i < n; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(255,250,238,${alpha + r() * alpha})` : `rgba(56,40,22,${alpha * 0.6 + r() * alpha})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1);
  }
  g.restore();
}

function shadowRect(g, x, y, w, h, rad = 8, blur = 18, dy = 8, a = 0.3) {
  g.save();
  g.shadowColor = `rgba(52,32,14,${a})`;
  g.shadowBlur = blur;
  g.shadowOffsetY = dy;
  g.fillStyle = PAPER;
  g.beginPath();
  g.roundRect(x, y, w, h, rad);
  g.fill();
  g.restore();
}

function pin(g, x, y, col = RED) {
  g.save();
  g.fillStyle = "rgba(52,32,14,0.24)";
  g.beginPath();
  g.ellipse(x + 4, y + 10, 13, 7, 0, 0, 6.283);
  g.fill();
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, 11, 0, 6.283);
  g.fill();
  g.fillStyle = "rgba(255,240,220,0.5)";
  g.beginPath();
  g.arc(x - 3, y - 3, 4, 0, 6.283);
  g.fill();
  g.restore();
}

// a soft hand-cut deckle on every edge of the canvas (erase)
function deckle(g, w, h, seed = 3, amp = 5) {
  const r = stream(seed);
  g.save();
  g.globalCompositeOperation = "destination-out";
  for (const side of [0, 1, 2, 3]) {
    const horiz = side < 2;
    const len = horiz ? w : h;
    const base = side === 0 ? 0 : side === 1 ? w : side === 2 ? 0 : h;
    const dir = side === 0 || side === 2 ? 1 : -1;
    g.beginPath();
    if (horiz) {
      g.moveTo(0, base);
      for (let x = 0; x <= w; x += 12) g.lineTo(x, base + dir * (0.5 + r() * amp));
      g.lineTo(w, base);
    } else {
      g.moveTo(base, 0);
      for (let y = 0; y <= h; y += 12) g.lineTo(base + dir * (0.5 + r() * amp), y);
      g.lineTo(base, h);
    }
    g.closePath();
    g.fill();
  }
  g.restore();
}

// ================================================================== sets
export function drawWall(size = 1024) {
  const c = canvas(size, size);
  const g = c.getContext("2d");
  paperFill(g, size, size, "#3a2819", { seed: 77, fibres: 0.5, mottle: 0.12, speck: 0.7 });
  const r = stream(78);
  for (let i = 0; i < 40; i++) {
    const x = r() * size, y = r() * size, rad = 60 + r() * 220;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(110,78,46,${0.05 + r() * 0.07})`);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  return c;
}

export function drawWood(w = 1024, h = 1024) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const r = stream(4242);
  g.fillStyle = "#6b4f39";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) {
    const y0 = r() * h, amp = 2 + r() * 7, ph = r() * 6.283;
    g.strokeStyle = r() < 0.6 ? `rgba(38,24,14,${0.1 + r() * 0.18})` : `rgba(158,120,84,${0.06 + r() * 0.12})`;
    g.lineWidth = 1 + r() * 3;
    g.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const y = y0 + Math.sin((x / w) * 6.283 * 2 + ph) * amp;
      if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
  return c;
}

export function drawFlat(fill, seed, w = 512, h = 512) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  paperFill(g, w, h, fill, { seed, fibres: 0.85, mottle: 0.06, speck: 0.7 });
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "rgba(255,248,230,0.16)");
  gr.addColorStop(1, "rgba(40,26,12,0.18)");
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  return c;
}

// ------------------------------------------------------------------ pointer + ripples
export function drawCursor(w = 96, h = 128) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const path = () => {
    g.beginPath();
    g.moveTo(10, 6);
    g.lineTo(10, 96);
    g.lineTo(34, 72);
    g.lineTo(50, 112);
    g.lineTo(66, 104);
    g.lineTo(50, 66);
    g.lineTo(80, 62);
    g.closePath();
  };
  g.save();
  g.translate(4, 6);
  path();
  g.fillStyle = "rgba(30,18,10,0.34)";
  g.fill();
  g.restore();
  path();
  g.fillStyle = PAPER;
  g.fill();
  g.strokeStyle = "#2b211a";
  g.lineWidth = 5;
  g.lineJoin = "round";
  g.stroke();
  return c;
}

export function drawRipple(size = 192) {
  const c = canvas(size, size);
  const g = c.getContext("2d");
  const m = size / 2;
  g.strokeStyle = "rgba(158,47,36,0.85)";
  g.lineWidth = 8;
  g.beginPath();
  g.arc(m, m, size * 0.33, 0, 6.283);
  g.stroke();
  g.strokeStyle = "rgba(158,47,36,0.32)";
  g.lineWidth = 3;
  g.beginPath();
  g.arc(m, m, size * 0.44, 0, 6.283);
  g.stroke();
  return c;
}

// ================================================================== scene 1
// the box's front face: a printed job posting, a slot top and bottom, rivets in the corners
export function drawJdFace() {
  const w = 1020, h = 688;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  paperFill(g, w, h, "#f1e7d4", { seed: 51, fibres: 1.0, mottle: 0.05, speck: 0.8 });
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "rgba(255,250,236,0.30)");
  gr.addColorStop(1, "rgba(120,94,62,0.16)");
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);

  // one slot at the top — the thing every resume gets pushed through
  {
    const sy = 86;
    g.fillStyle = "#2a1a10";
    g.beginPath();
    g.roundRect(w * 0.24, sy, w * 0.52, 34, 5);
    g.fill();
    g.fillStyle = "rgba(255,238,208,0.16)";
    g.fillRect(w * 0.24, sy, w * 0.52, 4);
  }

  t(g, S.jdBig, 92, 300, { font: FONT.type(150), color: "#3b2c1e", spacing: 10 });
  t(g, S.jdTitle, 96, 386, { font: FONT.serif(900, 62), color: "#2c2118", maxW: w - 200 });
  t(g, S.jdSub, 100, 440, { font: FONT.type(30), color: "rgba(59,44,30,0.72)", spacing: 2 });

  // three requirement rows, drawn as red ticks over grey bars
  const r = stream(313);
  for (let i = 0; i < 3; i++) {
    const y = 496 + i * 34;
    g.fillStyle = "rgba(158,47,36,0.62)";
    g.fillRect(100, y - 12, 15, 15);
    g.fillStyle = "rgba(59,44,30,0.22)";
    g.fillRect(128, y - 10, 170 + r() * 290, 9);
  }
  t(g, S.jdHint, 100, h - 52, { font: FONT.hand(42), color: RED, rot: -0.012 });

  for (const [x, y] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
    g.fillStyle = "rgba(60,42,24,0.28)";
    g.beginPath();
    g.arc(x + 3, y + 3, 10, 0, 6.283);
    g.fill();
    g.fillStyle = "#b8945f";
    g.beginPath();
    g.arc(x, y, 10, 0, 6.283);
    g.fill();
    g.fillStyle = "rgba(255,244,220,0.55)";
    g.beginPath();
    g.arc(x - 3, y - 3, 3.6, 0, 6.283);
    g.fill();
  }
  grain(g, w, h, 77, 1600, 0.04);
  return c;
}

// a generic A4 — the same grey blocks every time, which is the whole point
export function drawResume(w = 300, h = 424, hero = false) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  paperFill(g, w, h, "#fffdf6", { seed: 321, fibres: 0.8, mottle: 0.03, speck: 0.5 });
  const r = stream(hero ? 77 : 331);
  g.strokeStyle = "rgba(34,27,20,0.20)";
  g.lineWidth = 2;
  g.strokeRect(1, 1, w - 2, h - 2);
  rule(g, 16, h * 0.20, w - 16, "rgba(34,27,20,0.24)", 2);
  t(g, S.heroTitle, 18, h * 0.145, { font: FONT.serif(900, hero ? 40 : 34), color: "#2b211a" });
  t(g, S.heroSub, 18, h * 0.185, { font: FONT.type(hero ? 17 : 13), color: FAINT, spacing: 1 });
  let y = h * 0.25;
  for (let s = 0; s < 4; s++) {
    g.fillStyle = "rgba(34,27,20,0.32)";
    g.fillRect(16, y, 52, 7);
    for (let k = 0; k < 3; k++) {
      g.fillStyle = "rgba(34,27,20,0.13)";
      g.fillRect(16, y + 14 + k * 9, (w - 32) * (0.42 + r() * 0.5), 4);
    }
    y += hero ? 62 : 54;
  }
  if (hero) {
    t(g, S.heroFoot, 18, h - 22, { font: FONT.hand(30), color: RED, rot: -0.014 });
  }
  return c;
}

export function drawKraftTag(s, w = 200, h = 136) {
  const c = canvas(w * 3, h * 3);
  const g = c.getContext("2d");
  g.scale(3, 3);
  g.save();
  g.shadowColor = "rgba(46,28,12,0.42)";
  g.shadowBlur = 14;
  g.shadowOffsetY = 6;
  g.fillStyle = KRAFT;
  g.beginPath();
  g.roundRect(3, 3, w - 6, h - 6, 8);
  g.fill();
  g.restore();
  grain(g, w, h, 555, 500, 0.05);
  g.fillStyle = "rgba(255,246,226,0.34)";
  g.fillRect(8, 8, w - 16, 5);
  g.fillStyle = "rgba(40,26,12,0.26)";
  g.fillRect(8, h - 12, w - 16, 5);
  t(g, s, w / 2, h / 2 + 4, { font: FONT.serif(900, 52), color: "#3b2c1e", align: "center", baseline: "middle" });
  return c;
}

export function drawStamp(main, sub, w = 300, h = 150) {
  const c = canvas(w * 2, h * 2);
  const g = c.getContext("2d");
  g.scale(2, 2);
  g.strokeStyle = "rgba(150,40,30,0.94)";
  g.lineWidth = 9;
  g.beginPath();
  g.roundRect(5, 5, w - 10, h - 10, 10);
  g.stroke();
  g.lineWidth = 2.5;
  g.beginPath();
  g.roundRect(17, 17, w - 34, h - 34, 6);
  g.stroke();
  t(g, main, w / 2, h / 2 + 20, { font: FONT.serif(900, 74), color: "rgba(148,38,28,0.96)", align: "center" });
  t(g, sub, w / 2, h - 20, { font: FONT.type(31), color: "rgba(148,38,28,0.92)", align: "center", spacing: 8 });
  stampDistress(g, 4, 4, w - 8, h - 8, 17, 0.18);
  return c;
}

// ================================================================== scene 2
export function drawMat() {
  const w = 1400, h = 700;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  paperFill(g, w, h, "#efe3cd", { seed: 71, fibres: 1.0, mottle: 0.06, speck: 0.8 });
  g.strokeStyle = "rgba(120,94,62,0.34)";
  g.lineWidth = 4;
  g.beginPath();
  g.roundRect(24, 24, w - 48, h - 48, 10);
  g.stroke();
  t(g, S.matLabel, 60, 86, { font: FONT.type(34), color: "rgba(120,94,62,0.55)", spacing: 4 });
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "rgba(255,250,236,0.18)");
  gr.addColorStop(1, "rgba(150,118,80,0.14)");
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  deckle(g, w, h, 21, 8);
  return c;
}

export function drawSideTag(s) {
  const w = 320, h = 127;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  paperFill(g, w, h, "#f6eeda", { seed: s.length * 7 + 3, fibres: 0.9, mottle: 0.05, speck: 0.7 });
  g.fillStyle = s.length > 1 ? "#2f4a63" : RED;
  g.fillRect(0, 0, w, 16);
  g.strokeStyle = "rgba(34,27,20,0.28)";
  g.lineWidth = 3;
  g.strokeRect(1.5, 1.5, w - 3, h - 3);
  t(g, s, w / 2, h / 2 + 22, { font: FONT.serif(900, 58), color: "#2b211a", align: "center", baseline: "middle" });
  deckle(g, w, h, s.length * 11, 4);
  return c;
}

const ACCENT = ["#9e2f24", "#2f4a63", "#2f6d5a", "#b8792c", "#6b4a72", "#46503a"];

// one of the six moves: a coloured top bar, a number, an icon, a short title and a smaller note
export function drawStepCard(i) {
  const w = 300, h = 526;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const acc = ACCENT[i];
  paperFill(g, w, h, "#fdf8ec", { seed: 101 + i * 13, fibres: 0.9, mottle: 0.04, speck: 0.6 });
  g.fillStyle = acc;
  g.fillRect(0, 0, w, 22);
  g.strokeStyle = "rgba(34,27,20,0.24)";
  g.lineWidth = 1.5;
  g.strokeRect(0.75, 0.75, w - 1.5, h - 1.5);
  t(g, `0${i + 1}`, 24, 74, { font: FONT.type(34), color: acc, spacing: 3 });
  rule(g, 24, 92, w - 24, "rgba(34,27,20,0.16)", 2);

  // ---- icon
  g.save();
  g.translate(w / 2, 196);
  g.strokeStyle = "rgba(34,27,20,0.78)";
  g.fillStyle = "rgba(34,27,20,0.78)";
  g.lineWidth = 6;
  g.lineCap = "round";
  g.lineJoin = "round";
  if (i === 0) {
    // three JD sheets, fanned
    for (let k = -1; k <= 1; k++) {
      g.save();
      g.rotate(k * 0.13);
      g.fillStyle = k === 0 ? acc : "rgba(253,248,236,1)";
      g.strokeStyle = "rgba(34,27,20,0.7)";
      g.lineWidth = 4;
      g.beginPath();
      g.roundRect(-40, -54, 80, 108, 5);
      g.fill();
      g.stroke();
      g.restore();
    }
  } else if (i === 1) {
    // a lens over a line of copy
    g.beginPath();
    g.arc(-8, -12, 44, 0, 6.283);
    g.stroke();
    g.beginPath();
    g.moveTo(24, 22);
    g.lineTo(58, 58);
    g.lineWidth = 12;
    g.stroke();
    g.fillStyle = acc;
    g.beginPath();
    g.arc(-8, -12, 26, 0, 6.283);
    g.globalAlpha = 0.22;
    g.fill();
    g.globalAlpha = 1;
  } else if (i === 2) {
    // a page with three red edits
    g.fillStyle = PAPER;
    g.strokeStyle = "rgba(34,27,20,0.7)";
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(-46, -56, 92, 112, 5);
    g.fill();
    g.stroke();
    for (let k = 0; k < 3; k++) {
      g.fillStyle = k === 1 ? acc : "rgba(34,27,20,0.2)";
      g.fillRect(-30, -32 + k * 26, 60 - k * 12, 8);
    }
  } else if (i === 3) {
    // a printer with a page coming out
    g.fillStyle = PAPER;
    g.strokeStyle = "rgba(34,27,20,0.7)";
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(-58, -6, 116, 62, 7);
    g.fill();
    g.stroke();
    g.fillStyle = acc;
    g.fillRect(-30, 54, 60, 10);
    g.fillStyle = PAPER;
    g.beginPath();
    g.roundRect(-34, -60, 68, 66, 4);
    g.fill();
    g.stroke();
  } else if (i === 4) {
    // an envelope and a phone showing that page
    g.fillStyle = PAPER;
    g.strokeStyle = "rgba(34,27,20,0.7)";
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(-66, -22, 92, 66, 6);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(-66, -22);
    g.lineTo(-20, 24);
    g.lineTo(26, -22);
    g.stroke();
    g.fillStyle = acc;
    g.beginPath();
    g.roundRect(20, -58, 54, 96, 7);
    g.fill();
    g.fillStyle = PAPER;
    g.fillRect(28, -48, 38, 64);
  } else {
    // four bars, one of them short and flagged
    const hs = [42, 68, 26, 54];
    for (let k = 0; k < 4; k++) {
      g.fillStyle = k === 2 ? acc : "rgba(34,27,20,0.26)";
      g.fillRect(-66 + k * 36, 44 - hs[k], 24, hs[k]);
    }
    rule(g, -72, 50, 74, "rgba(34,27,20,0.6)", 5);
    g.strokeStyle = acc;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(0, 8, 26, 0, 6.283);
    g.stroke();
  }
  g.restore();

  const titles = [S.s1, S.s2, S.s3, S.s4, S.s5, S.s6];
  const notes = [S.s1d, S.s2d, S.s3d, S.s4d, S.s5d, S.s6d];
  rule(g, 24, 306, w - 24, "rgba(34,27,20,0.16)", 2);
  t(g, titles[i], w / 2, 374, { font: FONT.serif(900, 52), color: "#2b211a", align: "center", maxW: w - 30 });
  t(g, notes[i], w / 2, 424, { font: FONT.type(25), color: "rgba(111,93,73,0.9)", align: "center", maxW: w - 30, spacing: 1 });
  g.fillStyle = acc;
  g.fillRect(24, h - 44, 46, 10);
  g.fillStyle = "rgba(34,27,20,0.14)";
  g.fillRect(80, h - 44, w - 104, 10);
  deckle(g, w, h, 131 + i * 3, 4);
  return c;
}

export function drawDoneTag() {
  const w = 450, h = 120;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  g.save();
  g.shadowColor = "rgba(46,28,12,0.4)";
  g.shadowBlur = 16;
  g.shadowOffsetY = 7;
  g.fillStyle = "#3a2b1d";
  g.beginPath();
  g.roundRect(4, 4, w - 8, h - 8, 8);
  g.fill();
  g.restore();
  grain(g, w, h, 661, 500, 0.05);
  t(g, S.done, w / 2, h / 2 + 4, { font: FONT.serif(900, 46), color: "#f6eeda", align: "center", baseline: "middle" });
  return c;
}

// ================================================================== scene 3
export function drawPoster() {
  const w = 1600, h = 823;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  // deep teal night
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#1d3743");
  sky.addColorStop(0.62, "#2b5560");
  sky.addColorStop(1, "#3d6b6a");
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);

  // stars
  const r = stream(919);
  for (let i = 0; i < 140; i++) {
    const x = r() * w, y = r() * h * 0.55;
    g.fillStyle = `rgba(246,238,218,${0.2 + r() * 0.6})`;
    g.beginPath();
    g.arc(x, y, 0.8 + r() * 1.8, 0, 6.283);
    g.fill();
  }
  // moon (kraft cut)
  g.save();
  g.fillStyle = "#efe0bd";
  g.beginPath();
  g.arc(w * 0.30, h * 0.23, 92, 0, 6.283);
  g.fill();
  g.fillStyle = "rgba(196,166,124,0.5)";
  for (const [dx, dy, rr] of [[-26, -18, 20], [22, 26, 14], [-6, 34, 10]]) {
    g.beginPath();
    g.arc(w * 0.30 + dx, h * 0.23 + dy, rr, 0, 6.283);
    g.fill();
  }
  g.restore();
  // lighthouse
  g.fillStyle = "#e8dcc0";
  g.beginPath();
  g.moveTo(w * 0.79, h * 0.20);
  g.lineTo(w * 0.83, h * 0.20);
  g.lineTo(w * 0.85, h * 0.46);
  g.lineTo(w * 0.77, h * 0.46);
  g.closePath();
  g.fill();
  g.fillStyle = "#b04a36";
  for (let i = 0; i < 3; i++) g.fillRect(w * 0.775 + i * 8, h * (0.26 + i * 0.06), w * 0.07 - i * 4, 12);
  g.fillStyle = "#f0d68a";
  g.fillRect(w * 0.772, h * 0.175, w * 0.066, 18);
  // far hills
  g.fillStyle = "#2f5a5c";
  g.beginPath();
  g.moveTo(0, h * 0.62);
  for (let x = 0; x <= w; x += 20) g.lineTo(x, h * 0.62 - Math.sin((x / w) * 7.2) * 46 - Math.cos((x / w) * 3.1) * 24);
  g.lineTo(w, h);
  g.lineTo(0, h);
  g.closePath();
  g.fill();
  // water
  g.fillStyle = "#27505a";
  g.fillRect(0, h * 0.70, w, h * 0.30);
  g.strokeStyle = "rgba(246,238,218,0.22)";
  g.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const y = h * 0.72 + i * 9;
    g.beginPath();
    g.moveTo(w * 0.06 + r() * 60, y);
    g.lineTo(w * 0.06 + 60 + r() * 240, y);
    g.stroke();
  }
  // houses on the left shore
  const cols = ["#e0cba4", "#d9b98d", "#efe0bd"];
  for (let i = 0; i < 5; i++) {
    const x = w * 0.06 + i * 62, bh = 52 + (i % 3) * 22, y = h * 0.70 - bh;
    g.fillStyle = cols[i % 3];
    g.fillRect(x, y, 46, bh);
    g.fillStyle = "#8f4a38";
    g.beginPath();
    g.moveTo(x - 5, y);
    g.lineTo(x + 23, y - 26);
    g.lineTo(x + 51, y);
    g.closePath();
    g.fill();
    g.fillStyle = "rgba(60,40,20,0.4)";
    g.fillRect(x + 16, y + bh - 24, 14, 24);
  }
  // a kraft plate pinned on the board's upper-left corner
  g.save();
  g.shadowColor = "rgba(12,8,4,0.5)";
  g.shadowBlur = 16;
  g.shadowOffsetY = 6;
  g.fillStyle = "#c9a878";
  g.beginPath();
  g.roundRect(46, 118, 372, 74, 4);
  g.fill();
  g.restore();
  grain(g, w, h, 913, 300, 0.05);
  t(g, S.posterLabel, 66, 168, { font: FONT.type(34), color: "#2b211a", spacing: 3 });
  pin(g, 232, 128, "#9e2f24");
  deckle(g, w, h, 55, 6);
  return c;
}

// one pinned application — three variants so the board does not read as a repeat
export function drawAppCard(v = 0) {
  const w = 140, h = 182;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  paperFill(g, w, h, ["#fffdf6", "#f6eeda", "#fbf3e2"][v % 3], { seed: 401 + v * 17, fibres: 0.7, mottle: 0.03, speck: 0.5 });
  g.strokeStyle = "rgba(34,27,20,0.24)";
  g.lineWidth = 2;
  g.strokeRect(1, 1, w - 2, h - 2);
  const r = stream(900 + v * 7);
  g.fillStyle = ["#9e2f24", "#2f4a63", "#2f6d5a"][v % 3];
  g.fillRect(0, 0, w, 12);
  t(g, `v${1 + (v % 3)}`, 10, 34, { font: FONT.type(15), color: "rgba(34,27,20,0.5)", spacing: 1 });
  g.fillStyle = "rgba(34,27,20,0.5)";
  g.fillRect(10, 44, w * 0.5, 7);
  for (let k = 0; k < 4; k++) {
    g.fillStyle = "rgba(34,27,20,0.14)";
    g.fillRect(10, 60 + k * 12, (w - 20) * (0.45 + r() * 0.5), 4);
  }
  g.fillStyle = "rgba(158,47,36,0.5)";
  g.fillRect(10, h - 34, w * 0.36, 6);
  pin(g, w - 16, 18, ["#9e2f24", "#2f4a63", "#2f6d5a"][v % 3]);
  return c;
}

// the one sheet the twelve collapse into
export function drawMerged() {
  const w = 380, h = 502;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  paperFill(g, w, h, "#fffdf6", { seed: 731, fibres: 0.9, mottle: 0.03, speck: 0.5 });
  g.strokeStyle = "rgba(158,47,36,0.55)";
  g.lineWidth = 4;
  g.strokeRect(2, 2, w - 4, h - 4);
  g.fillStyle = "#9e2f24";
  g.fillRect(0, 0, w, 14);
  t(g, S.mergedA, 24, 58, { font: FONT.type(21), color: "rgba(34,27,20,0.5)", spacing: 2 });
  t(g, S.mergedB, 24, 106, { font: FONT.serif(900, 46), color: "#2b211a", maxW: w - 48 });
  rule(g, 24, 126, w - 24, "rgba(34,27,20,0.22)", 2);
  const r = stream(741);
  let y = 152;
  for (let s = 0; s < 4; s++) {
    g.fillStyle = "rgba(158,47,36,0.55)";
    g.fillRect(24, y, 54, 7);
    for (let k = 0; k < 3; k++) {
      g.fillStyle = "rgba(34,27,20,0.14)";
      g.fillRect(24, y + 16 + k * 10, (w - 48) * (0.4 + r() * 0.55), 4);
    }
    y += 64;
  }
  g.save();
  g.strokeStyle = "rgba(158,47,36,0.8)";
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(w - 156, h - 62, 132, 40, 5);
  g.stroke();
  g.restore();
  t(g, S.mergedC, w - 90, h - 36, { font: FONT.type(21), color: "rgba(158,47,36,0.9)", align: "center", spacing: 2 });
  deckle(g, w, h, 33, 3);
  return c;
}

export function drawRays(size = 900) {
  const c = canvas(size, size);
  const g = c.getContext("2d");
  const m = size / 2;
  g.save();
  g.translate(m, m);
  const n = 16, r = stream(881);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283;
    const wd = 0.045 + r() * 0.05;
    const len = m * (0.72 + r() * 0.28);
    const gr = g.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
    gr.addColorStop(0, "rgba(255,238,196,0.92)");
    gr.addColorStop(1, "rgba(255,226,160,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a - wd) * len, Math.sin(a - wd) * len);
    g.lineTo(Math.cos(a + wd) * len, Math.sin(a + wd) * len);
    g.closePath();
    g.fill();
  }
  const core = g.createRadialGradient(0, 0, 0, 0, 0, m * 0.34);
  core.addColorStop(0, "rgba(255,250,232,0.95)");
  core.addColorStop(1, "rgba(255,240,200,0)");
  g.fillStyle = core;
  g.fillRect(-m, -m, size, size);
  g.restore();
  return c;
}

export function drawChip(color, seed) {
  const w = 60, h = 26;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  g.save();
  g.shadowColor = "rgba(30,18,8,0.4)";
  g.shadowBlur = 6;
  g.shadowOffsetY = 3;
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(3, 3, w - 6, h - 6, 3);
  g.fill();
  g.restore();
  grain(g, w, h, seed, 120, 0.06);
  return c;
}

export function drawOffer() {
  const w = 420, h = 270;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  g.save();
  g.shadowColor = "rgba(46,28,12,0.45)";
  g.shadowBlur = 18;
  g.shadowOffsetY = 9;
  g.fillStyle = PAPER;
  g.beginPath();
  g.roundRect(4, 4, w - 8, h - 8, 8);
  g.fill();
  g.restore();
  grain(g, w, h, 941, 900, 0.04);
  g.strokeStyle = "rgba(34,27,20,0.4)";
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(4, 4, w - 8, h - 8, 8);
  g.stroke();
  g.fillStyle = KRAFT;
  g.fillRect(4, 4, w - 8, 52);
  t(g, S.offer, 26, 40, { font: FONT.type(30), color: "#3b2c1e", spacing: 6 });
  t(g, S.offerA, w - 26, 40, { font: FONT.serif(700, 26), color: "#3b2c1e", align: "right" });
  t(g, S.offerB, 26, 116, { font: FONT.serif(900, 40), color: "#2b211a", maxW: w - 52 });
  t(g, S.offerC, 26, 160, { font: FONT.serif(500, 22), color: MUTED, maxW: w - 52 });
  rule(g, 26, 182, w - 26, "rgba(34,27,20,0.18)", 2);
  t(g, "简历工具", 26, 220, { font: FONT.type(20), color: FAINT, spacing: 3 });
  deckle(g, w, h, 66, 4);
  return c;
}

export function drawHire(size = 320) {
  const c = canvas(size, size);
  const g = c.getContext("2d");
  g.strokeStyle = "rgba(158,47,36,0.9)";
  g.lineWidth = 10;
  g.beginPath();
  g.arc(size / 2, size / 2, size * 0.44, 0, 6.283);
  g.stroke();
  g.lineWidth = 3;
  g.beginPath();
  g.arc(size / 2, size / 2, size * 0.37, 0, 6.283);
  g.stroke();
  t(g, S.hire, size / 2, size / 2 + 28, { font: FONT.serif(900, 94), color: "rgba(158,47,36,0.92)", align: "center" });
  stampDistress(g, 8, 8, size - 16, size - 16, 29, 0.34);
  return c;
}

// ================================================================== caption strips (DOM overlay)
export function captionStrip(text, w = 1000, h = 128) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const pad = 16;
  g.save();
  g.shadowColor = "rgba(10,6,3,0.55)";
  g.shadowBlur = 14;
  g.shadowOffsetY = 5;
  g.fillStyle = "#f7efdc";
  g.beginPath();
  g.roundRect(pad, pad, w - pad * 2, h - pad * 2, 3);
  g.fill();
  g.restore();
  const r = stream(text.length * 31 + 7);
  g.save();
  g.globalCompositeOperation = "destination-out";
  for (const side of [0, 1]) {
    const base = side ? w - pad : pad;
    const dir = side ? -1 : 1;
    g.beginPath();
    g.moveTo(base, pad);
    for (let y = pad; y <= h - pad; y += 8) g.lineTo(base + dir * (1 + r() * 6), y);
    g.lineTo(base, h - pad);
    g.closePath();
    g.fill();
  }
  for (const side of [0, 1]) {
    const base = side ? h - pad : pad;
    const dir = side ? -1 : 1;
    g.beginPath();
    g.moveTo(pad, base);
    for (let x = pad; x <= w - pad; x += 8) g.lineTo(x, base + dir * (1 + r() * 7));
    g.lineTo(w - pad, base);
    g.closePath();
    g.fill();
  }
  g.restore();
  grain(g, w, h, 3, 600, 0.05);
  t(g, text, w / 2, h / 2 + 12, { font: FONT.serif(700, 46), color: "#1f1912", align: "center", maxW: w - 80 });
  return c;
}

export const CAPTION_COUNT = CAPS.length;

// ================================================================== jobfindsme paper UI
const UI_ACCENT = ["#9e2f24", "#2f4a63", "#2f6d5a", "#b8792c"];

function uiPaper(w, h, seed, fill = PAPER) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  paperFill(g, w, h, fill, { seed, fibres: 0.8, mottle: 0.035, speck: 0.55 });
  return { c, g };
}

function uiOutline(g, w, h, color = "rgba(34,27,20,0.24)", width = 2, rad = 8) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.roundRect(2, 2, w - 4, h - 4, rad);
  g.stroke();
}

function drawShell(title, active, seed) {
  const w = 1400, h = 800;
  const { c, g } = uiPaper(w, h, seed, "#d5c3a4");
  g.save();
  g.beginPath();
  g.roundRect(24, 24, w - 48, h - 48, 18);
  g.clip();
  paperFill(g, w, h, "#f5eddc", { seed: seed + 1, fibres: 0.65, mottle: 0.025, speck: 0.45 });
  g.fillStyle = "#30271e";
  g.fillRect(24, 24, w - 48, 88);
  g.fillStyle = RED;
  g.fillRect(54, 52, 18, 34);
  t(g, S.brand, 88, 82, { font: FONT.serif(900, 34), color: "#f8efdd" });
  const xs = [300, 445, 610, 775, 940, 1105];
  NAV.forEach((label, i) => {
    const on = label === active;
    t(g, label, xs[i], 79, { font: FONT.serif(on ? 900 : 500, 23), color: on ? "#fff4df" : "#bfb4a2", align: "center" });
    if (on) {
      g.fillStyle = "#c75a43";
      g.fillRect(xs[i] - 48, 102, 96, 5);
    }
  });
  t(g, S.demo, 1330, 80, { font: FONT.type(17), color: "#d5c8b4", align: "right", maxW: 190 });
  g.fillStyle = "rgba(158,47,36,0.12)";
  g.fillRect(56, 139, 8, 43);
  t(g, title, 86, 174, { font: FONT.serif(900, 42), color: INK, maxW: 560 });
  g.restore();
  uiOutline(g, w, h, "rgba(45,31,18,0.38)", 3, 18);
  grain(g, w, h, seed + 8, 2200, 0.025);
  deckle(g, w, h, seed + 12, 3);
  return c;
}

export function drawResumeSearchShell() {
  const c = drawShell(S.searchTitle, "简历管理", 1201);
  const g = c.getContext("2d");
  t(g, S.searchHint, 88, 222, { font: FONT.type(22), color: MUTED, maxW: 250 });
  g.fillStyle = "rgba(255,253,246,0.52)";
  g.beginPath();
  g.roundRect(350, 128, 660, 96, 10);
  g.fill();
  g.strokeStyle = "rgba(34,27,20,0.18)";
  g.lineWidth = 2;
  g.stroke();
  t(g, S.result, 90, 305, { font: FONT.serif(900, 28), color: MUTED });
  rule(g, 90, 322, 240, "rgba(158,47,36,0.46)", 4);
  return c;
}

export function drawQueryTag() {
  const w = 650, h = 88;
  const { c, g } = uiPaper(w, h, 1210, "#fffdf6");
  uiOutline(g, w, h, "rgba(47,74,99,0.48)", 3, 9);
  g.strokeStyle = "#2f4a63";
  g.lineWidth = 5;
  g.beginPath();
  g.arc(38, 39, 15, 0, 6.283);
  g.stroke();
  g.beginPath();
  g.moveTo(49, 50);
  g.lineTo(62, 64);
  g.stroke();
  t(g, S.query, 84, 57, { font: FONT.serif(700, 31), color: INK, maxW: 510 });
  g.fillStyle = RED;
  g.fillRect(w - 22, 19, 4, 50);
  return c;
}

export function drawUiButton(label, w = 180, h = 88) {
  const { c, g } = uiPaper(w, h, 1220 + label.length, RED);
  g.fillStyle = "rgba(255,244,220,0.13)";
  g.fillRect(8, 8, w - 16, 7);
  uiOutline(g, w, h, "rgba(63,25,18,0.58)", 3, 9);
  t(g, label, w / 2, h / 2 + 4, { font: FONT.serif(900, 30), color: "#fff4df", align: "center", baseline: "middle", maxW: w - 24 });
  return c;
}

export function drawCandidateCard(candidate, i) {
  const w = 300, h = 340;
  const { c, g } = uiPaper(w, h, 1230 + i * 17, i === 1 ? "#f8f0df" : "#fffdf6");
  const acc = UI_ACCENT[i % UI_ACCENT.length];
  g.fillStyle = acc;
  g.fillRect(0, 0, w, 13);
  g.fillStyle = acc;
  g.beginPath();
  g.arc(45, 58, 27, 0, 6.283);
  g.fill();
  t(g, candidate.name.slice(0, 1), 45, 61, { font: FONT.serif(900, 28), color: "#fff8e8", align: "center", baseline: "middle" });
  t(g, candidate.name, 86, 68, { font: FONT.serif(900, 35), color: INK, maxW: 180 });
  t(g, candidate.role, 24, 124, { font: FONT.serif(700, 27), color: INK, maxW: w - 48 });
  t(g, candidate.meta, 24, 164, { font: FONT.type(21), color: MUTED, maxW: w - 48 });
  rule(g, 24, 187, w - 24, "rgba(34,27,20,0.17)", 2);
  t(g, candidate.skills, 24, 226, { font: FONT.type(19), color: MUTED, maxW: w - 48 });
  t(g, candidate.score, 24, 282, { font: FONT.serif(900, 28), color: RED, maxW: 190 });
  t(g, candidate.status, w - 22, 316, { font: FONT.type(19), color: FAINT, align: "right" });
  uiOutline(g, w, h, "rgba(34,27,20,0.24)", 2, 5);
  deckle(g, w, h, 1234 + i, 2.5);
  return c;
}

export function drawFilterShell() {
  const c = drawShell(S.filterTitle, "企业管理", 1301);
  const g = c.getContext("2d");
  t(g, S.companyFilter, 490, 238, { font: FONT.serif(900, 29), color: INK, align: "center" });
  t(g, S.companyHint, 490, 278, { font: FONT.type(19), color: MUTED, align: "center", maxW: 390 });
  t(g, S.resumeFilter, 1030, 174, { font: FONT.serif(900, 34), color: INK, align: "center" });
  t(g, S.resumeHint, 1030, 212, { font: FONT.type(18), color: MUTED, align: "center", maxW: 480 });
  rule(g, 700, 220, 700, "rgba(34,27,20,0.0)", 0);
  g.strokeStyle = "rgba(34,27,20,0.16)";
  g.lineWidth = 2;
  g.setLineDash([8, 10]);
  g.beginPath();
  g.moveTo(700, 230);
  g.lineTo(700, 728);
  g.stroke();
  g.setLineDash([]);
  return c;
}

export function drawCompanyRow(company, i, selected = false) {
  const w = 340, h = 120;
  const { c, g } = uiPaper(w, h, 1310 + i * 13, selected ? "#f2dfca" : "#fffdf6");
  const acc = selected ? RED : UI_ACCENT[i % UI_ACCENT.length];
  g.fillStyle = acc;
  g.fillRect(0, 0, selected ? 13 : 8, h);
  if (selected) {
    g.fillStyle = "rgba(158,47,36,0.10)";
    g.fillRect(13, 0, w - 13, h);
  }
  t(g, company.name, 30, 48, { font: FONT.serif(900, 30), color: INK, maxW: 190 });
  t(g, company.note, 30, 87, { font: FONT.type(19), color: MUTED, maxW: 240 });
  t(g, company.mark, w - 20, 45, { font: FONT.type(17), color: selected ? RED : FAINT, align: "right", maxW: 112 });
  if (selected) {
    g.fillStyle = RED;
    g.beginPath();
    g.arc(w - 28, 88, 8, 0, 6.283);
    g.fill();
  }
  uiOutline(g, w, h, selected ? "rgba(158,47,36,0.70)" : "rgba(34,27,20,0.20)", selected ? 4 : 2, 6);
  return c;
}

export function drawFilterResumeRow(candidate, i) {
  const w = 540, h = 120;
  const { c, g } = uiPaper(w, h, 1340 + i * 19, "#fffdf6");
  const acc = UI_ACCENT[i % UI_ACCENT.length];
  g.fillStyle = acc;
  g.fillRect(0, 0, 8, h);
  g.fillStyle = acc;
  g.beginPath();
  g.arc(48, 58, 26, 0, 6.283);
  g.fill();
  t(g, candidate.name.slice(0, 1), 48, 60, { font: FONT.serif(900, 25), color: "#fff8e8", align: "center", baseline: "middle" });
  t(g, candidate.name, 88, 45, { font: FONT.serif(900, 29), color: INK, maxW: 130 });
  t(g, candidate.meta, 235, 43, { font: FONT.type(18), color: MUTED, maxW: 150 });
  t(g, candidate.score, w - 20, 44, { font: FONT.serif(900, 21), color: RED, align: "right", maxW: 112 });
  t(g, candidate.role, 88, 86, { font: FONT.serif(500, 20), color: INK, maxW: 190 });
  t(g, candidate.skills, 292, 85, { font: FONT.type(17), color: MUTED, maxW: 220 });
  uiOutline(g, w, h, "rgba(34,27,20,0.20)", 2, 6);
  return c;
}

export function drawFilterChip() {
  const w = 180, h = 64;
  const { c, g } = uiPaper(w, h, 1370, "#f2dfca");
  uiOutline(g, w, h, "rgba(158,47,36,0.60)", 3, 30);
  t(g, `${S.bachelor} · ${S.experience}`, w / 2, h / 2 + 3, { font: FONT.serif(700, 20), color: RED, align: "center", baseline: "middle", maxW: w - 20 });
  return c;
}

export function drawBadge(label, w = 110, h = 52) {
  const { c, g } = uiPaper(w, h, 1380 + label.length, "#f7efdc");
  uiOutline(g, w, h, "rgba(158,47,36,0.82)", 4, 5);
  t(g, label, w / 2, h / 2 + 2, { font: FONT.serif(900, 25), color: RED, align: "center", baseline: "middle", maxW: w - 16 });
  stampDistress(g, 3, 3, w - 6, h - 6, 1381, 0.08);
  return c;
}

export function drawCountTag(label, w = 260, h = 64, dark = false) {
  const { c, g } = uiPaper(w, h, 1390 + label.length, dark ? "#30271e" : KRAFT);
  uiOutline(g, w, h, dark ? "rgba(255,240,214,0.28)" : "rgba(60,40,20,0.32)", 2, 5);
  t(g, label, w / 2, h / 2 + 3, { font: FONT.serif(900, 27), color: dark ? "#fff1d8" : "#332519", align: "center", baseline: "middle", maxW: w - 24 });
  return c;
}

export function drawDashboardShell() {
  const c = drawShell(S.dashboard, "职位统计", 1401);
  const g = c.getContext("2d");
  t(g, S.dashboardHint, 88, 207, { font: FONT.type(18), color: MUTED, maxW: 520 });
  for (const [label, y] of [[S.allChannels, 254], [S.range, 326]]) {
    g.fillStyle = "rgba(255,253,246,0.72)";
    g.beginPath();
    g.roundRect(72, y - 36, 184, 58, 8);
    g.fill();
    g.strokeStyle = "rgba(34,27,20,0.20)";
    g.lineWidth = 2;
    g.stroke();
    t(g, label, 164, y, { font: FONT.serif(700, 22), color: MUTED, align: "center", baseline: "middle", maxW: 156 });
  }
  rule(g, 278, 232, 278, "rgba(34,27,20,0)", 0);
  g.fillStyle = "rgba(34,27,20,0.14)";
  g.fillRect(278, 230, 2, 120);
  return c;
}

export function drawKpi(kpi, i) {
  const w = 230, h = 150;
  const { c, g } = uiPaper(w, h, 1410 + i * 7, i === 2 ? "#f2e4cf" : "#fffdf6");
  const acc = UI_ACCENT[i % UI_ACCENT.length];
  g.fillStyle = acc;
  g.fillRect(0, 0, w, 10);
  t(g, kpi.label, 20, 43, { font: FONT.serif(700, 23), color: MUTED, maxW: w - 40 });
  t(g, kpi.value, 20, 98, { font: FONT.serif(900, 40), color: i === 2 ? RED : INK, maxW: w - 40 });
  t(g, kpi.note, 20, 132, { font: FONT.type(16), color: FAINT, maxW: w - 40 });
  uiOutline(g, w, h, "rgba(34,27,20,0.20)", 2, 5);
  return c;
}

function drawBars(title, rows, w, h, seed, compact = false) {
  const { c, g } = uiPaper(w, h, seed, "#fffdf6");
  t(g, title, 24, compact ? 35 : 48, { font: FONT.serif(900, compact ? 25 : 28), color: INK, maxW: w - 48 });
  rule(g, 24, compact ? 48 : 66, w - 24, "rgba(34,27,20,0.16)", 2);
  const startY = compact ? (rows.length === 5 ? 69 : 76) : 112;
  const step = compact ? (rows.length === 5 ? 20 : 24) : 72;
  const labelX = 24, barX = compact ? 126 : 154;
  const barW = w - barX - 72;
  rows.forEach((row, i) => {
    const y = startY + i * step;
    t(g, row.label, labelX, y, { font: FONT.type(compact ? 16 : 20), color: MUTED, maxW: barX - labelX - 12 });
    g.fillStyle = "rgba(34,27,20,0.10)";
    g.fillRect(barX, y - (compact ? 11 : 15), barW, compact ? 8 : 13);
    g.fillStyle = UI_ACCENT[i % UI_ACCENT.length];
    g.fillRect(barX, y - (compact ? 11 : 15), barW * row.ratio, compact ? 8 : 13);
    t(g, row.value, w - 24, y, { font: FONT.type(compact ? 16 : 20), color: INK, align: "right" });
  });
  uiOutline(g, w, h, "rgba(34,27,20,0.20)", 2, 5);
  deckle(g, w, h, seed + 2, 2);
  return c;
}

export function drawIndustryChart() {
  return drawBars(S.industry, CHARTS.industry, 520, 330, 1450, false);
}

export function drawChannelChart() {
  return drawBars(S.channels, CHARTS.channels, 480, 170, 1460, true);
}

export function drawCityChart() {
  return drawBars(S.cities, CHARTS.cities, 480, 170, 1470, true);
}
