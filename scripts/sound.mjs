// sound.mjs — synthesized foley + a music-box bed, cut to the same clock as the picture.
// Everything is deterministic: no samples, no randomness that is not seeded.
import fs from "node:fs";
import path from "node:path";
import { DURATION, T, CLICKS, SCENES } from "../src/timeline.js";

const SR = 48000;
const N = Math.ceil(SR * DURATION);
const write = (name, L, R) => {
  const data = Buffer.alloc(44 + N * 4);
  data.write("RIFF", 0);
  data.writeUInt32LE(36 + N * 4, 4);
  data.write("WAVE", 8);
  data.write("fmt ", 12);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(2, 22);
  data.writeUInt32LE(SR, 24);
  data.writeUInt32LE(SR * 4, 28);
  data.writeUInt16LE(4, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36);
  data.writeUInt32LE(N * 4, 40);
  let peak = 0;
  for (let i = 0; i < N; i++) {
    const a = L[i], b = R[i];
    peak = Math.max(peak, Math.abs(a), Math.abs(b));
  }
  const g = peak > 0.98 ? 0.98 / peak : 1;
  for (let i = 0; i < N; i++) {
    const a = Math.max(-1, Math.min(1, (L[i] * g)));
    const b = Math.max(-1, Math.min(1, (R[i] * g)));
    data.writeInt16LE(Math.round(a * 32760), 44 + i * 4);
    data.writeInt16LE(Math.round(b * 32760), 46 + i * 4);
  }
  const out = path.join(process.cwd(), "assets", "audio", name);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, data);
  console.log(name, (N / SR).toFixed(2) + "s", "peak", peak.toFixed(3));
};

const buf = () => new Float32Array(N);
const L = buf(), R = buf();
const MB = buf(), MBR = buf();
const add = (dst, i, v, pan = 0) => {
  if (i < 0 || i >= N) return;
  const p = Math.max(-1, Math.min(1, pan));
  dst[i] += v * (1 - Math.max(0, p) * 0.7);
  if (dst === L) R[i] += v * (1 + Math.min(0, p) * 0.7);
};

let seed = 20260921;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

// ------------------------------------------------------------------ foley pieces
function click(t, amp = 0.32, pan = 0.1, pitch = 1) {
  const i0 = Math.round(t * SR);
  for (let k = 0; k < 900; k++) {
    const u = k / 900;
    const env = Math.exp(-u * 9);
    const v = (rnd() * 2 - 1) * env * amp * 0.5
      + Math.sin((2300 * pitch) * (k / SR) * 6.283) * env * amp * 0.55
      + Math.sin((640 * pitch) * (k / SR) * 6.283) * env * amp * 0.3;
    add(L, i0 + k, v, pan);
  }
}
function pop(t, amp = 0.2, pan = -0.2) {
  const i0 = Math.round(t * SR);
  for (let k = 0; k < 2400; k++) {
    const u = k / 2400;
    const f = 420 + 620 * Math.sin(Math.PI * Math.min(1, u * 1.6));
    const env = Math.exp(-u * 6) * (1 - Math.exp(-u * 40));
    add(L, i0 + k, Math.sin(f * (k / SR) * 6.283) * env * amp, pan);
  }
}
function thump(t, amp = 0.5, pan = 0) {
  const i0 = Math.round(t * SR);
  for (let k = 0; k < SR * 0.34; k++) {
    const u = k / (SR * 0.34);
    const env = Math.exp(-u * 7.5);
    const f = 74 - 22 * u;
    add(L, i0 + k,
      (Math.sin(f * (k / SR) * 6.283) * 0.8 + (rnd() * 2 - 1) * 0.12 * Math.exp(-u * 26)) * env * amp, pan);
  }
}
function tick(t, amp = 0.26, pan = 0.2) {
  const i0 = Math.round(t * SR);
  for (let k = 0; k < 1400; k++) {
    const u = k / 1400;
    const env = Math.exp(-u * 16);
    add(L, i0 + k, (Math.sin(1280 * (k / SR) * 6.283) * 0.5 + (rnd() * 2 - 1) * 0.5) * env * amp, pan);
  }
}
// paper moving: band-limited noise with a creak
function slide(t0, dur, amp = 0.24, pan = 0) {
  const i0 = Math.round(t0 * SR);
  const n = Math.round(dur * SR);
  let lp = 0, lp2 = 0;
  for (let k = 0; k < n; k++) {
    const u = k / n;
    const swing = Math.sin(Math.PI * Math.min(1, u * 1.15));
    const cutoff = 0.05 + 0.12 * Math.sin(Math.PI * u);
    lp += ((rnd() * 2 - 1) - lp) * cutoff;
    lp2 += (lp - lp2) * cutoff * 0.7;
    const creak = Math.sin((180 + 120 * u) * (k / SR) * 6.283) * 0.05 * Math.sin(Math.PI * u * 3.1);
    add(L, i0 + k, (lp * 2.6 + lp2 * 2.2 + creak) * swing * amp, pan);
  }
}
function whoosh(t0, dur, amp = 0.2, pan = 0) {
  const i0 = Math.round(t0 * SR);
  const n = Math.round(dur * SR);
  let lp = 0;
  for (let k = 0; k < n; k++) {
    const u = k / n;
    const f = 0.02 + 0.1 * Math.sin(Math.PI * Math.pow(u, 0.7));
    lp += ((rnd() * 2 - 1) - lp) * f;
    add(L, i0 + k, lp * 2.4 * Math.sin(Math.PI * u) * amp, pan);
  }
}
// a bright little chime for the win
function chime(t0, amp = 0.16) {
  const i0 = Math.round(t0 * SR);
  for (const [f, d, a] of [[1174.7, 0, 1], [1567.98, 0.07, 0.7], [2093, 0.14, 0.5]]) {
    for (let k = 0; k < SR * 1.6; k++) {
      const tt = k / SR;
      const env = Math.exp(-tt * 3.4) * (1 - Math.exp(-tt * 260));
      add(L, i0 + Math.round(d * SR) + k, Math.sin(f * tt * 6.283) * env * amp * a);
    }
  }
}

// ------------------------------------------------------------------ foley timeline
// 每一次鼠标点击共用同一时序；纸张落位、筛选与图表分别配置独立音效。
CLICKS.forEach((c, i) => click(c.t, 0.25, -0.35 + (i % 5) * 0.17, 0.92 + (i % 3) * 0.08));

// 第一幕：应用窗口展开、输入岗位、三份简历落桌、结果汇总。
slide(T.shell1, 0.38, 0.20, -0.1);
pop(T.query, 0.16, -0.15);
thump(T.find + 0.03, 0.20, 0.28);
T.cards1.forEach((t, i) => {
  slide(t - 0.04, 0.24, 0.13, -0.4 + i * 0.4);
  pop(t + 0.08, 0.18, -0.4 + i * 0.4);
  tick(t + 0.22, 0.10, -0.4 + i * 0.4);
});
pop(T.count1, 0.20, 0.35);

// 第二幕：先选公司，再组合简历条件；不匹配的纸张退场，两份结果盖章。
slide(T.shell2, 0.34, 0.19, 0.05);
T.companies.forEach((t, i) => pop(t, 0.15, -0.45 + i * 0.12));
thump(T.companyPick + 0.04, 0.28, -0.28);
T.resumes.forEach((t, i) => {
  slide(t - 0.03, 0.22, 0.11, 0.20 + i * 0.12);
  pop(t + 0.06, 0.15, 0.20 + i * 0.12);
});
pop(T.resumePick + 0.04, 0.18, 0.20);
whoosh(T.resumePick + 0.10, 0.46, 0.11, 0.45);
T.passes.forEach((t, i) => {
  thump(t, 0.24, 0.25 + i * 0.18);
  click(t + 0.02, 0.20, 0.25 + i * 0.18, 0.78);
});
thump(T.filtered, 0.30, 0.15);
chime(T.filtered + 0.02, 0.10);

// 第三幕：指标与图表依次落位，刷新后完成汇总。
slide(T.shell3, 0.36, 0.20, -0.05);
T.kpis.forEach((t, i) => {
  pop(t, 0.16, -0.35 + i * 0.23);
  tick(t + 0.14, 0.10, -0.35 + i * 0.23);
});
T.charts.forEach((t, i) => {
  slide(t - 0.03, 0.28, 0.13, -0.25 + i * 0.25);
  pop(t + 0.10, 0.14, -0.25 + i * 0.25);
});
tick(T.refresh, 0.20, 0.38);
chime(T.refresh + 0.04, 0.12);
thump(T.done, 0.34, 0);
chime(T.done + 0.03, 0.18);

for (const s of SCENES.slice(1)) tick(s.t0, 0.10, 0);

// room tone
let lp = 0;
for (let i = 0; i < N; i++) {
  lp += ((rnd() * 2 - 1) - lp) * 0.006;
  L[i] += lp * 0.5;
  R[i] += lp * 0.46;
}

// ------------------------------------------------------------------ music box (A minor pentatonic)
{
  const notes = [440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 783.99, 659.25, 587.33];
  const beats = [0.0, 1.2, 2.4, 3.6, 4.9, 6.0, 7.5, 9.0, 10.5, 12.0, 13.5, 14.8, 15.8, 16.7, 17.5, 18.4];
  const order = [0, 2, 1, 3, 2, 4, 5, 4, 6, 5, 3, 4, 2, 3, 1, 0];
  beats.forEach((t, i) => {
    const f = notes[order[i] % notes.length] * (i > 11 ? 0.5 : 1);
    const i0 = Math.round(t * SR);
    const amp = (i > 11 ? 0.17 : 0.13) * (1 - i * 0.012);
    for (let k = 0; k < SR * 2.6; k++) {
      const tt = k / SR;
      const env = Math.exp(-tt * 2.1) * (1 - Math.exp(-tt * 200));
      const v = (Math.sin(f * tt * 6.283) + 0.34 * Math.sin(f * 2 * tt * 6.283) + 0.12 * Math.sin(f * 3 * tt * 6.283)) * env * amp;
      MB[i0 + k] += v * (i % 2 ? 0.9 : 1);
      MBR[i0 + k] += v * (i % 2 ? 1 : 0.9);
    }
  });
  for (let i = 0; i < N; i++) {
    const tt = i / SR;
    const env = Math.min(1, tt / 1.6) * Math.min(1, (DURATION - tt) / 2.2);
    const v = (Math.sin(110 * tt * 6.283) * 0.03 + Math.sin(164.81 * tt * 6.283) * 0.02) * env;
    MB[i] += v * 0.9;
    MBR[i] += v * 1.1;
  }
}

// ------------------------------------------------------------------ write
write("foley.wav", L, R);
write("musicbox.wav", MB, MBR);
const ML = buf(), MR = buf();
for (let i = 0; i < N; i++) {
  ML[i] = L[i] * 0.92 + MB[i] * 0.85;
  MR[i] = R[i] * 0.92 + MBR[i] * 0.85;
}
write("mix.wav", ML, MR);
