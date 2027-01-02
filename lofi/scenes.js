/* Copyright 2026-2027 Koromaru BV. All rights reserved. Terms of use: LICENSE.txt */
"use strict";
/* Pixel visualizer. Scenes paint on a canvas about 96 pixels tall that CSS scales up.
   V holds what the music is doing; every scene reads it and nothing else. */

/* sky top, sky low, far, mid, near, accent, light */
const PALS = {
  base:        ["#2b2a4c", "#e08a7b", "#6b4a6e", "#47335a", "#241c35", "#ffce7a", "#fff1d0"],
  asian:       ["#3a2448", "#f2a39b", "#8c5a7c", "#5b3a5e", "#2a1a35", "#ff6b5c", "#ffe9d6"],
  anime:       ["#35a8f7", "#ffd0ea", "#ff9fd0", "#8b4cc4", "#36206e", "#ffe04a", "#fffdf4"],
  classical:   ["#141d42", "#c9b28a", "#5d6a94", "#33406f", "#141831", "#ffc65c", "#fff6e0"],
  cuban:       ["#128f9c", "#ffdf94", "#ff8f66", "#b5344a", "#3d142b", "#4fe3c1", "#fff6dc"],
  balkan:      ["#2c5a52", "#f3d9a4", "#6f8a54", "#a32a36", "#251a22", "#ff8552", "#fdf0d5"],
  synthwave:   ["#1b0f45", "#ff5fa2", "#8a35a8", "#4d2489", "#160b32", "#2fe6ff", "#ffe9fb"],
  african:     ["#a63a1e", "#ffc24d", "#c45a26", "#7a2f1b", "#32130f", "#ffe27a", "#fff3c4"],
  /* kept as a colour scheme only */
  renaissance: ["#274b6d", "#e9cf9b", "#7d8f7a", "#4c6450", "#22332f", "#f07a5a", "#fff3d1"],
  native:      ["#2d3f73", "#f59a6b", "#b3533f", "#7b3338", "#331a26", "#45c2b1", "#ffe9c2"],
  chip:        ["#101430", "#3a3f9e", "#4b56c9", "#6a2fa0", "#14152e", "#5dff8f", "#f5f7ff"],
  /* colour scheme only */
  bossa:       ["#0f6f8c", "#ffd08a", "#2f9d8f", "#1c6b5a", "#0d3136", "#ff8069", "#fff5d6"],
  mideast:     ["#1d2a5e", "#e7a45f", "#a8663f", "#6e3f3a", "#2a1828", "#37c0c9", "#ffe6ae"],
  celtic:      ["#3b5a6b", "#c5d8b6", "#5f8f68", "#356b4a", "#16352b", "#f0b73f", "#f4fbe4"],
  indian:      ["#7a1f5c", "#ff9d4d", "#b4446b", "#6f2456", "#2f0f30", "#ffd23f", "#fff0cf"],
  reggae:      ["#2a6a4f", "#ffd35c", "#d8663a", "#7d2f33", "#24161d", "#7ddc5a", "#fff2c9"],
  blues:       ["#0f1f4d", "#5b8fcb", "#3a5c9a", "#27396f", "#121a38", "#8fc7ff", "#eaf3ff"],
  jazz:        ["#1a1636", "#8a3350", "#43305f", "#2a2146", "#17122b", "#ffb347", "#ffe3bd"],
};
/* a main, l light, m second, d dark */
const ICONS = {
  asian: ["#f0503f", "#ffd9a0", "#f0503f", "#7a2430", "....dd....|..dddddd..|.aaaaaaaa.|alaaaaaaaa|alaaaaaaaa|alaaaaaaaa|.aaaaaaaa.|..dddddd..|....l.....|....l....."],
  anime: ["#ffd93d", "#fff7c2", "#ff7ab8", "#c2356f", "....aa....|....al....|...aaal...|aaaaaaaaaa|.aadaadaa.|..adaada..|..maaaam..|.aaaddaaa.|.aaa..aaa.|aa......aa"],
  classical: ["#8fa3e8", "#fffaf0", "#ffc65c", "#33406f", "......aaa.|...aaaaa..|.aaaaaa...|aaaaaaa...|mmmmmmmmmm|aaaaaaaaaa|lldldldlaa|.a......a.|.a......a.|.a......a."],
  cuban: ["#ff6b4a", "#ffd9c2", "#4fe3c1", "#c98a4b", ".aaa......|aalaa.mmm.|aaaaammlmm|aaaaammmmm|.aaa.mmmmm|..d...mmm.|..d....d..|..d....d..|..d....d..|..d....d.."],
  balkan: ["#e0483f", "#fff3dc", "#7a1f2b", "#ffc65c", "aaa....aaa|aaalmlmaaa|alalmlmada|aaalmlmaaa|alalmlmada|aaalmlmaaa|alalmlmada|aaalmlmaaa|aaa....aaa|.........."],
  synthwave: ["#ffb03b", "#fff0c2", "#ff4fa0", "#8a35a8", "...aaaa...|..aaaaaa..|.allaaaaa.|aaaaaaaaaa|..........|mmmmmmmmmm|..........|.mmmmmmmm.|..........|...mmmm..."],
  african: ["#d9772b", "#fff0cf", "#7c3515", "#7c3515", ".llllllll.|.aaaaaaaa.|.mamamama.|..aaaaaa..|...aaaa...|....mm....|...aaaa...|...aaaa...|..amaama..|..aaaaaa.."],
  native: ["#45c2b1", "#f6dfb4", "#a8553a", "#a8553a", "..mmmmmm..|.mllllllm.|mllllllllm|mlllaalllm|mllaaaallm|mllaaaallm|mlllaalllm|mllllllllm|.mllllllm.|..mmmmmm.."],
  chip: ["#5dff8f", "#14152e", "#5dff8f", "#14152e", "..a....a..|...a..a...|..aaaaaa..|.aalaalaa.|aaaaaaaaaa|a.aaaaaa.a|a.a....a.a|...aaaa...|..a....a..|.........."],
  mideast: ["#37c0c9", "#ffe6ae", "#37c0c9", "#1c6a80", "....aa....|.aaaaaaaa.|.aaddddaa.|.addlldda.|aadllllDaa|aadllllDaa|.addlldda.|.aaddddaa.|.aaaaaaaa.|....aa...."],
  celtic: ["#f0b73f", "#f4fbe4", "#fbe7a8", "#8a5a1c", ".aaa......|.a.aaaaaa.|.am.m.m.a.|.am.m.m.a.|.am.m.ma..|.am.m.a...|.am.ma....|.am.a.....|.aaa......|aaaaa....."],
  indian: ["#ff6fa5", "#ffd23f", "#ffa9c8", "#8f2c5c", "....aa....|...amma...|.a.amma.a.|aa.amma.aa|amaammaama|ammaaaamma|.ammllmma.|..aallaa..|...dddd...|.........."],
  reggae: ["#ffcf3f", "#1d3a2c", "#7ddc5a", "#c9402f", "dddddddddd|dmmddddmmd|dmmddddmmd|dddddddddd|dddaaaaddd|ddaallaadd|ddalllladd|ddaallaadd|dddaaaaddd|dddddddddd"],
  blues: ["#5aa0f0", "#eaf3ff", "#d9b27a", "#a8733f", ".......dd.|......dd..|.....mm...|....mm....|..aamma...|.aaaaaaa..|.aallllaa.|.aallllaa.|..aaaaaa..|...aaaa..."],
  jazz: ["#ffb347", "#fff0cf", "#c9782a", "#c9782a", "..........|.........a|..l.l.l.aa|..m.m.maaa|aaaaaaaala|..a...aaaa|..a...a.aa|..aaaaa..a|..........|.........."],
};
const NOTE_SPR = ["..xx|..xx|..x.|..x.|xxx.|xxx.", ".xxxx|.x..x|.x..x|.x..x|xx.xx|xx.xx"];
const CAT = [
  "dd........d..d|.d........dddd|.d........dodo|.d........dddd|..ddddddddddd.|...ddddddddd..|...ddddddddd..|...d.d...d.d..|...d.d...d.d..",
  "..........d..d|dd........dddd|.d........dodo|.d........dddd|..ddddddddddd.|...ddddddddd..|...ddddddddd..|....dd....dd..|...d.d...d.d.."];
/* blue merle Australian Shepherd: on the move (legs are drawn separately), sitting, and sitting looking up */
const DOG = [
  "...............kk.......|..............kkkbbw....|..............kbcebww...|..............kbbccwwwn.|...b.........bkccccwwww.|..bbbbbkbbbkbbrccwwwwp..|.bbbbkkbbblkkbrrrww..p..|..bbbbkblbbbbbwrrrw.....|..bbblblbkkblwwrrww.....|..bbbbbkbkbblbwwwww.....|...bkb.bbbblwwwww.......|...bb...lll.wwww........",
  ".......kk........|......kkkbbw.....|......kbcebww....|......kbbccwwwn..|.....bkccccwwww..|.....bbrccwwwpp..|.....bbrrrww.pp..|.....kbrrrrww....|....bkbwwwwww....|....kbbbwwwww....|...bbbblcwwcc....|..bbblbbccwcc....|..bkbbkbcc.cc....|..bbkbcccc.cc....|..bbbccccw.ww....|...bbwwwwww.ww...",
  "...........n.....|..........www....|.........wwwpp...|.......bewwwp....|.....kkbbcwww....|....kkkbbccw.....|....kk.bccrw.....|.....kbrrrrww....|....bkbwwwwww....|....kbbbwwwww....|...bbbblcwwcc....|..bbblbbccwcc....|..bkbbkbcc.cc....|..bbkbcccc.cc....|..bbbccccw.ww....|...bbwwwwww.ww..."];
const DIG = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001001001001", "111101111101111", "111101111001111"];

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const byte = v => (v |= 0) < 0 ? 0 : v > 255 ? 255 : v;
const css = c => (0xff000000 | byte(c[2]) << 16 | byte(c[1]) << 8 | byte(c[0])) >>> 0; /* a colour as one number, the way it sits in the picture's memory */
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const PRGB = Object.fromEntries(Object.entries(PALS).map(([k, v]) => [k, v.map(rgb)]));
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(x => (x + .5) / 16);

/* Scenes draw thousands of tiny solid rectangles a frame. They go into plain memory, which reaches the canvas once per frame:
   several times faster than as many canvas calls. Speaks just enough canvas for the scenes; coordinates must be whole numbers. */
function createSurface(canvas) {
  const out = canvas.getContext("2d", { willReadFrequently: true }), known = new Map(); let W = 0, H = 0, im, buf, ink = 0xff000000;
  const read = c => { let n = known.get(c); if (n === undefined) { const h = c.length === 4 ? "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c; known.set(c, n = css(rgb(h))); } return n; };
  return {
    resize(w, h) { canvas.width = W = w; canvas.height = H = h; im = out.createImageData(W, H); buf = new Uint32Array(im.data.buffer); },
    get data() { return im.data; }, get buf() { return buf; },
    set fillStyle(c) { if (typeof c === "number") ink = c; else if (c) ink = read(c); },
    fillRect(x, y, w, h) { let x1 = x + w, y1 = y + h; if (x < 0) x = 0; if (y < 0) y = 0; if (x1 > W) x1 = W; if (y1 > H) y1 = H; if (!(x < x1)) return; for (let o = y * W; y < y1; y++, o += W) { if (x1 - x < 12) for (let i = o + x; i < o + x1; i++) buf[i] = ink; else buf.fill(ink, o + x, o + x1); } },
    getImageData(x, y, w, h) { const r = new ImageData(w, h), d = new Uint32Array(r.data.buffer); for (let j = 0; j < h; j++) if (y + j >= 0 && y + j < H) d.set(buf.subarray((y + j) * W + x, (y + j) * W + x + w), j * w); return r; },
    createImageData: (w, h) => new ImageData(w, h),
    putImageData(p, x, y) { const d = new Uint32Array(p.data.buffer); for (let j = 0; j < p.height; j++) if (y + j >= 0 && y + j < H) buf.set(d.subarray(j * p.width, j * p.width + p.width), (y + j) * W + x); },
    show() { out.putImageData(im, 0, 0); },
  };
}

function createVisuals(canvas) {
  const g = createSurface(canvas);
  let W = 160, H = 96, S = 5, X = null, pal = PRGB.base.map(c => c.slice()), C = pal.map(css);
  const V = { t: 0, beat: 0, go: 0, kick: 0, snare: 0, hat: 0, perc: 0, bands: new Float32Array(24), low: 0, mid: 0, high: 0,
    infs: [], leader: "base", scheme: "base", /* scheme: whose colours to use; the leader's unless pinned */
    warmth: .5, vinyl: .3, calm: false, playing: false, thin: false, sectionT: -99, beat0: 0, turns: 0, /* beat0: beat the section began on */ /* a quiet section; when the current section began */
    left: 0, clear: 0, foot: 68, /* foot: height of the strip the buttons cover, in screen pixels */ /* left: share covered by the scene button; clear: share of the width, from the right, that the play button covers */
    notes: 0 };
  let P = [];

  g.resize(W, H);

  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(0, Math.round(w)), Math.max(0, Math.round(h))); };
  const disc = (x, y, r, c, sy = 1) => { g.fillStyle = c; x = Math.round(x); y = Math.round(y); const R2 = Math.round(r * sy); for (let j = -R2; j <= R2; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (j / (r * sy + .3)) ** 2)) * r); g.fillRect(x - w, y + j, w * 2 + 1, 1); } };
  const ring = (x, y, r, c, sy = 1) => { g.fillStyle = c; const n = Math.max(8, Math.ceil(r * 6.5)); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * sy), 1, 1); } };
  const bits = (s, x, y, col, flip) => { x = Math.round(x); y = Math.round(y); s.split("|").forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== ".") { g.fillStyle = typeof col !== "object" ? col : col[r[i]] || C[0]; g.fillRect(x + (flip ? r.length - 1 - i : i), y + j, 1, 1); } }); };
  const icon = (id, x, y) => { const i = ICONS[id]; if (i) bits(i[4], x, y, { a: i[0], l: i[1], m: i[2], d: i[3], D: i[3] }); else bits(NOTE_SPR[1], x + 2, y + 2, C[5]); };
  const num = (n, x, y, c, len) => [...String(n).padStart(len, "0")].forEach((d, k) => { for (let i = 0; i < 15; i++) if (DIG[d][i] === "1") px(x + k * 4 + i % 3, y + (i / 3 | 0), 1, 1, c); });

  /* a single pixel, for the busiest loops; c is a number from css() */
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) g.buf[y * W + x] = c; };
  /* dithered vertical blend, written straight to pixels */
  function sky(a, b, y0 = 0, y1 = H, steps = 6) {
    const cols = Array.from({ length: steps + 1 }, (_, i) => css(mix(a, b, i / steps)));
    const buf = g.buf; for (let y = y0; y < y1; y++) { const f = (y - y0) / (y1 - y0) * steps, k = Math.floor(f), r = f - k, o = y * W;
      px(0, y, W, 1, cols[k]); if (y < 0 || y >= H) continue; const c = cols[Math.min(steps, k + 1)];
      for (let i = 0; i < 4; i++) if (BAYER[(y & 3) * 4 + i] < r) for (let x = i; x < W; x += 4) buf[o + x] = c; }
  }
  const stars = (n, h, drift, c = C[6]) => { for (let i = 0; i < n; i++) { const tw = hash(i + Math.floor(V.t * 1.5 + hash(i) * 9) * 7); if (tw > .25) px(mod(hash(i) * W - drift * (.3 + hash(i + 50)), W), hash(i + 99) * h, 1, 1, i % 4 ? css(mix(pal[0], pal[6], .55)) : c); } };
  const spark = (x, y, n, c, sp = 22) => { for (let i = 0; i < n; i++) { const a = R() * 6.28; P.push({ x, y, vx: Math.cos(a) * sp * R(), vy: Math.sin(a) * sp * R(), life: .7, c, s: 1 }); } };
  const pitchY = m => clamp(H * .7 - (m - 58) / 30 * H * .55, 5, H * .75);

  /* ---------- landmarks: one per influence, x = centre, y = ground ---------- */
  const LAND = {
    base(x, y) { px(x - 9, y - 10, 18, 10, C[4]); for (let i = 0; i < 6; i++) px(x - 11 + i * 2, y - 11 - i, 22 - i * 4, 1, C[4]); px(x + 5, y - 19, 3, 6, C[4]); px(x - 5, y - 7, 4, 4, V.snare > .4 ? C[6] : C[5]); for (let i = 0; i < 4; i++) px(x + 6 + Math.sin(V.t + i) * 2, y - 22 - i * 4, 2 + (i > 1), 2, C[2]); },
    asian(x, y) { let w = 13; for (let i = 0; i < 4; i++) { const yy = y - i * 11; px(x - w * .6, yy - 8, w * 1.2, 8, C[3]); for (let k = -1; k <= 1; k++) px(x + k * w * .35 - 1, yy - 6, 2, 4, i * .22 < V.bands[2 + i * 3] ? C[5] : C[4]); px(x - w - 2, yy - 10, w * 2 + 5, 2, C[4]); px(x - w - 3, yy - 11, 2, 1, C[4]); px(x + w + 2, yy - 11, 2, 1, C[4]); px(x - w + 2, yy - 12, w * 2 - 3, 2, C[4]); w -= 2.4; } px(x, y - 52, 1, 8, C[4]); },
    african(x, y) { px(x - 2, y - 22, 4, 22, C[4]); px(x - 3, y - 3, 7, 3, C[4]); for (let i = 0; i < 9; i++) { px(x - 2 - i, y - 21 - i, 2, 2, C[4]); px(x + 1 + i, y - 20 - i, 2, 2, C[4]); } const s = Math.round(Math.sin(V.t * .8)); disc(x - 9 + s, y - 32, 12, C[4], .28); disc(x + 9 + s, y - 34, 14, C[4], .26); disc(x + s, y - 38, 13, C[3], .25);
      const gx = x + 26, n = V.kick > .4 ? 1 : 0; px(gx - 5, y - 13, 9, 5, C[3]); for (const l of [-5, -2, 1, 3]) px(gx + l, y - 9, 1, 9, C[3]); for (let i = 0; i < 12; i++) px(gx + 3 + i * .4, y - 13 - i - n, 2, 2, C[3]); px(gx + 7, y - 26 - n, 5, 2, C[3]); px(gx + 8, y - 28 - n, 1, 2, C[3]); },
    native(x, y) { for (const [o, w, h] of [[-14, 11, 34], [12, 17, 25]]) { for (let j = 0; j < h; j++) { const e = j < h * .55 ? 0 : (j - h * .55) * .75; px(x + o - w - e, y - h + j, (w + e) * 2, 1, j % 9 < 2 ? C[2] : C[3]); px(x + o + w * .3 + e * .5, y - h + j, w * .7 + e * .5, 1, C[4]); } }
      for (const o of [-34, 38, 46]) for (let j = 0; j < 14; j++) px(x + o - (j % 5) * .7 - j * .15, y - 15 + j, (j % 5) * 1.4 + j * .3 + 1, 1, C[4]); },
    chip(x, y) { for (let i = 0; i < 5; i++) { const b = i === 2, yy = y - 26 - (b ? V.kick * 4 : 0); px(x - 22 + i * 9, yy, 8, 8, b ? C[5] : C[3]); px(x - 21 + i * 9, yy + 1, 6, 1, C[6]); if (b) { px(x - 2, yy + 2, 3, 1, C[4]); px(x, yy + 3, 1, 2, C[4]); px(x, yy + 6, 1, 1, C[4]); } } px(x + 28, y - 16, 14, 16, css(mix(pal[5], pal[4], .35))); px(x + 26, y - 18, 18, 6, C[5]); px(x + 29, y - 16, 2, 16, C[6]); if (V.snare > .3) disc(x - 0, y - 38, 3, C[5]); },
    mideast(x, y) { px(x - 18, y - 15, 36, 15, C[3]); for (const o of [-11, 0, 11]) { px(x + o - 2, y - 8, 5, 8, C[4]); px(x + o - 1, y - 10, 3, 2, C[4]); } disc(x, y - 18, 10, C[5]); px(x - 11, y - 16, 23, 3, C[3]); px(x, y - 34, 1, 7, C[6]); for (const o of [-24, 24]) { px(x + o - 2, y - 38, 5, 38, C[3]); px(x + o - 4, y - 30, 9, 2, C[4]); disc(x + o, y - 39, 3, C[5]); px(x + o, y - 47, 1, 5, C[6]); px(x + o, y - 36, 1, 4, V.snare > .4 ? C[6] : C[4]); } },
    celtic(x, y) { disc(x, y + 6, 40, C[3], .3); for (const [o, h, w] of [[-26, 12, 5], [-14, 18, 6], [2, 19, 6], [17, 15, 5], [27, 9, 6]]) { px(x + o, y - h - 3, w, h, C[4]); px(x + o, y - h - 3, 1, h - 1, C[2]); } px(x - 16, y - 24, 26, 4, C[4]); px(x - 16, y - 24, 26, 1, C[2]); if (V.low > .3) px(x - 6, y - 14, 6, 11, css(mix(pal[3], pal[5], V.low * .7))); },
    indian(x, y) { for (const [o, w, h] of [[-19, 7, 24], [19, 7, 24], [0, 12, 44]]) { for (let j = 0; j < h; j++) { const e = w * Math.sqrt(j / h); px(x + o - e, y - h + j, e * 2 + 1, 1, j % 5 === 0 ? C[2] : C[3]); px(x + o + e * .4, y - h + j, e * .6 + 1, 1, C[4]); } disc(x + o, y - h - 2, 2, C[5]); } px(x - 3, y - 10, 7, 10, C[4]); px(x - 1, y - 6, 3, 6, C[5]); px(x - 30, y - 3, 60, 3, C[4]); },
    anime(x, y) { /* a fairground wheel and a cherry tree */
      const cy = y - 31, r = 22; for (let j = 0; j < 31; j++) { px(x - j * .4, cy + j, 2, 1, C[3]); px(x + j * .4, cy + j, 2, 1, C[3]); }
      ring(x, cy, r, C[6]); ring(x, cy, r - 3, C[3]);
      for (let i = 0; i < 8; i++) { const a = i * .7854 + V.go * .3, ux = Math.cos(a), uy = Math.sin(a); for (let k = 3; k < r; k += 1) px(x + ux * k, cy + uy * k, 1, 1, C[3]); const qx = Math.round(x + ux * r), qy = Math.round(cy + uy * r), c = ["#ff6fae", "#ffe04a", "#4fd8ff", "#8dee7a"][i % 4]; px(qx - 2, qy, 5, 4, c); px(qx - 2, qy - 1, 5, 1, C[6]); px(qx - 1, qy + 1, 3, 1, V.snare > .4 ? "#fffdf4" : C[4]); }
      disc(x, cy, 3 + V.kick * 1.5, C[5]); px(x - 14, y - 2, 30, 2, C[4]);
      px(x + 43, y - 17, 3, 17, C[4]); for (let k = 0; k < 7; k++) { px(x + 43 - k, y - 13 - k, 2, 1, C[4]); px(x + 46 + k, y - 15 - k, 2, 1, C[4]); }
      for (const [dx, dy, q, c] of [[-8, -23, 8, "#ff8cc3"], [10, -25, 9, "#ff8cc3"], [1, -31, 10, "#ffb3d9"], [-3, -26, 6, "#ffd0ea"], [11, -29, 4, "#ffd0ea"]]) disc(x + 44 + dx, y + dy + V.low, q, c, .8);
      for (let i = 0; i < 6; i++) { const u = mod(V.t * .22 + hash(i + 3), 1); px(x + 32 + hash(i) * 28 - u * 14 + Math.sin(V.t * 2 + i) * 2, y - 22 + u * 22, 2, 1, i % 2 ? "#ffd0ea" : "#ff8cc3"); } },
    classical(x, y) { /* a concert hall, and a grand piano by candlelight */
      for (let j = 0; j < 11; j++) px(x - 24 + j * 2, y - 26 - j, 48 - j * 4, 1, j ? C[3] : C[6]); px(x - 24, y - 26, 48, 3, C[2]); px(x - 21, y - 23, 42, 20, C[4]);
      for (let i = 0; i < 6; i++) { px(x - 21 + i * 8, y - 23, 4, 20, C[2]); px(x - 21 + i * 8, y - 23, 1, 20, C[6]); } for (const k of [-15, 1, 9]) px(x + k, y - 14, 3, 7, V.low > .4 ? C[6] : C[5]); px(x - 24, y - 3, 48, 1, C[6]); px(x - 26, y - 2, 52, 2, C[2]); disc(x, y - 30, 2, C[5]);
      const p = x + 34; for (let i = 0; i < 17; i++) px(p + 4 + i * .75, y - 13 - i * .75, 13 - i * .7, 1, C[4]); px(p, y - 12, 23, 5, C[4]); px(p, y - 12, 23, 1, C[3]); px(p - 3, y - 9, 6, 2, C[6]); for (let k = 0; k < 3; k++) px(p - 2 + k * 2, y - 9, 1, 1, C[4]); for (const k of [1, 11, 20]) px(p + k, y - 7, 1, 7, C[4]); px(p - 9, y - 5, 5, 1, C[4]); px(p - 8, y - 4, 1, 4, C[4]); px(p - 5, y - 4, 1, 4, C[4]);
      px(p + 1, y - 16, 1, 4, C[6]); px(p + 1, y - 18 - (V.t * 6 & 1), 1, 2, C[5]); },
    cuban(x, y) { /* painted old-town houses and a finned car */
      [[-32, 17, 31, "#ff8a6b"], [-15, 19, 38, "#4fc9c0"], [4, 16, 28, "#ffd166"]].forEach(([o, w, h, c], n) => { const b = css(mix(rgb(c), pal[3], .28)), d = css(mix(rgb(c), pal[4], .6)); px(x + o, y - h, w, h, b); px(x + o - 1, y - h - 1, w + 2, 2, C[6]); px(x + o, y - 14, w, 1, C[6]);
        for (let k = 0; k < 2; k++) { const qx = x + o + 3 + k * 8; px(qx, y - 9, 4, 9, d); px(qx + 1, y - 10, 2, 1, d); for (let f = y - h + 5; f < y - 17; f += 11) { px(qx, f, 4, 7, (n + k) % 2 && V.snare > .4 ? C[6] : d); px(qx - 1, f + 7, 6, 1, C[6]); } } });
      const u = V.kick > .6 ? 1 : 0, cx = x + 29; px(cx, y - 7 - u, 27, 4, C[5]); px(cx + 7, y - 11 - u, 12, 4, C[5]); px(cx + 8, y - 10 - u, 4, 3, C[4]); px(cx + 13, y - 10 - u, 5, 3, C[4]); px(cx - 1, y - 9 - u, 3, 2, C[5]); px(cx, y - 5 - u, 27, 1, C[6]); px(cx + 26, y - 6 - u, 1, 1, "#fff"); for (const k of [6, 21]) { disc(cx + k, y - 2, 2, C[4]); px(cx + k, y - 2, 1, 1, C[6]); }
      const s = Math.round(Math.sin(V.beat * 1.57)); for (let i = 0; i < 30; i++) px(x + 24 + Math.sin(i / 13) * 3, y - i, 2, 1, C[4]); for (const [dx, dy] of [[-1, .4], [-1, -.2], [1, .4], [1, -.2], [-.4, -.7], [.5, -.7]]) for (let k = 0; k < 9; k++) px(x + 27 + dx * k + s * k / 9, y - 31 + dy * k + k * k * .07, 2, 1, C[4]); },
    balkan(x, y) { /* a domed church beside an old stone bridge */
      px(x - 26, y - 17, 28, 17, C[6]); px(x - 26, y - 18, 28, 2, C[3]); for (const k of [-22, -7]) { px(x + k, y - 12, 4, 7, C[4]); px(x + k + 1, y - 13, 2, 1, C[4]); } px(x - 15, y - 9, 6, 9, C[3]); px(x - 14, y - 10, 4, 1, C[3]);
      const dome = (dx, by, r) => { px(x + dx - r + 1, by, r * 2 - 1, 7, C[6]); px(x + dx - 1, by + 2, 2, 4, C[4]); px(x + dx - r, by, r * 2 + 1, 1, C[3]); for (let j = 0; j < r * 2.4; j++) { const q = j / (r * 2.4), w = q < .55 ? r * (.75 + Math.sin(q / .55 * 3.14) * .4) : r * .95 * (1 - (q - .55) / .45) ** 1.5; px(x + dx - w, by - 1 - j, w * 2 + 1, 1, C[5]); px(x + dx - w, by - 1 - j, Math.max(1, w * .5), 1, C[1]); } px(x + dx, by - r * 2.4 - 6, 1, 6, C[6]); px(x + dx - 1, by - r * 2.4 - 4, 3, 1, C[6]); };
      dome(-21, y - 24, 4); dome(-3, y - 24, 4); dome(-12, y - 27 - Math.round(V.kick), 6);
      for (let i = 0; i < 46; i++) { const q = i / 45 * 2 - 1, top = 17 - q * q * 11, hole = Math.abs(q) < .62 ? Math.sqrt(1 - (q / .62) ** 2) * 13 : 0; px(x + 10 + i, y - top, 1, top - hole, i % 7 < 1 ? C[4] : C[3]); px(x + 10 + i, y - top, 1, 1, C[2]); } },
    synthwave(x, y) { /* wireframe peaks under neon */
      for (const [o, h, q] of [[-16, 34, .72], [10, 25, .8], [-34, 19, .8]]) { for (let j = 0; j < h; j++) { const w = j * q; px(x + o - w, y - h + j, w * 2 + 1, 1, C[4]); px(x + o - w, y - h + j, 1, 1, C[5]); px(x + o + w, y - h + j, 1, 1, C[5]); px(x + o + (j % 8 < 4 ? j % 8 : 8 - j % 8) - 2 + w * .15, y - h + j, 1, 1, C[2]); if (j % 8 === 7) px(x + o - w, y - h + j, w * 2, 1, C[3]); } }
      const on = V.snare > .3 ? C[6] : C[1]; px(x + 40, y - 20, 1, 20, C[4]); for (let j = 0; j < 13; j++) { px(x + 40 - j * .6, y - 34 + j, 1, 1, on); px(x + 40 + j * .6, y - 34 + j, 1, 1, on); } px(x + 32, y - 21, 17, 1, on); disc(x + 40, y - 25, 2, C[5]); },
    reggae(x, y) { /* a beach sound system */
      for (const [o, h] of [[-15, 38], [15, 38]]) { px(x + o - 9, y - h, 18, h, C[4]); px(x + o - 9, y - h, 18, 1, C[2]); disc(x + o, y - 9, 6 + V.kick * 1.5, C[3]); disc(x + o, y - 9, 3 + V.kick, C[5]); disc(x + o, y - 23, 4 + V.low, C[3]); disc(x + o, y - 23, 2, C[6]); for (const k of [-5, 0, 5]) px(x + o + k - 1, y - 34, 2, 3, V.hat > .3 ? C[6] : C[2]); }
      px(x - 5, y - 13, 10, 13, C[3]); px(x - 6, y - 15, 12, 2, C[2]); px(x - 4, y - 17, 3, 1, C[6]); px(x + 1, y - 17, 3, 1, C[6]);
      for (let i = 0; i < 9; i++) px(x - 14 + i * 3.5, y - 43 + Math.sin(i / 8 * 3.14) * 4, 2, 3, [C[5], C[1], C[2]][i % 3]); const s = Math.round(Math.sin(V.beat * 1.57)); for (let i = 0; i < 26; i++) px(x + 34 + Math.sin(i / 15) * 5, y - i, 2, 1, C[4]); for (const [dx, dy] of [[-1, .4], [-1, -.2], [1, .4], [1, -.2], [-.4, -.7], [.5, -.7]]) for (let k = 0; k < 10; k++) px(x + 39 + dx * k + s * k / 10, y - 27 + dy * k + k * k * .07, 2, 1, C[4]); },
    blues(x, y) { /* a shack at the crossroads, with its water tower */
      px(x - 16, y - 14, 30, 14, C[3]); for (let i = 0; i < 7; i++) px(x - 19 + i * 2.4, y - 15 - i, 36 - i * 4.8, 1, C[4]); px(x - 20, y - 13, 1, 13, C[4]); px(x - 21, y - 2, 40, 2, C[4]); px(x - 11, y - 10, 6, 6, V.snare > .4 ? C[6] : C[5]); px(x - 8, y - 10, 1, 6, C[4]); px(x + 3, y - 11, 6, 9, C[4]); px(x + 8, y - 24, 3, 6, C[4]);
      for (const k of [-8, 8]) for (let j = 0; j < 27; j++) px(x + 36 + k * (.55 + j / 60), y - 27 + j, 1, 1, C[4]); px(x + 29, y - 15, 14, 1, C[4]); px(x + 28, y - 39, 16, 12, C[4]); px(x + 28, y - 34, 16, 1, C[2]); for (let i = 0; i < 5; i++) px(x + 28 + i * 1.7, y - 40 - i, 16 - i * 3.4, 1, C[3]);
      px(x - 34, y - 21, 2, 21, C[4]); px(x - 41, y - 20, 14, 3, C[6]); px(x - 38, y - 15, 13, 3, C[2]); },
    jazz(x, y) { for (let i = 0; i < 7; i++) { const h = 18 + hash(i + 3) * 32, bx = x - 32 + i * 9; px(bx, y - h, 9, h, i % 2 ? C[3] : C[4]); for (let a = 0; a < 3; a++) for (let b = 0; b < h / 5 - 1; b++) if (hash(i * 31 + a * 7 + b + Math.floor(V.beat / 4) * .01) > .5) px(bx + 1 + a * 3, y - h + 3 + b * 5, 1, 2, b / (h / 5) > 1 - V.bands[i * 2 + 2] ? C[5] : C[2]); } px(x + 1, y - 56, 1, 12, C[4]); },
  };

  /* ---------- scenes: { step?, draw, note? } ---------- */
  const infAt = i => V.infs.length ? V.infs[mod(i, V.infs.length)] : "base";
  const ridge = (sx, base, amp, c, k, eq) => { for (let x = 0; x < W; x += 2) { const u = (x + sx) / 23 * k; const n = Math.sin(u) * .5 + Math.sin(u * 2.3 + 1) * .3 + Math.sin(u * .6 + 4) * .5; const h = amp * (.7 + n * .5) + (eq ? V.bands[Math.floor(x / W * 20)] * eq : 0); px(x, base - h, 2, H, c); } };

  /* light that fades out in dots; k: strength at the centre */
  const glow = (x, y, r, c, k = .6, sy = 1) => { g.fillStyle = c; x = Math.round(x); y = Math.round(y); const n = Math.ceil(r), m = Math.ceil(r * sy); for (let j = -m; j <= m; j++) for (let i = -n; i <= n; i++) { const q = Math.sqrt((i / r) ** 2 + (j / (r * sy)) ** 2); if (q < 1 && BAYER[mod(y + j, 4) * 4 + mod(x + i, 4)] < (1 - q) * k * 1.6) g.fillRect(x + i, y + j, 1, 1); } };
  /* water below hz reflects what is drawn above it */
  const mirror = (hz, deep, amp) => { const src = g.getImageData(0, 0, W, hz), im = g.createImageData(W, H - hz), d = im.data, s = src.data; for (let y = 0; y < H - hz; y++) { const f = y / (H - hz), sh = Math.round(Math.sin(y * .9 + V.t * 1.6) * amp * (.6 + f * 1.8 + V.low * 1.5)), yy = Math.max(0, hz - 1 - y); for (let x = 0; x < W; x++) { const q = (y * W + x) * 4, p = (yy * W + clamp(x + sh, 0, W - 1)) * 4; for (let k = 0; k < 3; k++) d[q + k] = s[p + k] * (.72 - f * .2) + deep[k] * (.28 + f * .2); d[q + 3] = 255; } } g.putImageData(im, 0, hz); };

  const SCENES = {
    journey: { name: "Journey",
      draw() {
        const gy = Math.round(H * .82), sx = V.go * 13;
        sky(pal[0], pal[1], 0, gy); stars(26, H * .35, V.go);
        disc(W * .72, H * .4, H * .15 + V.low * 3, css(mix(pal[1], pal[6], .4))); disc(W * .72, H * .4, H * .115 + V.low * 2, C[6]);
        for (let i = 0; i < 5; i++) { const cx = mod(hash(i) * 260 - V.go * (2 + i * .6), W + 60) - 30, cy = 8 + hash(i + 5) * H * .3; px(cx, cy, 22, 2, css(mix(pal[1], pal[6], .35))); px(cx + 4, cy - 2, 12, 2, css(mix(pal[1], pal[6], .35))); }
        ridge(sx * .22, gy - 5, 11, C[2], 1, 13);
        const gap = 96, off = sx * .6, i0 = Math.floor(off / gap) - 1;
        for (let i = i0; i < i0 + W / gap + 3; i++) LAND[infAt(i)](Math.round(i * gap - off + 20), gy);
        px(0, gy, W, H, C[4]);
        for (let x = 0; x < W + 10; x += 5) { const u = Math.floor((x + sx) / 5); px(x - mod(sx, 5), gy - (hash(u) * 3 | 0), 1, 3, C[4]); if (hash(u + 8) > .7) px(x - mod(sx, 5), gy + 4 + hash(u) * 9, 3, 1, C[3]); }
        const fr = V.playing ? Math.floor(V.beat * 2) % 2 : 0, cx = Math.round(W * .24), cy = gy - 6 - (V.kick > .6 ? 1 : 0);
        px(cx, gy + 3, 13, 1, C[0]); bits(CAT[fr], cx, cy, { d: C[6], o: C[5] });
      },
      note(e) { P.push({ x: W * .24 + 12, y: H * .72, vx: 5 + R() * 9, vy: -(H * .72 - pitchY(e.midi)) / 1.5, life: 2.2, c: css(PRGB[e.inf][5]), spr: NOTE_SPR[R() * 2 | 0] }); } },

    adventure: { name: "Adventure", land: null, x: 0, last: 0, fun: 0,
      draw() {
        const gy = Math.round(H * .8), home = Math.round(W * (W > 130 ? .24 : .12)), GAP = 150;
        const step = Math.max(0, V.go - this.last); this.last = V.go;
        /* a little teasing every 20 beats, taking turns: a nose boop, a bark, and a sheep that answers back */
        this.fun += ((V.playing ? 1 : 0) - this.fun) * Math.min(1, V.dt * 6);
        const gag = Math.floor(V.beat / 20) % 3, q = this.fun > .3 ? V.beat % 20 - 9 : -9, ramp = (a, b) => { const u = clamp((q - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, hop = (a, h, d = 1) => q > a && q < a + d ? Math.sin((q - a) / d * 3.1416) * h : 0;
        const creep = [ramp(0, 3) * 7 - ramp(3.2, 5) * 11 + ramp(6, 9) * 4, ramp(1, 2) * 3 - ramp(4, 7) * 3, ramp(0, 3) * 6 - ramp(4, 4.5) * 14 + ramp(6, 9) * 8][gag] * this.fun, dx = Math.round(home + creep), mid = dx + 10;
        const woof = gag === 1 && ((q > 2 && q < 2.4) || (q > 3 && q < 3.4)), eek = i => gag === 0 ? 3 + i * .45 : gag === 1 ? 2.1 + i * .3 : 99;
        const bubble = (x, y, mark) => { x = clamp(Math.round(x), 1, W - 10); y = Math.round(y); px(x + 1, y, 7, 9, "#fffaf0"); px(x, y + 1, 9, 7, "#fffaf0"); px(x + 3, y + 9, 2, 2, "#fffaf0"); if (mark === "!") { px(x + 4, y + 2, 1, 3, "#d8433b"); px(x + 4, y + 6, 1, 1, "#d8433b"); } else for (let k = 0; k < 3; k++) px(x + 2 + k * 2, y + 4, 1, 1, "#3a3248"); };
        /* obstacles sit every GAP pixels; anyone near one is in the air */
        const near = x => mod(x + this.x + GAP / 2, GAP) - GAP / 2, up = (x, r, h) => { const d = near(x); return Math.abs(d) < r ? Math.cos(d / r * 1.5708) * h : 0; };
        const busy = Math.abs(near(mid)) < 23, moving = V.playing || busy; if (moving) this.x += step * 27 * (V.playing ? 1 : 8);
        const sx = this.x, hill = x => gy + Math.round(Math.sin((x + sx) / 37) * 2.4 + Math.sin((x + sx) / 83) * 2);
        const air = mix(pal[1], [255, 255, 255], .12), grass = mix(pal[3], [64, 128, 78], .5), turf = mix(pal[4], [30, 66, 48], .5);
        sky(mix(pal[0], [70, 130, 180], .3), air, 0, gy); disc(W * .74, H * .27, H * .09 + V.low * 3, css(mix(air, pal[6], .5))); disc(W * .74, H * .27, H * .065 + V.low * 2, C[6]);
        /* towering clouds and snowy peaks, painted once per size and palette and then scrolled */
        const key = [W, H, ...pal.flat().map(Math.round)].join(); if (!this.land || this.land.W !== W || this.land.H !== H || (this.land.key !== key && Math.abs(V.t - this.land.at) > .4)) { /* while colours fade, repaint only now and then */
          const keep = g.buf.slice(), white = [250, 252, 255], shade = mix(mix(pal[2], [112, 136, 206], .7), air, .12), clouds = [], ranges = [];
          for (const [k, s] of [[.82, 3], [.56, 41]]) { const b = [], w = Math.round(92 * k), h = Math.round(58 * k), cx = w >> 1, cy = h - Math.round(10 * k); for (let l = 0; l < 4; l++) for (let i = 0; i < 9 - l * 2; i++) { const n = 9 - l * 2, u = (i / (n - 1) - .5) * 2; b.push([cx + (u * (32 - l * 8) + (hash(i + l * 9 + s) - .5) * 7) * k, cy - (l * 9 + (1 - u * u) * 5 + hash(i + l * 9 + s + 50) * 4) * k, (5 + hash(i + l * 9 + s + 20) * 4 + (1 - u * u) * 2) * k]); }
            const top = Math.min(...b.map(q => q[1])), foot = css(mix(shade, air, .55)), half = css(mix(mix(shade, air, .7), white, .35)), lit = css(mix(air, white, .82)); g.buf.fill(0); b.sort((a, c) => a[1] - c[1]); for (const [x, y, r] of b) { const f = (y - top) / Math.max(1, cy - top); disc(x, y, r, f > .7 ? foot : half); disc(x + r * .2, y - r * .25, r * .74, f > .85 ? half : lit); }
            const img = new Uint32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < Math.min(w, W); x++) img[y * w + x] = g.buf[y * W + x]; clouds.push({ w, h, img }); }
          g.buf.set(keep);
          for (const [P, peaks, d, sl, s] of [[300, [[20, .4], [84, .34], [148, .44], [214, .35], [262, .37]], .52, .78, 3], [360, [[50, .5], [128, .3], [226, .44], [306, .29]], .16, .92, 11]]) {
            const wave = (x, n, k) => { const u = x / P * n, i = Math.floor(u), f = u - i, q = f * f * (3 - 2 * f); return hash(mod(i, n) + k) * (1 - q) + hash(mod(i + 1, n) + k) * q; }, line = (x, k) => { const i = Math.floor(x), f = x - i, q = f * f * (3 - 2 * f); return hash(i + k) * (1 - q) + hash(i + 1 + k) * q; };
            const stone = mix(pal[2], [104, 118, 150], .55), snow = [mix(white, [255, 238, 214], .5), mix(white, shade, .28), mix(shade, white, .22), mix(shade, [64, 78, 140], .3)], rock = [mix(stone, [255, 236, 206], .28), mix(stone, [255, 236, 206], .1), mix(stone, [52, 62, 112], .3), mix(stone, [44, 52, 100], .48)], tone = [snow, rock].map(f => f.map(c => css(mix(c, air, d)))), haze = css(mix(air, white, .2));
            const img = new Uint32Array(P * gy), tall = W > 130 ? 1 : .72; for (let x = 0; x < P; x++) { let top = 1e9, side = 0, h0 = 0; for (const [q, h] of peaks) { const dx = mod(x - q + P / 2, P) - P / 2, y = gy - h * H * tall + Math.abs(dx) * sl * (1 - Math.min(.35, Math.abs(dx) / 160)) + (wave(x, Math.round(P * .28), s) - .5) * Math.min(7, Math.abs(dx) * .6); if (y < top) { top = y; side = -dx; h0 = h * H * tall; } }
              for (let y = Math.max(0, Math.round(top)); y < gy; y++) { const e = y - top, edge = side - (line(y * .22, s + 9) - .5) * Math.min(18, e * .8), rib = line(side / (e + 14) * 11 + line(y * .16, s + 5) * 1.4, s + 40) + line(y * .12 + wave(x, 48, s + 80) * 3, s + 80) * .6, cap = y - (gy - h0) < h0 * .42 + (wave(x, Math.round(P * .22), s + 60) - .5) * 13 + (rib > .9 ? -4 : 3) ? 0 : 1; const k = edge > 0 ? (rib > 1.02 && e > 4 ? 3 : 2) : rib > 1.12 && e > 6 ? 2 : rib > .86 ? 1 : 0; img[y * P + x] = BAYER[(y & 3) * 4 + (x & 3)] < (y - gy + 30) / 30 * .62 ? haze : tone[cap][k]; } }
            ranges.push({ P, img, y0: Math.floor(img.findIndex(c => c) / P) }); }
          this.land = { key, W, H, at: V.t, clouds, ranges }; }
        for (const [q, h, w] of [[.1, .12, 22], [.5, .17, 28], [.9, .09, 18]]) { const x = mod(W * q - V.go * 1.1, W + 40) - 30, c = css(mix(air, [255, 255, 255], .35)); px(x, H * h, w, 1, c); px(x + 5, H * h + 2, w * .7, 1, c); }
        [[1, .55, .3, 1.4], [0, .5, .02, 2.2], [1, .42, .72, 1.8]].forEach(([k, base, at, v]) => { const { w, h, img } = this.land.clouds[k], span = Math.max(W, 150) + w, x0 = Math.round(mod(at * span - V.go * v, span) - w), y0 = Math.round(H * base) - h; for (let y = Math.max(0, -y0); y < h; y++) for (let x = Math.max(0, -x0); x < w && x + x0 < W; x++) { const c = img[y * w + x]; if (c) g.buf[(y + y0) * W + x + x0] = c; } });
        const out = g.buf; this.land.ranges.forEach(({ P, img, y0 }, l) => { const off = mod(Math.floor(sx * (.04 + l * .06)), P); for (let y = y0; y < gy; y++) { const row = y * P, to = y * W; for (let x = 0, u = off; x < W; x++) { const c = img[row + u]; if (c) out[to + x] = c; if (++u === P) u = 0; } } });
        /* pine forest */
        for (let l = 0; l < 2; l++) { const gp = 9 + l * 5, off = sx * (.2 + l * .16), c = css(mix(grass, l ? turf : air, l ? .45 : .35)), sun = css(mix(mix(grass, l ? turf : air, l ? .3 : .4), [255, 240, 190], .16)); for (let i = Math.floor(off / gp) - 1; i < (off + W) / gp + 2; i++) { const x = i * gp - off + hash(i + l * 9) * 5, h = 13 + l * 5 + hash(i + l * 60) * 11; for (let j = 0; j < h; j++) { const w = (j % 6) * .4 + j * .17; px(x - w, gy - h + j, w * 2 + 1, 1, c); if (j % 6 > 2) px(x + w * .35, gy - h + j, w * .65 + 1, 1, sun); } } }
        const gap = 128, off = sx * .6; for (let i = Math.floor(off / gap) - 1; i < (off + W) / gap + 1; i++) LAND[infAt(i)](Math.round(i * gap - off + 90), gy + 2);
        /* the trail */
        const G1 = css(grass), G2 = css(turf), dirt = css(mix(turf, [190, 140, 90], .45)), deep = css(mix(turf, [0, 0, 0], .25));
        for (let x = 0; x < W; x++) { const y = hill(x), u = Math.floor(x + sx); px(x, y, 1, H, deep); px(x, y, 1, 2, G1); px(x, y + 2, 1, 5, dirt); px(x, y + 7, 1, 2, G2); if (hash(u) > .72) px(x, y - 1 - (hash(u + 3) * 2 | 0), 1, 3, G1); if (hash(u + 5) > .93) px(x, y + 4, 2, 1, G2); if (hash(u + 11) > .97) { px(x, y - 4, 1, 4, G1); px(x - 1, y - 5, 3, 1, hash(u) > .5 ? C[5] : C[6]); px(x, y - 6, 1, 3, hash(u) > .5 ? C[5] : C[6]); } if (hash(u + 21) > .9) px(x, y + 11 + hash(u + 2) * 12, 3, 1, G2); }
        for (let i = Math.floor((sx - 20) / GAP); i <= (sx + W + 20) / GAP; i++) { const x = Math.round(i * GAP - sx), y = hill(x), k = mod(i, 3);
          if (k === 0) { px(x - 8, y - 4, 16, 6, "#7a4a2c"); px(x - 8, y - 4, 16, 1, "#a8703f"); px(x - 4, y - 1, 7, 1, "#5a3420"); disc(x + 8, y - 1, 3, "#d9a56a"); px(x + 8, y - 1, 1, 1, "#7a4a2c"); px(x - 5, y - 6, 1, 2, G1); }
          else if (k === 1) { const wt = css(mix(pal[1], [90, 180, 220], .65)); px(x - 11, y - 1, 22, 10, wt); for (let q = 0; q < 4; q++) px(x - 9 + mod(q * 6 + V.t * 9, 17), y + 1 + q * 2, 4, 1, "#eafaff"); }
          else { disc(x, y, 7, "#6d7488", .75); disc(x - 1, y - 1, 5, "#98a0b3", .7); px(x - 4, y - 4, 4, 1, G1); } }
        /* the flock */
        for (let i = 0; i < 3; i++) {
          const t0 = eek(i), scared = q > t0 && q < t0 + 1.3, scoot = (ramp(t0, t0 + .7) - ramp(t0 + 3, t0 + 6.5)) * [9, 7, 4][i] * this.fun, back = i === 0 && ((gag === 2 && q > 1 && q < 6.5) || (gag === 0 && q > 5.5 && q < 8));
          const x = Math.round(home + 34 + i * 17 + Math.sin(V.t * .8 + i * 2) * 2 + scoot) + (scared ? Math.floor(V.t * 22) % 2 : 0), baa = i === 0 && gag === 2 && q > 4 && q < 5;
          const u = Math.max(up(x, 17, 13), hop(t0, 12 - i * 2), V.playing && !back ? (i % 2 ? V.snare : V.kick) * 3 : 0), y = Math.round(hill(x) - 10 - u), f = scared ? 2 : moving ? Math.floor(V.beat * 4 + i) % 2 : 0, wool = "#f4efe2", dim = "#cfc6bd", face = "#3a3248";
          const sp = (a, b, w, h, c) => px(back ? x - a - w + 1 : x + a, y + b, w, h, c);
          for (const [a, d] of [[-3, -1], [-1, 1], [2, -1], [4, 1]]) sp(a + d * f, 7, 1, scared ? 3 : 4, face);
          sp(-5, 1, 11, 6, wool); sp(-4, 0, 3, 1, wool); sp(0, 0, 4, 1, wool); sp(-6, 2, 1, 3, wool); sp(-4, 7, 9, 1, dim); sp(-3, 4, 2, 1, dim); sp(1, 3, 2, 1, dim);
          if (scared) for (const [a, b] of [[-6, 0], [-3, -2], [1, -2], [-7, 4]]) sp(a, b, 1, 2, wool); /* wool stands on end */
          const hy = scared ? -2 : baa ? -1 : 0; sp(5, hy, 4, 4, face); sp(4, hy, 1, 1, face); sp(scared ? 6 : 7, hy + 1, scared ? 2 : 1, scared ? 2 : 1, "#fff"); if (baa || scared) sp(7, hy + 3, 2, 1, "#ff7f93");
          if (scared && q < t0 + .15 && P.length < 90) for (let k = 0; k < 2; k++) P.push({ x: x - 4 + k * 3, y, vx: -6 + R() * 4, vy: -9 - R() * 6, life: 1.1, c: wool, s: 2 });
          if (scared && i === 0) bubble(x + 1, y - 14, "!"); if (i === 0 && ((gag === 0 && q > 6 && q < 8) || (gag === 2 && q > 2 && q < 3.6))) bubble(x - 3, y - 25, "...");
          if (baa) for (let k = 0; k < 3; k++) px(x - 12 - k * 2, y - 1 - k, 1, 4 + k * 2, "#fffaf0");
        }
        /* the blue merle */
        const D = { b: "#8796b3", l: "#b4c0d6", k: "#2b2d42", w: "#fbf6ea", c: "#c8743a", e: "#7fe0ff", n: "#16161f", p: "#ff7f93", r: C[5] };
        /* fluffy tail from its root (x, y) backwards; lift is how far the tip rises */
        const tail = (x, y, lift) => { for (let k = 0; k < 7; k++) { const h = [2, 3, 3, 3, 3, 2, 2][k], ty = Math.round(y - lift * (k / 6) ** 1.4); px(x - k, ty, 1, h, k > 4 ? D.w : k === 2 || k === 3 ? D.k : D.b); if (k < 5) px(x - k, ty + h - 1, 1, 1, D.l); } };
        if (!moving) { const y = hill(mid) - 15, wag = Math.floor(V.t * 5) % 2; bits(DOG[1], dx + 2, y, D); tail(dx + 4, y + 12, 2 + wag * 2); if (Math.floor(V.t * 3) % 2) px(dx + 16, y + 7, 2, 1, D.p); }
        else {
          const u = Math.max(up(mid, 23, 15), gag === 2 ? hop(4.1, 11, 1.1) : 0, gag === 1 ? hop(2, 3, .4) + hop(3, 3, .4) : 0), a = V.beat * 6.283, bob = u > 1 ? 0 : Math.abs(Math.sin(a)) * 1.3, y = Math.round(hill(mid) - 16 - u - bob), fly = u > 3;
          const leg = (lx, ph, far, fr) => { const sw = fly ? (fr ? 4 : -4) : Math.sin(a + ph) * 3, len = fly ? 4 : 5 - Math.max(0, Math.cos(a + ph)) * 1.6 + bob; for (let q = 0; q <= len; q++) px(dx + lx + sw * q / 5, y + 11 + q, 2, 1, q > len - 2.5 ? (far ? "#c9c3bd" : D.w) : far ? "#8a4d2a" : D.c); };
          leg(4, 3.4, 1, 0); leg(15, .4, 1, 1); leg(2, 0, 0, 0); leg(13, 2.9, 0, 1); tail(dx + 2, y + 5, fly ? 1 : 4 + Math.sin(a * 2) * 2); bits(DOG[0], dx, y, D);
          if (woof) for (const [k, l] of [[-3, -2], [0, 0], [3, 2]]) for (let m = 0; m < 4; m++) px(dx + 26 + m, y + 4 + k + l * m / 3, 1, 1, "#fffaf0");
          if (gag === 2 && q > 4.1 && q < 5.4) bubble(dx + 13, y - 12, "!"); if (gag === 0 && q > 3 && q < 3.5) for (const [a1, b1] of [[0, -3], [3, -1], [3, 3], [0, 5]]) px(dx + 25 + a1, y + 4 + b1, 1, 1, C[6]);
          if (V.playing && u < 1 && V.kick > .8) P.push({ x: dx + 2, y: hill(dx) - 1, vx: -12, vy: -5, life: .5, c: dirt, s: 2 });
        }
      },
      note(e) { P.push({ x: W * (.3 + R() * .45), y: H * .74, vx: 3 + R() * 8, vy: -(H * .74 - pitchY(e.midi)) / 2.6, life: 3, c: css(PRGB[e.inf][5]), fly: 1 }); } },

    study: { name: "Study", lit: [], hum: 0, up: 0, gap: 11, sec: 0,
      draw() {
        const wide = W > 130, D = Math.round(H * (wide ? .74 : .66)), X = Math.round(W / 2), night = [22, 24, 56], room = [70, 42, 58], wallC = mix(mix(pal[3], room, .5), night, .15);
        const wall = css(wallC), dim = css(mix(wallC, night, .2)), wood = css(mix(pal[3], [150, 92, 66], .7)), edge = css(mix(pal[6], [224, 168, 118], .55)), ink = css(mix(pal[4], [30, 20, 36], .6));
        px(0, 0, W, D, wall); for (let x = 5; x < W; x += 12) px(x, 0, 1, D, dim);
        /* an attic: two roof slopes meet above the student. Wide screens get a skylight in the right slope, narrow ones a round window in the gable */
        const top = wide ? -H * .07 : H * .04, k = ((wide ? H * .5 : H * .36) - top) / (W / 2), roof = x => top + Math.abs(x - X) * k, slope = mix(wallC, night, .3), plank = css(slope), seam = css(mix(slope, night, .35)), woodD = css(mix(mix(pal[3], [150, 92, 66], .7), night, .4));
        for (let x = 0; x < W; x++) { const e = Math.round(roof(x)); px(x, 0, 1, e, plank); for (let y = e - 9; y > 0; y -= 9) px(x, y, 1, 1, seam); }
        const heaven = y => mix(mix(pal[0], night, .72), mix(pal[1], night, .5), y), stars2 = (n, at) => { for (let i = 0; i < n; i++) { const p = at(hash(i + 4), hash(i + 30)); if (!p) continue; const h = this.lit[i % 16] || 0, tw = hash(i + Math.floor(V.t * .8 + hash(i) * 9) * 7) > .25; if (h > .25) { px(p[0] - 1, p[1], 3, 1, css(mix(pal[5], [255, 255, 255], .5))); px(p[0], p[1] - 1, 1, 3, css(mix(pal[5], [255, 255, 255], .5))); } if (tw || h > .1) px(p[0], p[1], 1, 1, C[6]); } };
        const shot = V.sectionT > 0 ? V.t - V.sectionT : 9; /* a falling star as a section begins */
        if (wide) { const a = X + Math.round(W * .2), w = Math.round(W * .25), hgt = Math.round(H * .24), up = x => Math.round(roof(x)) - 7 - hgt, r2 = Math.min(7, H * .06), mx = a + w * .68, my = up(mx) + hgt * .42;
          for (let x = a - 2; x < a + w + 2; x++) { px(x, up(x) - 2, 1, hgt + 4, wood); px(x, up(x) + hgt + 1, 1, 1, edge); } for (let x = a; x < a + w; x++) for (let j = 0; j < hgt; j++) { const y = up(x) + j, d = Math.hypot(x - mx, y - my), cut = Math.hypot(x - mx - r2 * .5, y - my + r2 * .3); px(x, y, 1, 1, d < r2 && cut > r2 * .85 ? C[6] : css(heaven(Math.floor(j / hgt * 5) / 5))); }
          stars2(18, (u, v) => { const x = Math.round(a + 2 + u * (w - 5)), y = up(x) + 2 + Math.round(v * (hgt - 5)); return Math.hypot(x - mx, y - my) < r2 + 2 ? null : [x, y]; });
          if (shot < 1) for (let i = 0; i < 9; i++) { const x = Math.round(a + shot * w * .8 + 6 - i), y = up(x) + 3 + Math.round(shot * hgt * .3); if (x >= a && x < a + w) px(x, y, 1, 1, css(mix(pal[6], night, i / 9))); }
          const mid = a + (w >> 1); px(mid, up(mid), 2, hgt, wood); }
        else { const cy = Math.round(H * .245), r = Math.round(W * .15); disc(X, cy, r + 2, wood); disc(X, cy, r + 1, woodD); for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); px(X - w, cy + j, w * 2 + 1, 1, css(heaven(Math.floor((j + r) / r * 2.5) / 5))); } disc(X + 5, cy - 4, 5, C[6]); disc(X + 7, cy - 6, 4, css(heaven(.2)));
          stars2(12, (u, v) => { const x = Math.round((u - .5) * r * 1.8), y = Math.round((v - .5) * r * 1.8); return Math.hypot(x, y) > r - 2 || Math.hypot(x - 5, y + 4) < 8 ? null : [X + x, cy + y]; }); if (shot < 1) for (let i = 0; i < 6; i++) { const x = Math.round((shot - .5) * r * 1.6) - i, y = Math.round((shot - .5) * r * .8); if (Math.hypot(x, y) < r) px(X + x, cy + y, 1, 1, css(mix(pal[6], night, i / 6))); }
          px(X, cy - r, 1, r * 2 + 1, wood); px(X - r, cy, r * 2 + 1, 1, wood); }
        /* the big beams, and a tie across the gable on wide screens */
        if (wide) { const y = Math.round(D - 58), w = Math.max(0, (y - top) / k); px(X - w, y, w * 2, 4, wood); px(X - w, y, w * 2, 1, edge); px(X - w, y + 4, w * 2, 1, dim); }
        for (let x = 0; x < W; x++) { const y = Math.round(roof(x)); px(x, y - 3, 1, 5, wood); px(x, y - 3, 1, 1, edge); px(x, y + 2, 1, 2, woodD); }
        /* lights along the beams; every note lights one, and a few stars */
        const N = Math.floor(W / 11); for (let i = 0; i < Math.max(N, 16); i++) this.lit[i] = Math.max(0, (this.lit[i] || 0) - V.dt * .9); for (let i = 0; i < N; i++) { const h = this.lit[i], x = Math.round((i + .5) / N * W), y = Math.round(roof(x)) + 4 + i % 2, c = pal[[5, 1, 6][i % 3]]; if (h > .15) glow(x, y + 1, 5, css(mix(wallC, c, .5)), h * .7); px(x, y, 2, 3, css(mix(wallC, c, .4 + h * .6))); }
        /* influences: on a low bookcase, or on a shelf under the round window */
        const books = (x, y, n, s) => { for (let i = 0; i < n; i++) { const h = 7 + (hash(i + s) * 4 | 0); px(x + i * 3, y - h, 3, h, css(mix(pal[[1, 2, 5, 6][(i + s) % 4]], wallC, .35))); px(x + i * 3, y - h + 2, 3, 1, dim); } }, row = (x, y, n) => V.infs.slice(0, n).forEach((id, i) => icon(id, x + i * 13, y - 10 - (V.kick > .5 && i % 2 === Math.floor(V.beat) % 2 ? 1 : 0)));
        const leaf = css(mix([84, 156, 104], pal[2], .2)), leafD = css(mix([48, 104, 84], night, .2)), pot = css(mix([196, 112, 78], pal[1], .2));
        if (wide) { const bw = Math.round(X - 54), y = D - 19, n = Math.floor((bw - 4) / 13); px(0, y, bw, 19, woodD); px(0, y + 2, bw - 2, 17, css(mix(wallC, night, .55))); books(1, D, Math.floor((bw - 5) / 3), 3); px(0, y, bw + 1, 2, wood); px(0, y, bw + 1, 1, edge); px(bw - 2, y + 2, 2, 17, wood); const m = Math.min(n, V.infs.length); row(3, y, n); if (bw - 4 - m * 13 > 14) { const q = 5 + m * 13; for (const [i, w] of [[0, 13], [1, 11], [2, 12]]) px(q + i % 2, y - 3 - i * 3, w, 3, css(mix(pal[[2, 1, 5][i]], wallC, .35))); } }
        else { const y = Math.round(D - 58), n = Math.min(5, V.infs.length); px(X - 33, y, 67, 2, wood); px(X - 33, y, 67, 1, edge); px(X - 33, y + 2, 67, 1, dim); row(X - 32, y, n); if (n < 4) books(X + 33 - 15, y, 5, 2); }
        /* a plant hangs from the left beam, another stands in the corner */
        { const x = Math.round(wide ? W * .16 : W * .1), y0 = Math.round(roof(x)) + 2, y = y0 + (wide ? 7 : 12), sw = Math.sin(V.t * .7) * .8; px(x, y0, 1, y - y0, dim); px(x - 4, y, 9, 4, pot); px(x - 3, y + 4, 7, 1, pot); for (let v = -2; v < 3; v++) for (let j = 0; j < 7 + hash(v + 8) * (wide ? 7 : 12); j++) { const q = x + v * 2.4 + Math.sin(j * .7 + v) * 1.2 + sw * j / 9; px(q + Math.sign(v) * 1.5, y - 1 + j, 2, 1, (j + v) % 3 ? leaf : leafD); } px(x - 4, y - 2, 9, 2, leaf); px(x - 3, y, 7, 4, pot); px(x - 2, y + 4, 5, 1, pot); }
        if (W > 166) { const x = W - 13; px(x - 4, D - 9, 10, 9, pot); px(x - 5, D - 10, 12, 2, css(mix([196, 112, 78], [255, 255, 255], .2))); for (let v = -3; v < 4; v++) for (let j = 0; j < 17 - Math.abs(v) * 2; j++) px(x + 1 + v * j * .17 + Math.sin(V.t * .6 + v) * j * .03, D - 11 - j + Math.abs(v) * j * j * .012, j > 9 ? 1 : 2, 1, (v + j) % 4 ? leaf : leafD); }

        const lx = Math.round(X + (wide ? 47 : 37)), warm = .5 + V.low * .3; glow(lx - 6, D - 12, wide ? 38 : 30, css(mix(wallC, [255, 196, 120], .38)), warm);
        /* the student: nods along, types, and now and then looks up and smiles */
        if (V.sectionT > 0 && V.sectionT !== this.sec) { this.sec = V.sectionT; this.up = V.t; } else if (V.t - this.up > this.gap) { this.up = V.t; this.gap = 10 + R() * 7; }
        const ago = V.t - this.up, look = V.t > 3 && ago > .2 && ago < 2.6, blink = V.t % 4.1 < .13 || (ago < .2 && V.t > 3), nod = V.playing && !look && !V.calm && V.beat % 1 < .4 ? 1 : 0, y = D - 45 + nod + (look ? -1 : 1), busy = V.playing && !look; this.hum = Math.max(0, this.hum - V.dt * 3);
        const hair = "#6d4263", hairD = "#4b2b4c", hairL = "#a4678a", skin = "#ffd9bf", skinD = "#efae9a", blush = "#ff9d9a", lash = "#33203a", eye = mix(pal[5], [92, 96, 190], .5), knit = mix(pal[5], [255, 240, 232], .45), topC = css(knit), topD = css(mix(knit, night, .28)), topL = css(mix(knit, [255, 255, 255], .45)), shell = "#fff4ec", shellD = "#d9bfcb", lamp = css(mix(pal[5], [255, 255, 255], V.kick * .6));
        const rows = (w, y, c, dx = 0) => w.forEach((r, j) => px(X + dx - r, y + j, r * 2 + 1, 1, c));
        rows([15, 17, 18, 19, 19, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 21, 21, 21, 21, 21, 20, 19, 17], y + 6, hairD);
        /* jumper with a big collar */
        rows([9, 13, 16, 18, 20, 21, 22, 23, 24, 24, 25, 25, 25], D - 12, topC); for (const s of [-1, 1]) { px(X + s * 17, D - 5, 1, 5, topD); } px(X - 4, D - 17, 9, 6, skinD); rows([8, 9, 9, 8], D - 14, topL); rows([6, 5], D - 14, topD); px(X - 4, D - 9, 1, 5, topL); px(X + 4, D - 9, 1, 5, topL);
        /* face */
        rows([12, 14, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 14, 14, 13, 12, 10, 8, 5, 2], y + 10, skin); rows([5, 2], y + 30, skinD);
        const ey = y + 20 + (look ? -1 : 1); for (const s of [-1, 1]) { const x = X + s * 8 - 3;
          px(X + s * 11 - 2, ey + 7, 5, 2, blush); px(x + 1, ey - 5, 5, 1, hair);
          if (blink) { px(x, ey + 3, 7, 1, lash); px(s < 0 ? x - 1 : x + 7, ey + 2, 1, 1, lash); }
          else if (look) { px(x + 1, ey - 2, 5, 1, lash); px(x, ey - 1, 7, 1, lash); px(s < 0 ? x - 1 : x + 7, ey - 1, 1, 2, lash); px(x + 1, ey, 5, 6, "#fffaf6"); px(x + 1, ey, 5, 6, css(mix(eye, [20, 14, 44], .45))); px(x + 1, ey + 3, 5, 3, css(eye)); px(x + 2, ey + 6, 3, 1, css(mix(eye, [255, 255, 255], .3))); px(x + 2, ey, 2, 2, "#ffffff"); px(x + 4, ey + 4, 1, 1, "#ffffff"); }
          else { px(x + 2, ey - 1, 3, 1, lash); px(x + 1, ey, 5, 1, lash); px(x, ey + 1, 1, 2, lash); px(x + 6, ey + 1, 1, 2, lash); px(s < 0 ? x - 1 : x + 7, ey + 2, 1, 1, lash); px(x + 1, ey + 1, 5, 1, css(mix(eye, [20, 14, 44], .7))); px(x + 1, ey + 2, 5, 4, css(mix(eye, [20, 14, 44], .45))); px(x + 1, ey + 4, 5, 2, css(eye)); px(x + 2, ey + 6, 3, 1, css(mix(eye, [255, 255, 255], .3))); px(x + 2, ey + 3, 2, 1, "#ffffff"); } }
        if (look) { px(X - 3, y + 27, 1, 1, lash); px(X + 3, y + 27, 1, 1, lash); px(X - 2, y + 28, 5, 1, lash); } else if (this.hum > .3) { px(X - 2, y + 27, 5, 1, "#b34a5c"); px(X - 1, y + 28, 3, 1, "#e0707c"); } else { px(X - 2, y + 27, 1, 1, lash); px(X + 2, y + 27, 1, 1, lash); px(X - 1, y + 28, 3, 1, lash); }
        { const c = css(mix(knit, [210, 235, 255], .6 + V.mid * .3)); for (let j = 0; j < 7; j++) for (let i = -13; i <= 13; i++) if (BAYER[mod(D + j, 4) * 4 + mod(X + i, 4)] < .16 + j * .07 - Math.abs(i) * .02) px(X + i, D - 12 + j, 1, 1, c); } /* the screen lights the jumper */
        /* hair in front: a round crown, a fringe in locks, and long sides */
        rows([7, 11, 13, 15, 16, 17, 18, 18, 19, 19], y, hair); for (let i = -15; i <= 15; i++) px(X + i, y + 10, 1, [6, 7, 8, 8, 7, 5, 3][mod(i + 15, 7)] - (Math.abs(i) < 3 ? 1 : 0) + (Math.abs(i) > 12 ? 3 : 0), hair); for (const s of [-1, 1]) { px(X + (s < 0 ? -19 : 15), y + 10, 5, 19, hair); px(X + (s < 0 ? -18 : 15), y + 29, 4, 4, hair); px(X + (s < 0 ? -17 : 16), y + 33, 2, 2, hair); px(X + s * 15, y + 12, 1, 17, hairD); }
        for (let i = -11; i <= 11; i++) if (Math.abs(i) > 1) px(X + i, y + 5 + (Math.abs(i) > 7 ? 1 : 0) + (i & 1), 1, 2, hairL); for (const i of [-8, 0, 7]) px(X + i, y + 11, 1, 5, hairD);
        /* headphones with cat ears that glow on the kick */
        for (const s of [-1, 1]) for (let j = 0; j < 10; j++) { const c = X + s * (11 + j * .15), l = Math.round(c - j * .55 - (s < 0 ? .8 : 0)), w = Math.round(j * 1.1) + 2; px(l, y - 10 + j, w, 1, shell); if (j > 3 && w > 4) px(l + 2, y - 10 + j, w - 4, 1, lamp); }
        rows([8, 12, 15, 17, 18], y - 2, shell); rows([5, 9, 13, 15, 17], y, hair); for (const s of [-1, 1]) { px(X + (s < 0 ? -20 : 18), y + 3, 3, 9, shell); px(X + (s < 0 ? -20 : 20), y + 5, 1, 7, shellD); const cx = X + (s < 0 ? -24 : 18); px(cx + 1, y + 11, 5, 13, shell); px(cx, y + 13, 7, 9, shell); px(s < 0 ? cx : cx + 5, y + 14, 2, 7, lamp); px(s < 0 ? cx + 6 : cx, y + 13, 1, 9, shellD); }

        /* desk, arms and the laptop, seen from behind */
        const deskC = mix(pal[4], [122, 72, 56], .68); px(0, D, W, H - D, css(deskC)); px(0, D, W, 1, edge); for (let i = 0; i < 10; i++) px(hash(i + 2) * W, D + 5 + i * 3, 12 + hash(i + 3) * 22, 1, css(mix(deskC, night, .18)));
        glow(lx - 8, D + 7, wide ? 44 : 32, css(mix(deskC, [255, 200, 130], .35)), warm, .3);
        const key = busy && !V.calm ? Math.floor(V.beat * 4) : 0, tap = s => busy && !V.calm && hash(key * 2 + s) > .45 ? 1 : 0; /* one hand or the other, four times a beat */
        for (const s of [-1, 1]) { const u = tap(s + 1); for (let j = 0; j < 7; j++) px(X + s * (22 - j * 1.3) - 4, D - 3 + j - u, 9, 2, j > 4 ? topD : topC); px(X + s * 15 - 2, D + 3 - u, 5, 3, skin); }
        { const lid = mix([214, 210, 226], night, .16), glowing = css(mix(mix(lid, pal[5], .45), [255, 255, 255], V.kick * .5)); px(X - 18, D + 11, 37, 2, css(mix(deskC, night, .4))); px(X - 16, D - 5, 33, 16, css(lid)); px(X - 15, D - 6, 31, 1, css(mix(lid, [255, 255, 255], .6))); px(X + 14, D - 5, 3, 16, css(mix(lid, night, .14))); px(X - 17, D + 10, 35, 2, css(mix(lid, night, .35)));
          /* a cat on the lid */ px(X - 3, D, 7, 5, glowing); px(X - 3, D - 2, 2, 2, glowing); px(X + 2, D - 2, 2, 2, glowing); px(X - 2, D + 2, 1, 1, ink); px(X + 2, D + 2, 1, 1, ink); }
        /* lamp and tea */
        px(lx, D - 21, 2, 23, wood); px(lx - 5, D + 1, 12, 2, wood); for (let j = 0; j < 9; j++) { const w = 4 + j * .6; px(lx + 1 - w, D - 30 + j, w * 2, 1, css(mix(pal[5], [255, 226, 160], .55 + V.low * .3))); } px(lx - 8, D - 21, 18, 1, "#fff6d2");
        const mx = X - (wide ? 48 : 41), my = D + 6; px(mx, my - 8, 9, 9, shell); px(mx + 7, my - 7, 2, 8, shellD); px(mx + 9, my - 6, 3, 1, shell); px(mx + 11, my - 6, 1, 4, shell); px(mx + 9, my - 2, 3, 1, shell); px(mx + 1, my - 8, 7, 1, "#8a4b2c"); px(mx + 2, my - 4, 1, 1, ink); px(mx + 5, my - 4, 1, 1, ink); px(mx + 3, my - 3, 2, 1, ink); for (let k = 0; k < 8; k++) px(mx + 4 + Math.sin(V.t * 2 + k * .7) * 2, my - 11 - k * 1.5, 1, 1, css(mix(wallC, pal[6], .6 - k * .06)));
        if (wide) { const bx = X + 60; px(bx, D - 1, 19, 4, css(mix(pal[1], wallC, .25))); px(bx + 2, D - 5, 17, 4, css(mix(pal[2], wallC, .1))); px(bx + 1, D - 9, 15, 4, topD); for (const [a, b] of [[0, 1], [2, -3], [1, -7]]) px(bx + a + 13, D + b, 2, 1, shell); }
      },
      note(e) { const p = clamp((e.midi - 55) / 34, 0, 1), s = this.side = -(this.side || 1); this.lit[Math.round(p * (Math.floor(W / 11) - 1))] = 1; this.lit[Math.round(p * 15)] = 1; this.hum = 1; P.push({ x: W / 2 + s * 27 - 2, y: H * (W > 130 ? .74 : .66) - 30, vx: s * (4 + R() * 6), vy: -7 - p * 9, life: 2, c: css(PRGB[e.inf][5]), spr: NOTE_SPR[R() * 2 | 0] }); } },

    arcade: { name: "Game", x: 0, last: 0, h: 0, vy: 0, on: true, mode: "run", bub: 0, coins: [], got: 0, marks: [{ c: -9, th: 0 }], turn: -1, flat: {}, boxes: {}, bump: 0, cape: null, fire: null, rested: -99, run: 0, seenKick: 0, jumps: 0, lands: 0, bubbles: 0, steps: 0, foot: 0,
      /* an endless platformer. The level comes in chunks of 96 pixels, each with one feature at a fixed spot; notes add coins at their pitch, the kick makes the hero hop for them,
         a new section is a new level, and a quiet one starts with a rest by the fire */
      kind(c) { return c < 2 ? "" : this.fire === c ? "fire" : ["slime", "box", "gap", "steps", "pipe", "slime", "gap", "box"][(c + Math.floor(c / 8) * 3) % 8]; },
      theme(c) { let t = 0; for (const m of this.marks) if (m.c <= c) t = m.th; return t; },
      /* height of the floor under world x for feet at height h, or -99 over a gap */
      floor(wx, h) { const c = Math.floor(wx / 96), u = mod(wx, 96), k = this.kind(c); if (k === "gap" && u > 43 && u < 63) return -99; if (k === "pipe" && u > 45 && u < 63 && h > 9) return 13; if (k === "steps") { if (u > 59 && u < 82 && h > 21) return 24; if (u > 41 && u < 60 && h > 11) return 14; } return 0; },
      draw() {
        const wide = W > 130, gy = Math.round(Math.min(H * .74, H - V.foot / S - 5)), hx = Math.round(W * (wide ? .36 : .3));
        /* new section, new level: it starts just beyond the right edge */
        if (V.turns !== this.turn) { const c = Math.floor((this.x + W - hx) / 96) + 1; if (this.turn >= 0) { this.marks.push({ c, th: V.turns % 4 }); if (this.marks.length > 4) this.marks.shift(); } else this.marks = [{ c: -9, th: V.turns % 4 }]; if (V.thin && this.turn > 0) this.fire = c; this.turn = V.turns; }
        /* the hero moves with the tempo, in small steps so that a slow screen changes nothing */
        const go = clamp(V.go - this.last, 0, .3); this.last = V.go; const camp = this.fire === null ? 1e9 : this.fire * 96 + 40, rest = Math.abs(this.x - camp) < 2 && V.beat - this.rested < 14;
        if (this.x > camp - 1 && this.x < camp + 2 && this.rested < V.beat - 60) this.rested = V.beat;
        this.run += ((V.playing && !rest ? 1 : 0) - this.run) * Math.min(1, V.dt * 9);
        const hop = V.kick > this.seenKick + .2; this.seenKick = V.kick;
        for (let left = V.playing ? go : 0; left > 0; left -= .02) { const s = Math.min(.02, left), c = Math.floor(this.x / 96), u = mod(this.x, 96), k = this.kind(c); if (!rest) this.x += 30 * s;
          if (this.mode === "bubble") { this.bub += s; this.h += (30 + Math.sin(this.bub * 4) * 2 - this.h) * Math.min(1, s * 3); if (this.bub > 1.2 && u > 2 && u < 16) { this.mode = "run"; this.vy = 0; this.on = false; spark(hx, gy - this.h - 6, 10, C[6], 26); } continue; }
          const jump = v => { this.vy = v; this.on = false; this.jumps++; };
          if (this.on && !rest) { const at = { slime: 26, gap: 38, pipe: 37, steps: 35, box: 43 }[k], oops = k === "gap" && hash(c + 5) > .66; /* now and then the hero misjudges it */
            if (at && !oops && u >= at && u < at + 3) jump(k === "gap" ? 86 : 80); else if (k === "steps" && this.h === 14 && u >= 55) jump(78);
            else if (hop && left === go && (u >= 82 || (u < 6 && k !== "slime"))) { const q = this.coins.find(q => !q.got && q.x > this.x + 6 && q.x < this.x + 22 && q.h > 12); if (q) jump(clamp(Math.sqrt(360 * Math.max(6, q.h - 6)), 60, 100)); } }
          const was = this.h; if (!this.on) { this.vy -= 180 * s; this.h += this.vy * s; }
          if (k === "slime" && u > 45 && u < 57 && this.vy < 0 && this.h < 7 && this.h > 1 && !this.flat[c]) { this.flat[c] = V.t; jump(58); this.h = 7; spark(hx + 2, gy - 4, 6, C[6], 20); }
          if (k === "box" && !this.boxes[c] && u > 45 && u < 60 && this.vy > 0 && this.h + 13 > 21) { this.boxes[c] = V.t; this.vy = -12; this.h = Math.min(this.h, 8); }
          const f = this.floor(this.x, was + 1); if (!this.on && this.vy <= 0 && f > -9 && this.h <= f && was >= f - 3) { if (this.vy < -20) this.lands++; this.h = f; this.vy = 0; this.on = true; } else if (this.on && f < this.h - 1) { this.on = false; this.vy = 0; }
          if (this.h < -26) { this.mode = "bubble"; this.bub = 0; this.vy = 0; this.bubbles++; } }
        const foot = Math.floor(this.x / 10); if (foot !== this.foot) { this.foot = foot; if (this.on && this.mode === "run") this.steps++; }
        V.pass = { jumps: this.jumps, lands: this.lands, bubbles: this.bubbles, steps: this.steps, fire: this.fire === null ? 0 : clamp(1.2 - Math.abs(this.fire * 96 + 54 - this.x) / 70, 0, 1) }; /* for the ear, see PLACES.arcade */
        const cam = Math.round(this.x) - hx, c0 = Math.floor(cam / 96), here = this.theme(Math.floor((this.x + W * .2) / 96));
        for (const o of [this.flat, this.boxes]) for (const k in o) if (k < c0 - 1) delete o[k];
        /* the look of each level: sky top, sky low, back, ground, ground top */
        const T = [[[70, 150, 235], [190, 232, 255], [96, 178, 120], [150, 92, 62], [92, 196, 88]], [[16, 18, 46], [46, 38, 92], [70, 58, 122], [74, 64, 112], [88, 210, 200]], [[44, 22, 58], [186, 74, 84], [92, 48, 84], [112, 92, 124], [172, 150, 176]], [[92, 122, 226], [255, 206, 224], [228, 226, 252], [198, 206, 246], [255, 255, 255]]].map(a => a.map((c, i) => mix(c, pal[[0, 1, 2, 3, 5][i]], i > 3 ? .15 : .3)));
        this.air ||= T[here].map(c => c.slice()); this.air = this.air.map((c, i) => mix(c, T[here][i], Math.min(1, V.dt * 1.4))); sky(this.air[0], this.air[1], 0, gy, 7);
        const edge = this.marks.map(m => ({ x: m.c * 96 - cam, th: m.th })), look = x => { let t = edge[0].th; for (const e of edge) if (e.x <= x) t = e.th; return t; };
        /* far things, then a skyline of blocks that is the equaliser */
        if (here === 1 || here === 2) stars(here === 1 ? 26 : 18, gy * .7, cam * .05, css(mix(T[here][4], [255, 255, 255], .3)));
        for (let i = 0; i < 4; i++) { const x = Math.round(mod(hash(i + 3) * 300 - cam * .12, W + 50) - 30), y = Math.round(gy * (.2 + hash(i + 8) * .28)), t = look(x), c = css(mix(this.air[1], [255, 255, 255], t === 0 || t === 3 ? .6 : .12)); if (t === 0 || t === 3) { px(x, y, 24, 4, c); px(x + 4, y - 4, 14, 4, c); px(x + 8, y + 4, 12, 2, c); } }
        { const off = cam * .4; for (let i = Math.floor(off / 12); i < (off + W) / 12 + 1; i++) { const x = Math.round(i * 12 - off), t = look(x), b = V.bands[mod(i * 5, 20)], h = Math.round((8 + hash(i + 60) * 16 + b * 20) / 4) * 4, c = css(mix(T[t][2], this.air[1], .25)), d = css(mix(T[t][2], this.air[0], .3)), l = css(mix(T[t][2], [255, 255, 255], .3));
          if (t === 1) { px(x, 0, 12, h * .8, d); px(x + 4, h * .8, 4, 4, d); px(x, gy - h, 12, h, c); if (hash(i) > .6) { px(x + 4, gy - h - 5, 3, 5, css(mix(T[1][4], this.air[1], .55 - b * .5))); px(x + 7, gy - h - 3, 2, 3, css(T[1][4])); } }
          else if (t === 2) { px(x, gy - h - 8, 12, h + 8, c); px(x, gy - h - 11, 4, 3, c); px(x + 8, gy - h - 11, 4, 3, c); px(x + 11, gy - h - 8, 1, h + 8, d); if (hash(i + 5) > .45) px(x + 4, gy - h - 2, 3, 5, css(mix(T[2][2], [255, 206, 110], .35 + b * .6))); }
          else if (t === 3) { const y = gy - h - 6; px(x, y, 12, 6, l); px(x + 2, y - 3, 7, 3, l); px(x + 1, y + 6, 10, 2, c); }
          else { px(x, gy - h, 12, h, c); px(x, gy - h, 12, 3, l); px(x + 11, gy - h + 3, 1, h, d); if (hash(i + 9) > .5) px(x + 4, gy - h + 6, 3, 3, d); } } }
        const tile = (x, y, t, hot) => { px(x, y, 9, 9, css(mix(T[t][3], [0, 0, 0], .45))); px(x, y, 8, 8, css(mix(T[t][3], pal[5], hot))); px(x, y, 8, 1, css(mix(T[t][3], [255, 255, 255], .4))); px(x + 3, y + 1, 1, 3, css(mix(T[t][3], [0, 0, 0], .25))); px(x, y + 4, 8, 1, css(mix(T[t][3], [0, 0, 0], .25))); };
        for (let c = c0; c * 96 - cam < W; c++) { const X = c * 96 - cam, k = this.kind(c), t = this.theme(c), G = T[t], soil = css(G[3]), dark = css(mix(G[3], [0, 0, 0], .28)), deep = css(mix(G[3], [0, 0, 0], .5)), grass = css(G[4]), shine = css(mix(G[4], [255, 255, 255], .45));
          if (k === "gap") for (let y = gy; y < H; y += 4) px(X + 45, y, 16, 4, css(mix(this.air[1], mix(this.air[0], [8, 6, 20], .8), Math.min(1, .35 + (y - gy) / 26))));
          for (const [a, b] of k === "gap" ? [[0, 45], [61, 96]] : [[0, 96]]) { px(X + a, gy, b - a, H - gy, soil); for (let u = a; u < b; u++) { const x = X + u; if (x < 0 || x >= W) continue; if (u % 8 === 7) px(x, gy + 4, 1, H, dark); }
            for (let y = gy + 11, n = 0; y < H; y += 8, n++) { px(X + a, y, b - a, 1, dark); for (let u = Math.ceil(a / 8); u < (b - 7) / 8; u++) { const q = hash(c * 31 + u * 7 + n * 13); if (q > .9) { px(X + u * 8 + 2, y + 3, 3, 3, n > 1 && q > .97 ? C[5] : dark); } else if (q < .1) px(X + u * 8 + 1, y + 2, 2, 1, shine); } }
            px(X + a, gy, b - a, 4, grass); px(X + a, gy, b - a, 1, shine); for (let u = a; u < b; u += 4) px(X + u, gy + 4, 2, 1 + (hash(u + c) * 2 | 0), t === 2 ? dark : grass); if (a) px(X + a, gy + 4, 1, H, deep); else if (b < 96) px(X + b - 1, gy + 4, 1, H, deep); }
          /* a gate where a new level begins */
          if (this.marks.some(m => m.c === c)) { const up = Math.min(1, Math.max(0, (hx - X) / 20)); px(X + 4, gy - 30, 2, 30, C[6]); px(X + 3, gy - 32, 4, 3, C[5]); px(X + 6, gy - 13 - up * 16, 11, 7, C[5]); px(X + 6, gy - 11 - up * 16, 11, 1, C[6]); px(X + 1, gy - 3, 8, 3, dark); }
          if (hash(c + 70) > .4 && k !== "fire") { const x = X + 18 + hash(c + 71) * 10; if (t === 0) { px(x, gy - 5, 1, 5, grass); px(x - 1, gy - 8, 3, 3, C[6]); px(x, gy - 7, 1, 1, C[5]); } else if (t === 1) { px(x, gy - 7, 3, 7, grass); px(x + 3, gy - 4, 2, 4, shine); } else if (t === 2) { px(x, gy - 9, 2, 9, dark); const f = Math.floor(V.t * 8) % 2; px(x - 1, gy - 13 + f, 4, 4 - f, "#ff9a3c"); px(x, gy - 12, 2, 2, "#fff0a8"); } else { px(x - 4, gy - 3, 10, 3, shine); px(x - 1, gy - 5, 5, 2, shine); } }
          if (k === "pipe") { const m = css(mix(pal[5], [60, 90, 80], .35)), l = css(mix(pal[5], [255, 255, 255], .4)), d = css(mix(pal[5], [20, 30, 50], .6)); px(X + 48, gy - 9, 12, 9, m); px(X + 46, gy - 13, 16, 5, m); px(X + 48, gy - 13, 2, 13, l); px(X + 58, gy - 9, 2, 9, d); px(X + 60, gy - 13, 2, 5, d); px(X + 46, gy - 8, 16, 1, d);
            const peek = clamp(Math.sin(V.beat * .785 + c) * 9 - 3, 0, 5) * (Math.abs(X + 54 - hx) > 26 ? 1 : 0); if (peek > 1) { px(X + 51, gy - 13 - peek, 7, peek, "#f4efe6"); if (peek > 3) { px(X + 52, gy - 11 - peek, 1, 2, "#2a2038"); px(X + 56, gy - 11 - peek, 1, 2, "#2a2038"); } } }
          if (k === "steps") { const b = V.kick > .6 ? 1 : 0; tile(X + 43, gy - 14, t, V.kick * .3); tile(X + 51, gy - 14, t, V.kick * .3); tile(X + 61, gy - 24 + b, t, V.kick * .3); tile(X + 69, gy - 24 + b, t, V.kick * .3); tile(X + 77 - 3, gy - 24 + b, t, V.kick * .3); }
          if (k === "box") { const at = this.boxes[c], q = at === undefined ? 9 : V.t - at, id = V.infs.length ? infAt(c) : "", y = gy - 30 - (q < .25 ? Math.sin(q * 12.6) * 4 : 0); px(X + 47, y, 10, 10, css(mix(pal[5], [60, 30, 20], .55))); px(X + 47, y, 9, 9, at === undefined ? css(mix([255, 196, 70], pal[5], .3)) : css(mix(G[3], [120, 100, 90], .4))); if (at === undefined) { px(X + 47, y, 9, 1, "#fff3c0"); const w = V.beat % 2 < 1 ? "#fffaf0" : "#8a4a22"; px(X + 50, y + 2, 3, 1, w); px(X + 53, y + 3, 1, 1, w); px(X + 51, y + 4, 2, 1, w); px(X + 51, y + 6, 1, 1, w); }
            else if (q < 3) { const r = Math.min(1, q * 3); icon(id, X + 47, y - 11 * r - (q > 1 ? (q - 1) * 9 : 0)); if (id) this.cape = PRGB[id][5]; } }
          if (k === "slime") { const f = this.flat[c], q = f === undefined ? 9 : V.t - f, sq = q < 1.6 ? 1 : 0, bob = !sq && V.snare > .3 ? 3 : 0, x = X + 47, m = css(mix([240, 120, 160], G[4], t === 0 ? .1 : .4)), d = css(mix([150, 60, 110], G[4], .2)); if (sq) { px(x - 2, gy - 3, 13, 3, m); px(x + 1, gy - 2, 2, 1, "#2a2038"); px(x + 6, gy - 2, 2, 1, "#2a2038"); } else { px(x + 1, gy - 7 - bob, 7, 1, m); px(x, gy - 6 - bob, 9, 6, m); px(x, gy - 1 - bob, 9, 1, d); px(x + 2, gy - 6 - bob, 2, 1, "#ffe1ee"); const lx = X + 50 > hx ? 0 : 1; px(x + 2 + lx, gy - 4 - bob, 1, 2, "#2a2038"); px(x + 5 + lx, gy - 4 - bob, 1, 2, "#2a2038"); if (q < 4) px(x + 3 + lx, gy - 2 - bob, 2, 1, "#2a2038"); } }
          if (k === "fire") { const x = X + 54, f = Math.floor(V.t * 9); glow(x, gy - 5, 24, "#ffb45a", .45 + V.low * .3, .8); px(x - 6, gy - 2, 13, 2, "#6b4030"); for (let i = -4; i < 5; i++) { const h = (1 - Math.abs(i) / 5) * 11 * (.7 + hash(i + f) * .5); px(x + i, gy - 2 - h, 1, h, "#f5803a"); px(x + i, gy - 2 - h * .55, 1, h * .55, "#ffe08a"); }
            px(x + 15, gy - 5, 9, 5, "#e98ab0"); px(x + 16, gy - 6, 7, 1, "#e98ab0"); px(x + 17, gy - 3, 2, 1, "#2a2038"); px(x + 21, gy - 3, 2, 1, "#2a2038"); const z = V.t * .5 % 1; bits("xxx|..x|.x.|x..|xxx", x + 23 + z * 4, gy - 11 - z * 9, C[6]); } }
        /* coins: they pop in at the pitch of the note that made them */
        const bodyH = this.h + 6; this.coins = this.coins.filter(q => { q.t += V.dt; const x = Math.round(q.x - cam), y = gy - q.h; if (x < -8) return false; if (this.mode === "run" && Math.abs(x - hx) < 7 && Math.abs(q.h - bodyH) < 10) { this.got++; spark(x, y, 6, css(q.c), 24); return false; }
          const w = Math.round(Math.abs(Math.cos(V.t * 3 + q.x * .06)) * 2), pop = q.t < .12 ? 1 : 0, c = css(q.c); px(x - w, y - 3 + pop, w * 2 + 1, 7 - pop * 2, c); if (w) { px(x - w - 1, y - 2, 1, 5, c); px(x + w + 1, y - 2, 1, 5, css(mix(q.c, [60, 30, 40], .4))); } px(x, y - 1, 1, 3, "#fffaf0"); return true; });
        /* the hero: hood, face and a long scarf in the colour of the last influence found */
        { const sit = rest && this.on, X = hx, Y = Math.round(gy - this.h) + (sit ? 2 : 0), sc = this.cape || pal[5], a = css(sc), ad = css(mix(sc, [40, 20, 60], .35)), step = this.on && !sit ? Math.floor(this.x / 5) % 2 : 0, still = this.run < .3, wind = this.run;
          for (let i = 0; i < 9; i++) { const w = i / 9; px(X - 4 - i * (.35 + wind * .75), Y - 6 + (1 - wind) * i * .5 + Math.sin(V.t * 7 - i * .7) * w * 2 * wind - clamp(this.vy * .03, -2, 2) * w * 2, 2, 2, i % 3 === 2 ? ad : a); }
          if (sit) { px(X - 3, Y - 5, 7, 3, "#3d4f8f"); px(X + 2, Y - 3, 5, 2, "#2b335f"); } else { px(X - 3, Y - 5, 7, 4, "#3d4f8f"); px(X - 3, Y - 5, 2, 4, "#5c74bd"); if (this.on) { px(X - 3 + (still ? 0 : step), Y - 2, 2, 2, "#2b2440"); px(X + 2 - (still ? 0 : step * 2), Y - 2, 2, 2, "#2b2440"); } else { px(X - 4, Y - 2, 3, 1, "#2b2440"); px(X + 3, Y - 3, 2, 2, "#2b2440"); } px(X + (this.on ? 0 : 3), Y - 5 - (this.on ? 0 : 2), 2, 2, "#f2c49b"); }
          const y = Y - 13 + (this.on && step && !still ? 1 : 0); px(X - 3, y, 7, 1, "#eef0ff"); px(X - 4, y + 1, 9, 7, "#eef0ff"); px(X - 5, y + 3, 1, 4, "#c3c8ea"); px(X - 4, y - 2, 2, 3, "#eef0ff"); px(X + 2, y - 2, 2, 3, "#eef0ff"); px(X - 1, y + 3, 6, 4, "#f2c49b"); const wink = V.t % 3.7 < .12; px(X + 1, y + (wink ? 5 : 4), 1, wink ? 1 : 2, "#2a2038"); px(X + 4, y + (wink ? 5 : 4), 1, wink ? 1 : 2, "#2a2038"); px(X - 4, y + 7, 9, 2, a); px(X - 4, y + 8, 9, 1, ad);
          if (this.mode === "bubble") { ring(X, Y - 7, 11, C[6]); px(X - 6, Y - 14, 2, 3, "#ffffff"); px(X - 4, Y - 15, 2, 1, "#ffffff"); } }
        /* coins found */
        { const n = String(this.got % 1000).padStart(3, "0"), x = Math.round(W / 2) - 10, y = Math.round(H * (wide ? .05 : .125)); px(x - 1, y - 1, 24, 7, css(mix(this.air[0], [10, 8, 24], .55))); px(x + 1, y, 3, 5, C[5]); px(x + 2, y + 1, 1, 3, C[6]); num(n, x + 8, y, "#ffffff", 3); }
      },
      note(e) { const wide = W > 130, hx = Math.round(W * (wide ? .36 : .3)), c = mix(PRGB[e.inf][5], [255, 220, 110], .25), high = 8 + clamp((e.midi - 55) / 34, 0, 1) * 28; if (V.beat - this.rested < 14) { P.push({ x: hx + 14 + R() * 4, y: H * .68, vx: (R() - .5) * 9, vy: -9 - high * .4, life: 2.6, c: css(c), s: 1, blink: 1 }); return; }
        let x = Math.round((this.x + W - hx - 9 - R() * 6) / 8) * 8; const u = mod(x, 96), k = this.kind(Math.floor(x / 96)), low = k === "box" && u > 40 && u < 64 ? 44 : k === "steps" && u > 38 && u < 86 ? 33 : k === "pipe" && u > 42 && u < 66 ? 20 : 0; for (let i = 0; i < 6 && this.coins.some(q => q.x === x && Math.abs(q.h - Math.max(high, low)) < 11); i++) x += 8; this.coins.push({ x, h: Math.round(Math.max(high, low)), c, t: 0 }); if (this.coins.length > 40) this.coins.shift(); } },

    jungle: { name: "Jungle",
      draw() {
        const G1 = [24, 66, 58], G2 = [16, 48, 46], G3 = [8, 28, 32], gy = Math.round(H * .84), sway = Math.sin(V.beat * .785);
        const a = mix(pal[0], [40, 110, 90], .45), b = mix(pal[1], [190, 225, 130], .4); sky(a, b, 0, gy);
        for (let i = 0; i < 4; i++) for (let y = 0; y < gy; y++) { const x = W * (.2 + i * .22) - y * .45 + sway * 3, w = 6 + V.bands[3 + i * 3] * 12; if (y % 2) for (let k = 0; k < w; k += 2) px(x + k, y, 1, 1, css(mix(b, pal[6], .5))); }
        for (let i = 0; i < 9; i++) { const x = hash(i + 4) * W; px(x, 0, 4 + hash(i) * 4, gy, css(mix(G1, b, .35))); }
        if (V.leader !== "african") LAND[V.leader](Math.round(W * .56), gy); else { /* an okapi, at home in the rainforest */
          const x = Math.round(W * .56), y = gy, k = V.playing && !V.calm && V.beat % 4 < 1 ? 1 : 0, coat = "#6b3a2a", coatD = "#4c2822", pale = "#f1e2cc", ear = Math.floor(V.t * .7) % 4 === 0 ? 1 : 0; for (const [a, w] of [[-10, 3], [-6, 2], [5, 2], [8, 3]]) { px(x + a, y - 13, w, 13, w > 2 ? coat : coatD); for (let j = 0; j < 7; j += 2) px(x + a, y - 11 + j, w, 1, pale); px(x + a, y - 4, w, 3, pale); px(x + a, y - 1, w, 1, "#2a1a1c"); }
          px(x - 11, y - 21, 21, 9, coat); px(x - 9, y - 22, 17, 1, coat); px(x - 9, y - 13, 17, 1, coatD); for (let j = 0; j < 4; j++) px(x - 11, y - 20 + j * 2, 6 - j, 1, pale); px(x - 13, y - 20, 2, 7, coatD); for (let j = 0; j < 12; j++) px(x + 6 + j * .55, y - 21 - j, 6, 1, coat); { const hx = x + 11, hy = y - 36 + k; px(hx, hy, 6, 6, coat); px(hx + 5, hy + 2, 5, 4, pale); px(hx + 8, hy + 2, 3, 4, coatD); px(hx + 3, hy + 2, 2, 2, "#17121c"); px(hx + 3, hy + 2, 1, 1, "#ffffff"); px(hx - 3, hy - 3 + ear, 3, 5, coatD); px(hx + 2, hy - 4 + ear, 2, 4, coat); px(hx + 4, hy - 2, 1, 2, pale); } }
        const wx = Math.round(W * .14); px(wx, H * .22, 13, gy - H * .22, css(mix(pal[6], [120, 200, 210], .55))); for (let i = 0; i < 26; i++) px(wx + hash(i) * 12, H * .22 + mod(hash(i + 9) * 80 + V.go * 34, gy - H * .22 - 4), 1, 4, C[6]); disc(wx + 6, gy, 13 + V.hat * 3, css(mix(pal[6], [150, 215, 215], .4)), .25); px(wx - 5, H * .18, 24, 6, css(G2));
        for (let i = 0; i < 6; i++) { const x = W * (i + .4) / 6, w = 6 + hash(i) * 5; if (i === 1 || i === 3) continue; px(x, 0, w, H, css(G2)); px(x, 0, 2, H, css(G1)); }
        for (let i = 0; i < 9; i++) { const x = hash(i + 20) * W, l = 14 + hash(i + 40) * H * .4; for (let y = 0; y < l; y++) { const s = Math.sin(y * .08 + V.t * .8 + i) * y * .06; px(x + s, y, 1, 1, css(G3)); if (y % 7 === 3) px(x + s - 2, y, 5, 2, css(G1)); } }
        for (let i = 0; i < 4; i++) { const x = W * (.24 + hash(i + 70) * .7), y = H * (.45 + hash(i + 71) * .3), open = hash(i + Math.floor(V.beat / 2)) > .45; if (open) { px(x, y, 2, V.snare > .5 ? 1 : 2, C[5]); px(x + 4, y, 2, V.snare > .5 ? 1 : 2, C[5]); } }
        const bx = mod(V.go * 17, W + 60) - 20, by = H * .26 + Math.sin(V.go) * 7, wing = Math.floor(V.beat * 4) % 2; px(bx, by, 8, 3, "#e8483f"); px(bx + 8, by - 1, 3, 3, "#ffd23f"); px(bx - 6, by + 1, 6, 1, "#3aa0e8"); px(bx + 1, wing ? by - 5 : by + 3, 4, 5, "#3aa0e8");
        px(0, gy, W, H, css(G3));
        for (let i = 0; i < W / 9 + 1; i++) { const x = i * 9, h = 7 + hash(i + 11) * 13 + V.bands[i % 20] * 9; for (let k = -3; k <= 3; k++) for (let j = 0; j < h; j++) px(x + k * j / 4 + sway * j * .1, gy + 5 - j + Math.abs(k) * j * j * .012, 2, 1, css(i % 2 ? G3 : G2)); }
        for (const s of [0, 1]) for (let i = 0; i < 5; i++) for (let j = 0; j < 30; j++) { const x = j * (1 - i * .12), y = i * 7 + j * j * .02 * i + sway * j * .06, w = Math.sin(j / 30 * 3.14) * 5; px(s ? W - x : x, y - w / 2 - 4, 1, w, css(G3)); }
      },
      note(e) { P.push({ x: R() * W, y: pitchY(e.midi) + 14, vx: (R() - .5) * 12, vy: -4, life: 3, c: css(PRGB[e.inf][5]), s: 2, blink: 1 }); } },

    city: { name: "City",
      draw() {
        const gy = Math.round(H * .78); sky(mix(pal[0], [14, 14, 34], .4), mix(pal[1], pal[0], .35), 0, gy); disc(W * .46, H * .2, H * .08, C[6]); disc(W * .46 + 3, H * .2 - 2, H * .07, css(mix(pal[0], [14, 14, 34], .35)));
        for (let l = 0; l < 2; l++) { const bw = l ? 17 : 12, n = Math.ceil(W / bw) + 1; for (let i = 0; i < n; i++) { const hb = V.bands[Math.floor(i / n * 20)], h = Math.round(H * (l ? .2 : .4) + hash(i + l * 40) * H * .26), x = i * bw; px(x, gy - h, bw - 1, h, l ? C[4] : C[3]); if (hash(i + 5) > .7) px(x + bw / 2, gy - h - 6, 1, 6, l ? C[4] : C[3]);
          const f = Math.floor((h - 4) / 5), cw = Math.floor((bw - 3) / 3); for (let r = 0; r < f; r++) for (let c = 0; c < cw; c++) { const lit = (f - r) / f < hb * 1.35; if (lit || hash(i * 91 + r * 7 + c + l * 13) > .72) px(x + 2 + c * 3, gy - h + 3 + r * 5, 2, 3, lit ? C[5] : css(mix(pal[l ? 4 : 3], pal[1], .45))); } } }
        const nx = Math.round(W * .62), ny = Math.round(H * .3), on = V.kick > .15 || Math.floor(V.t * 3) % 7; px(nx + 8, ny + 18, 2, H * .2, C[4]); px(nx, ny, 18, 18, on ? C[5] : C[3]); px(nx + 1, ny + 1, 16, 16, css(mix(pal[4], [0, 0, 0], .3))); if (on) icon(V.leader, nx + 4, ny + 4);
        const tx = mod(V.go * 26, W + 260) - 110; V.pass = [clamp((tx + 50) / W * 2 - 1, -1, 1), clamp(Math.min(tx + 100, W - tx) / 50, 0, 1)]; /* the train is heard while it is seen */ px(0, gy - 5, W, 1, C[4]); for (let k = 0; k < 4; k++) { px(tx + k * 25, gy - 14, 24, 9, C[2]); px(tx + k * 25, gy - 14, 24, 2, C[6]); for (let j = 0; j < 4; j++) px(tx + k * 25 + 2 + j * 6, gy - 11, 4, 3, C[5]); }
        px(0, gy, W, H, css(mix(pal[4], [6, 6, 16], .45)));
        const im = g.getImageData(0, Math.max(0, 2 * gy - H), W, Math.min(gy, H - gy)), d = im.data, dst = g.getImageData(0, gy, W, H - gy), e = dst.data;
        for (let y = 0; y < H - gy; y++) { const sh = Math.round(Math.sin(y * 1.3 + V.t * 3) * (1 + V.low * 3)); for (let x = 0; x < W; x++) { const s = ((im.height - 1 - y) * W + clamp(x + sh, 0, W - 1)) * 4, q = (y * W + x) * 4; for (let k = 0; k < 3; k++) e[q + k] = e[q + k] * .5 + d[s + k] * .42; } } g.putImageData(dst, 0, gy);
        const n = 40 + V.vinyl * 110 + V.hat * 50; g.fillStyle = css(mix(pal[1], pal[6], .5)); for (let i = 0; i < n; i++) { const y = mod(hash(i) * 200 + V.t * (90 + hash(i + 3) * 60), H + 6), x = mod(hash(i + 300) * W - y * .2, W); g.fillRect(x | 0, y | 0, 1, 3); if (y > gy && i % 5 === 0) g.fillRect((x | 0) - 1, y | 0, 3, 1); }
      },
      note(e) { P.push({ x: W * (.1 + mod(e.midi, 24) / 24 * .8), y: H * .9, ring: 1, sy: .3, life: 1.2, c: css(PRGB[e.inf][5]) }); } },

    clouds: { name: "Clouds",
      draw() {
        const w = V.warmth, top = mix(mix(pal[0], [70, 130, 190], .55), [110, 80, 140], w * .55), low = mix(mix(pal[1], [225, 240, 245], .5), [255, 186, 120], w * .6);
        sky(top, low, 0, Math.round(H * .8), 8); stars(14, H * .2, V.go * .3);
        const sx = W * .7, sy = H * (.26 + w * .16); disc(sx, sy, H * .11 + V.low * 3, css(mix(low, pal[6], .45))); disc(sx, sy, H * .08 + V.low * 2, C[6]);
        for (let i = 0; i < 4; i++) { const x = mod(hash(i + 3) * 300 - V.go * 1.5, W + 60) - 30, y = H * (.1 + hash(i + 8) * .25), c = css(mix(low, [255, 255, 255], .3)); px(x, y, 26, 1, c); px(x + 5, y - 1, 13, 1, c); px(x + 9, y + 1, 22, 1, c); }
        const white = mix(low, [255, 255, 255], .6), shade = mix(mix(pal[3], pal[1], .4), [120, 110, 160], .3);
        for (let l = 0; l < 5; l++) {
          const by = H * (.5 + l * .115), gap = 13 + l * 5, off = V.go * (1.5 + l * l * 1.3), c = mix(white, shade, l / 4.6), hi = css(mix(c, [255, 250, 240], .55)), i0 = Math.floor(off / gap) - 2;
          if (l === 1 || l === 2) { const g2 = 150 + l * 40, o2 = off + l * 70; for (let i = Math.floor(o2 / g2) - 1; i < (o2 + W) / g2 + 1; i++) LAND[infAt(i + l)](Math.round(i * g2 - o2 + 60), Math.round(by + 7)); }
          const puffs = []; for (let i = i0; i < i0 + W / gap + 5; i++) puffs.push([i * gap - off + hash(i + l * 50) * 6, by - V.bands[mod(i * 3, 20)] * (3 + l) + hash(i + l * 90) * 5, gap * (.62 + hash(i + l * 31) * .5)]);
          for (const [x, y, r] of puffs) disc(x - 1, y - 1, r, hi, .8);
          for (const [x, y, r] of puffs) disc(x + 1, y + 2, r, css(c), .8);
          px(0, by + 5, W, H, css(c));
          for (let i = 0; i < puffs.length; i += 2) px(puffs[i][0] - 4, by + 9 + hash(i + i0) * 5, 9, 1, css(mix(c, shade, .35)));
          if (l === 2) { /* the cat takes a balloon */
            const x = Math.round(W * .34), y = Math.round(H * .4 + Math.sin(V.beat * .785) * 4 - V.kick * 2);
            disc(x, y, 12, C[5], 1.05); disc(x, y, 7, C[6], 1.8); disc(x, y, 3, C[5], 4.2); px(x - 5, y + 12, 11, 2, C[3]);
            for (const k of [-5, 5]) px(x + k, y + 13, 1, 7, C[4]); px(x - 5, y + 20, 11, 6, C[3]); px(x - 5, y + 20, 11, 1, C[2]);
            px(x - 2, y + 16, 6, 4, C[6]); px(x - 2, y + 15, 1, 1, C[6]); px(x + 3, y + 15, 1, 1, C[6]); px(x + 1, y + 17, 1, 1, C[4]); px(x + 3, y + 17, 1, 1, C[4]);
          }
        }
      },
      note(e) { P.push({ x: W * (.25 + R() * .3), y: H * .62, vx: 9 + R() * 12, vy: -(H * .62 - pitchY(e.midi)) / 2.4, life: 3.4, c: css(PRGB[e.inf][R() < .5 ? 5 : 4]), [R() < .3 ? "kite" : "bird"]: 1 }); } },

    pond: { name: "Pond", pads: [[.3, .72, 9], [.47, .82, 11], [.62, .69, 8], [.76, .8, 10], [.4, .63, 6], [.86, .66, 7]], frog: { a: 1, b: 1, t: 1 }, fish: null, left: 0, wake: 0,
      draw() {
        const hz = Math.ceil(H * .52), deep = [14, 40, 44], day = mix(pal[1], [205, 225, 165], .4), F = [mix(day, [60, 110, 90], .6), mix(pal[3], [30, 84, 66], .7), mix(pal[4], [14, 46, 42], .75)];
        sky(mix(pal[0], [40, 90, 100], .5), day, 0, hz); disc(W * .57, H * .24, H * .075, C[6]);
        const tree = (x, h, c, round) => { if (round) { px(x - 1, hz - h * .5, 2, h * .5, c); disc(x, hz - h * .7, h * .34, c, 1.05); disc(x - h * .2, hz - h * .55, h * .24, c); disc(x + h * .22, hz - h * .52, h * .22, c); } else for (let j = 0; j < h; j++) { const t = (j % 6) * .45 + j * .2; px(x - t, hz - h + j, t * 2 + 1, 1, c); } };
        for (let l = 0; l < 3; l++) { const n = Math.ceil(W / (7 + l * 5)) + 1; for (let i = 0; i < n; i++) { const x = i * (7 + l * 5) + hash(i + l * 40) * 5, edge = Math.abs(x / W - .55) * 2; tree(x, H * (.13 + l * .035 + hash(i + l * 70) * .1 + (l === 2 ? edge * .22 - .1 : edge * .08)) + V.bands[(i + l * 5) % 20] * 2, css(F[l]), hash(i * 3 + l) > .62); } }
        px(0, hz - 2, W, 3, css(F[2]));
        for (const s of [0, 1]) { const w = Math.round(W * .055 + 3), x = s ? W - w : 0; px(x, 0, w, hz + 3, css(mix(F[2], [0, 0, 0], .25))); px(s ? x : w - 1, 0, 1, hz + 3, css(F[1])); for (let i = 0; i < 9; i++) disc((s ? W : 0) + (s ? -1 : 1) * hash(i + 5) * W * .2, hash(i + 25) * H * .1, 6 + hash(i) * 6, css(i % 2 ? F[2] : mix(F[2], [0, 0, 0], .25)), .7); }
        /* water mirrors everything above it */
        const src = g.getImageData(0, 0, W, hz), im = g.createImageData(W, H - hz), d = im.data, s = src.data;
        for (let y = 0; y < H - hz; y++) { const f = y / (H - hz), sh = Math.round(Math.sin(y * .9 + V.t * 1.6) * (.6 + f * 1.8 + V.low * 1.5)), yy = Math.max(0, hz - 1 - Math.round(y * 1.05)); for (let x = 0; x < W; x++) { const q = (y * W + x) * 4, p = (yy * W + clamp(x + sh, 0, W - 1)) * 4; for (let k = 0; k < 3; k++) d[q + k] = s[p + k] * (.62 - f * .2) + deep[k] * (.38 + f * .25); d[q + 3] = 255; } }
        g.putImageData(im, 0, hz);
        for (let i = 0; i < 14; i++) px(mod(hash(i) * W + Math.sin(V.t * .5 + i) * 6, W), hz + 3 + hash(i + 40) * (H - hz) * .8, 3 + hash(i + 9) * 8, 1, css(mix(day, deep, .45)));
        /* ripples lie on the water, beneath everything that floats */
        for (const p of P) if (p.under) ring(p.x, p.y, p.ring, p.c, p.sy);
        /* influences drift by as little floats */
        V.infs.forEach((id, i) => { const x = mod(W * (.2 + i * .31) + V.go * 1.6, W + 24) - 12, y = hz + 1 + hash(i + 2) * (H - hz) * .1 + Math.sin(V.beat * .785 + i) * 1; px(x - 1, y + 10, 12, 1, css(mix(day, deep, .25))); px(x + 1, y + 12, 8, 1, css(mix(day, deep, .55))); icon(id, x, y); });
        /* in about one section in four a gentleman has gone for a swim, as in a certain English novel's television version: hat, coat and boots wait on the bank, rings out on the water, the owner is never seen */
        { const gone = V.turns > 0 && hash(V.turns * 5 + 2) > .75; this.left = clamp(this.left + (gone ? 1 : -1) * V.dt * .6, 0, 1);
          if (this.left > 0) { const x = W - Math.round(W * .055 + 3) - 34, y = hz + 4, bx = x - 6, by = y - 24, bw = Math.min(W - bx, 46), was = g.getImageData(bx, by, bw, 34), grass = css(mix([96, 132, 78], pal[1], .2)), soil = css(mix(F[2], [90, 70, 50], .35));
            for (let i = 0; i < 40; i++) { const h = Math.min(4, 1 + i / 3) + (hash(i) > .7 ? 1 : 0); px(x - 5 + i, y - h + 3, 1, h, grass); px(x - 5 + i, y + 3, 1, i < 3 ? 1 : 2, soil); }
            disc(x + 25, y - 1, 9, css(mix([128, 126, 122], pal[1], .15)), .55); px(x + 20, y - 6, 10, 1, css(mix([176, 172, 164], pal[1], .15)));
            bits("tttt.|tttt.|bBbb.|bBbb.|bBbb.|bbbbb|bbbbb", x - 1, y - 6, { t: "#c08a52", b: "#33262c", B: "#6d5660" }); bits("......b|ttbbbbb|ttBBBbb|ttbbbbb", x + 3, y - 1, { t: "#c08a52", b: "#33262c", B: "#6d5660" }); /* one boot stands, one has tipped over */
            /* the coat lies folded over the stone, one sleeve and a tail hanging, the shirt thrown across it */
            bits("...wwwww......|.wwwwwvwww....|nnwwwvnnnnnnn.|nNnwwnnnnnnnnn|nNNnnnnNNNNNnn|nNn.......nNnn|nNn........nNn|oNn........nnn|.ww.........nn", x + 17, y - 10, { w: "#f4eee0", v: "#cfc6b8", n: "#3f568c", N: "#5f78b0", o: "#e6bf5a" });
            bits("..kKkkk..|..kKkkk..|..kKkkk..|..kKkkk..|..rrrrr..|bbbbbbbbb", x + 8, y - 7, { k: "#625a70", K: "#a59bb6", r: "#231d2b", b: "#8a8099" });
            if (hash(V.turns + 9) > .5) { const c = "#8fd14f"; px(x + 10, y - 9, 5, 2, c); px(x + 10, y - 10, 1, 1, c); px(x + 14, y - 10, 1, 1, c); px(x + 11, y - 8, 3, 1, "#e6f5b0"); } /* a small frog has claimed the hat */
            if (this.left < 1) { const now = g.getImageData(bx, by, bw, 34); for (let j = 0; j < 34; j++) for (let i = 0; i < bw; i++) if (BAYER[(j & 3) * 4 + (i & 3)] >= this.left) { const q = (j * bw + i) * 4; for (let k = 0; k < 3; k++) now.data[q + k] = was.data[q + k]; } g.putImageData(now, bx, by); }
            const k = Math.floor(V.t / 1.5); if (V.playing && gone && k !== this.wake) { this.wake = k; P.push({ x: W * (.5 + Math.sin(V.t * .13) * .13), y: hz + (H - hz) * (.24 + Math.sin(V.t * .09) * .06), ring: 1, under: 1, sy: .3, life: .8, c: css(mix(day, [255, 255, 255], .35)) }); } } }
        const pad = ([u, v, r], i) => { const x = W * u, y = H * v + Math.sin(V.t + i) * .6, c = css(mix([92, 160, 88], pal[1], .15)); disc(x, y + 1, r, css(mix(deep, [0, 0, 0], .3)), .32); disc(x, y, r, c, .3); px(x, y - r * .3, 2, r * .3 + 1, css(deep)); px(x - r + 3, y - 1, r * .6, 1, css([140, 200, 110])); if (i % 2 === 0) { px(x + r * .3, y - 3, 5, 2, "#ff9fc0"); px(x + r * .3 + 1, y - 5, 3, 2, "#ffd3e0"); px(x + r * .3 + 2, y - 3, 1, 1, "#ffd23f"); } return [x, y]; };
        const at = this.pads.map(pad), f = this.frog; f.t = Math.min(1, f.t + V.dt * 1.9);
        { const [ax, ay] = at[f.a], [bx, by] = at[f.b], up = Math.sin(f.t * 3.1416), x = Math.round(ax + (bx - ax) * f.t) - 4, y = Math.round(ay + (by - ay) * f.t - up * H * .13) - 5, c = "#8fd14f"; px(x, y, 8, 5, c); px(x + 1, y - 2, 2, 2, c); px(x + 5, y - 2, 2, 2, c); px(x + 1, y - 2, 1, 1, "#14231c"); px(x + 6, y - 2, 1, 1, "#14231c"); px(x + 1, y + 3, 6, 1, "#e6f5b0"); if (up > .15) { px(x - 2, y + 4, 3, 2, c); px(x + 7, y + 4, 3, 2, c); } else { px(x - 1, y + 3, 2, 2, "#5da23a"); px(x + 7, y + 3, 2, 2, "#5da23a"); } }
        if (this.fish) { const q = this.fish; q.t += V.dt * 1.25; const x = q.x + q.t * 22, y = q.y - Math.sin(q.t * 3.1416) * H * .15, dn = q.t > .5; px(x, y, 6, 3, C[5]); px(x + 5, y + (dn ? 1 : -1), 3, 3, C[5]); px(x - 2, y + (dn ? -2 : 1), 2, 4, C[6]); if (q.t >= 1) { P.push({ x, y: q.y, ring: 1, under: 1, sy: .3, life: 1.1, c: C[6] }); spark(x, q.y - 1, 6, C[6], 14); this.fish = null; } }
        for (const sd of [0, 1]) for (let i = 0; i < W / 14; i++) { const x = sd ? W - hash(i + 60) * W * .2 : hash(i + 30) * W * .2, h = H * (.12 + hash(i + 12) * .17), sw = Math.sin(V.beat * .785 + i) * 2; for (let j = 0; j < h; j++) px(x + sw * (j / h) ** 2, H - j, 1, 1, css(i % 3 ? F[2] : F[1])); if (i % 2) px(x + sw - .5, H - h - 5, 2, 6, "#7a4a2c"); }
        const nf = V.thin ? 26 : 7; for (let i = 0; i < nf; i++) if (Math.sin(V.t * 2 + i * 2.4) > -.1) px(W * hash(i + 80) + Math.sin(V.t * .7 + i) * 6, H * (.3 + hash(i + 81) * .42) + Math.cos(V.t * .9 + i) * 4, 1, 1, i % 3 ? "#fff3a0" : C[6]);
      },
      hit(e) { const f = this.frog; if (e.kind === "snare" && f.t >= 1 && e.vel > .4 && R() < .4) { f.a = f.b; f.b = pick([0, 1, 2, 3].filter(i => i !== f.a)); f.t = 0; } if (e.kind === "kick" && !this.fish && R() < .14) this.fish = { x: W * (.2 + R() * .5), y: H * (.62 + R() * .16), t: 0 }; },
      note(e) { const hz = H * .52, p = clamp((e.midi - 55) / 34, 0, 1), y = hz + 5 + (1 - p) * (H - hz) * .7; P.push({ x: W * (.12 + R() * .76), y, ring: 1, under: 1, sy: .3, life: .8 + (1 - p) * .9, c: css(mix(PRGB[e.inf][5], pal[6], .35)) }); } },

    train: { name: "Train", wire: 0, turn: -1, guest: false, dark: 9, nod: -1, paris: ["classical", "jazz"], /* influences that take the line through Paris */
      draw() {
        const y0 = Math.round(H * .19), y1 = Math.round(H * .72), x0 = Math.round(W * .05), x1 = Math.round(W * .95), gy = y1 - 7 + (V.kick > .7 ? 1 : 0), night = [12, 14, 40];
        sky(mix(pal[0], night, .7), mix(pal[1], night, .5), 0, gy); stars(40, H * .5, V.go * .5); disc(W * .76, H * .32, H * .06, C[6]); disc(W * .76 - 3, H * .32 - 2, H * .05, css(mix(mix(pal[0], night, .7), pal[1], .12)));
        ridge(V.go * 4, gy - 3, 10, css(mix(pal[2], night, .5)), 1, 8);
        const gap = 104, off = V.go * 13, viaParis = V.infs.some(id => this.paris.includes(id)), eiffel = i => viaParis && mod(i, 3) === 1; /* the tower takes every third stop */
        if (viaParis) { const h = Math.round((gy - y0) * (W > 130 ? .9 : .72)), gold = mix([255, 190, 92], pal[5], .15);
          for (let i = Math.floor(off / gap) - 1; i < (off + W) / gap + 1; i++) { if (!eiffel(i)) continue; const x = Math.round(i * gap - off + 40);
            const top = gy - h, a = Math.cos(V.beat * .3); for (let k = 3; k < 52; k++) for (let j = -k * .13; j <= k * .13; j++) { const bx = Math.round(x + a * k), by = Math.round(top + 1 - k * .06 + j); if (BAYER[mod(by, 4) * 4 + mod(bx, 4)] < .5 * (1 - k / 52)) px(bx, by, 1, 1, css(mix(gold, pal[6], .5))); } /* its searchlight */
            for (let j = 0; j < h; j++) { const f = 1 - j / h, w = Math.max(.6, h * .235 * Math.exp(-3.5 * f) - .4), y = top + j, deck = Math.abs(f - .2) < .018 || Math.abs(f - .42) < .014 || Math.abs(f - .86) < .012, leg = Math.max(1.4, w * (f < .2 ? .42 : .5)), lit = css(mix(gold, night, .12 + (j % 3 === 0 ? .3 : 0) + f * .1)), shade = css(mix(gold, night, .5));
              if (deck) px(x - w - 1.5, y, w * 2 + 4, 1, css(gold)); else if (f > .46) { px(x - w, y, w * 2 + 1, 1, lit); if (w > 1.5) px(x, y, 1, 1, j % 2 ? shade : lit); } else { px(x - w, y, leg, 1, lit); px(x + w - leg + 1, y, leg, 1, lit); if ((j + x) % 2) { px(x - w + leg * .5, y, 1, 1, shade); px(x + w - leg * .5, y, 1, 1, shade); } if (f < .2 && f > .1) { const c = w - leg, arch = c * (1 - Math.sqrt(Math.max(0, 1 - ((f - .1) / .1) ** 2))); px(x - c, y, Math.max(1, arch), 1, shade); px(x + c - arch + 1, y, Math.max(1, arch), 1, shade); } } }
            px(x, top - 4, 1, 4, css(gold)); px(x, top - 5, 1, 1, "#fff6d0"); for (let k = 0; k < 12 * this.wire + 2; k++) { const f = hash(k + (V.t * 8 | 0) * 3), w = h * .235 * Math.exp(-3.5 * f); px(x + (hash(k * 5 + (V.t * 8 | 0)) * 2 - 1) * w, gy - f * h, 1, 1, "#fffbe8"); } } }
        for (let i = Math.floor(off / gap) - 1; i < (off + W) / gap + 1; i++) if (!eiffel(i)) LAND[infAt(i)](Math.round(i * gap - off + 40), gy);
        px(0, gy, W, 20, C[4]); for (let i = 0; i < W / 6; i++) px(mod(i * 9 - V.go * 46, W + 8) - 4, gy + 2 + (i % 3) * 2, 5, 1, C[3]);
        this.wire *= Math.exp(-V.dt * 4); const pg = 74, po = V.go * 40, wy = y0 + H * .1, dark = css(mix(pal[4], [0, 0, 0], .35));
        for (let x = x0; x < x1; x++) { const u = mod(x + po, pg) / pg, sag = Math.sin(u * 3.1416); for (const k of [0, 5]) px(x, wy + k + sag * (6 + Math.sin(V.t * 26 + k) * this.wire * 3), 1, 1, dark); }
        for (let x = -mod(po, pg); x < W; x += pg) { px(x - 1, wy - 5, 2, H, dark); px(x - 5, wy - 1, 10, 1, dark); px(x - 5, wy + 4, 10, 1, dark); }
        const nr = Math.round(V.vinyl * W * .8); for (let i = 0; i < nr; i++) { const sp = .4 + hash(i + 2), x = mod(hash(i) * W - V.go * 9 * sp, W), y = y0 + mod(hash(i + 70) * 99 + V.t * 7 * sp, y1 - y0), c = css(mix(pal[1], pal[6], .5)); px(x, y, 2, 1, c); if (i % 3 === 0) px(x + 2, y - 1, 4, 1, css(mix(mix(pal[1], night, .3), pal[6], .15))); }
        /* a tunnel at each new section. In its dark a certain Belgian detective may have left, or fetched, a bowler hat; the owner is never seen, bar a moustache in the glass now and then */
        const LONG = 3.6, calls = n => n > 0 && hash(n * 3.7 + 1) > .74, vain = hash(this.turn * 5.3 + 2) > .4;
        if (this.turn < 0) { this.turn = V.turns; this.guest = calls(this.turn); } else if (V.turns !== this.turn) { this.turn = V.turns; this.dark = 0; }
        if (this.guest && vain && this.nod !== this.turn && V.beat - V.beat0 > 16 && this.dark > LONG) { this.nod = this.turn; this.dark = 0; }
        this.dark += V.dt; if (this.dark > LONG / 2) this.guest = calls(this.turn);
        if (this.dark < LONG) { const q = this.dark, a = V.calm ? x0 : Math.round(x1 - q / .45 * (x1 - x0)), b = V.calm ? x1 : Math.round(x1 - (q - LONG + .45) / .45 * (x1 - x0)), l = Math.max(x0, a), rr = Math.min(x1, b), pit = mix(night, [6, 6, 16], .6), veiled = V.calm ? Math.min(1, q, LONG - q) : 1;
          for (let y = y0; y < y1; y++) { if (veiled < 1) { for (let x = l; x < rr; x++) if (BAYER[(y & 3) * 4 + (x & 3)] < veiled) px(x, y, 1, 1, css(pit)); } else px(l, y, rr - l, 1, css((y - y0) % 9 === 8 ? mix(pit, [60, 56, 84], .22) : pit)); }
          if (!V.calm) for (let k = 0; k < 4; k++) { const x = Math.round(mod(k * W * .45 - q * W * 1.5, W * 1.8) - W * .4), e = Math.min(rr, x + 14); if (e > Math.max(l, x)) { px(Math.max(l, x), y0 + 9, e - Math.max(l, x), 2, "#e9a552"); px(Math.max(l, x), y0 + 11, e - Math.max(l, x), 1, "#7a5038"); } }
          const seen = this.nod === this.turn && this.guest ? clamp(Math.min(q - .9, LONG - .7 - q) * 2.2, 0, 1) : 0; if (seen > 0) { const m = "x.............x|xx.....x.....xx|.xxx.xxxxx.xxx.|..xxxxxxxxxxx..|....xxx.xxx....".split("|"), mx = Math.round(W * (W > 130 ? .82 : .72)) - 7, my = Math.round(y1 - (y1 - y0) * .55), c = css(mix(pit, [222, 214, 226], .5 * seen)); m.forEach((o, y) => [...o].forEach((d, x) => { if (d === "x") px(mx + x, my + y, 1, 1, c); })); } }
        /* the compartment */
        const wall = mix(pal[4], [74, 40, 34], .5), wood = mix(wall, [176, 110, 70], .45), hi = css(mix(wood, pal[6], .3));
        px(0, 0, W, y0, css(wall)); px(0, y1, W, H, css(wall)); px(0, 0, x0, H, css(wall)); px(x1, 0, W, H, css(wall));
        const posts = W > 130 ? [x0 - 3, Math.round(W * .5) - 3, x1 - 1] : [x0 - 3, x1 - 1];
        px(x0 - 3, y0 - 4, x1 - x0 + 6, 4, css(wood)); px(x0 - 3, y0 - 4, x1 - x0 + 6, 1, hi); for (const p of posts) { px(p, y0 - 4, 5, y1 - y0 + 4, css(wood)); px(p, y0 - 3, 1, y1 - y0 + 3, hi); }
        px(0, y0 - 9, W, 2, hi);
        const cw = Math.round(W * .07 + 5), cu = mix(pal[5], pal[4], .45); for (const s of [0, 1]) for (let y = y0 - 7; y < y1; y++) { const t = (y - y0) / (y1 - y0), w = cw * (1 - Math.sin(clamp(t, 0, 1) * 3.1416) * .35) + Math.sin(V.beat * .785 + t * 3) * .8; px(s ? x1 - w + 3 : x0 - 3, y, w, 1, css(cu)); for (let k = 3; k < w; k += 5) px(s ? x1 + 3 - k : x0 - 3 + k, y, 2, 1, css(mix(cu, pal[4], .35))); if (y === Math.round(y0 + (y1 - y0) * .55)) px(s ? x1 - w + 3 : x0 - 3, y, w, 2, C[6]); }
        px(0, y1, W, 4, css(mix(wood, pal[6], .15))); px(0, y1, W, 1, hi); px(0, y1 + 4, W, 2, css(mix(wall, [0, 0, 0], .4))); for (let x = 4; x < W; x += 13) px(x, y1 + 10, 1, H, css(mix(wall, [0, 0, 0], .2)));
        const lx = Math.round(W * .67), sw = Math.round(Math.sin(V.beat * 1.5708) * 1.6), ly = y1 - 19, gl = 25 + V.low * 7, amber = [255, 190, 96], glow = css(mix(amber, wall, .5));
        for (let j = -gl; j < gl; j++) for (let k = -gl; k < gl; k++) { const q = Math.hypot(j, k) / gl; if (q < 1 && BAYER[(Math.round(ly + j) & 3) * 4 + (Math.round(lx + k) & 3)] < (1 - q) * .3) px(lx + k, ly + j + 4, 1, 1, glow); }
        px(lx - 4, y1 - 2, 9, 2, C[4]); for (let j = 0; j < 12; j++) px(lx + sw * j / 12, y1 - 3 - j, 1, 1, C[6]); for (let j = 0; j < 8; j++) px(lx + sw - 3 - j * .6, y1 - 22 + j, 7 + j * 1.2, 1, j > 6 ? "#fff0c8" : css(amber));
        const cx = Math.round(W * .46), cup = css(mix(pal[6], [255, 255, 255], .3)); px(cx - 5, y1 - 1, 12, 1, cup); px(cx - 3, y1 - 7, 8, 6, cup); px(cx + 5, y1 - 6, 2, 3, cup); px(cx - 2, y1 - 7, 6, 1, "#8a4a22"); px(cx - 3, y1 - 4, 8, 1, C[5]); for (let i = 0; i < 9; i++) px(cx + 1 + Math.sin(V.t * 2 + i * .7) * (1 + i * .25), y1 - 10 - i * 1.5, 1, 1, css(mix(pal[6], night, i * .08)));
        if (this.guest) { const X = Math.round(W * (W > 130 ? .82 : .8)), felt = "#453f58", deep = "#29243a", rim = "#e8ab68", sheen = "#7d7596"; /* the lamp lights it from the left */
          for (let y = -18; y < 0; y++) for (let x = -13; x < 13; x++) { const q = Math.hypot(x, y + 5) / 13; if (q < 1 && BAYER[mod(y1 + y, 4) * 4 + mod(X + x, 4)] < (1 - q) * .8) px(X + x, y1 + y, 1, 1, css(mix(amber, wall, .62))); }
          px(X - 4, y1 - 12, 9, 1, felt); px(X - 5, y1 - 11, 11, 2, felt); px(X - 6, y1 - 9, 13, 6, felt); px(X + 4, y1 - 10, 3, 7, deep); px(X + 5, y1 - 11, 1, 1, deep); px(X - 6, y1 - 5, 13, 2, "#8c3a4a"); px(X + 4, y1 - 5, 3, 2, "#5e2638");
          px(X - 8, y1 - 3, 17, 2, deep); px(X - 9, y1 - 4, 2, 2, felt); px(X + 8, y1 - 4, 2, 2, deep); px(X - 7, y1 - 1, 15, 1, "#171320");
          px(X - 9, y1 - 4, 1, 1, rim); px(X - 7, y1 - 3, 9, 1, rim); px(X - 6, y1 - 9, 1, 4, rim); px(X - 5, y1 - 11, 1, 2, rim); px(X - 4, y1 - 12, 5, 1, rim); px(X - 3, y1 - 10, 2, 3, sheen); px(X - 1, y1 - 11, 2, 1, sheen); }
        const zx = Math.round(W * .23), br = Math.sin(V.beat * .785) > 0 ? 1 : 0; /* asleep by the window */
        px(zx - 8, y1 - 6 - br, 16, 6 + br, C[6]); px(zx - 6, y1 - 7 - br, 12, 1, C[6]); px(zx + 5, y1 - 7, 7, 6, C[6]); px(zx + 5, y1 - 9, 2, 2, C[6]); px(zx + 10, y1 - 9, 2, 2, C[6]); px(zx + 6, y1 - 4, 2, 1, C[4]); px(zx + 10, y1 - 4, 2, 1, C[4]); px(zx - 10, y1 - 2, 9, 2, C[6]); px(zx - 4, y1 - 6 - br, 2, 3, C[5]); px(zx, y1 - 6 - br, 2, 3, C[5]);
      },
      note(e) { this.wire = 1; P.push({ x: W * .23 + 10, y: H * .72 - 14, vx: 3 + R() * 7, vy: -9 - (e.midi - 55) * .35, life: 2, c: css(PRGB[e.inf][5]), spr: NOTE_SPR[R() * 2 | 0] }); } },

    sea: { name: "Underwater",
      draw() {
        const top = mix(pal[1], [110, 215, 215], .62), deep = mix(pal[0], [10, 36, 78], .68), gy = Math.round(H * .8), wide = W > 130, at = f => mix(top, deep, f), noise = (x, k) => { const i = Math.floor(x), f = x - i, q = f * f * (3 - 2 * f); return hash(i + k) * (1 - q) + hash(i + 1 + k) * q; };
        sky(top, deep, 0, H, 9);
        for (let x = 0; x < W; x += 4) px(x, 1 + Math.sin(x * .2 + V.t * 1.4) * 1.5, 3, 1, css(mix(top, [255, 255, 255], .6)));
        for (let i = 0; i < 5; i++) { const w = 5 + hash(i) * 8 + V.low * 9; for (let y = 0; y < H * .78; y++) { const f = y / H, x = W * (.12 + i * .22) - y * .35 + Math.sin(V.t * .5 + i) * 7, c = css(mix(at(f), [255, 255, 235], .35)); for (let k = 0; k < w; k++) if (BAYER[(y & 3) * 4 + (Math.round(x + k) & 3)] < .42 - f * .45) dot(x + k, y, c); } }
        const wt = (V.t - V.sectionT) / 15; if (wt >= 0 && wt < 1) { const x = W + 45 - wt * (W + 110), y = H * .33 + Math.sin(V.t * .7) * 4, c = css(mix(deep, top, .25)), f = Math.sin(V.t * 2.2) * 4; disc(x, y, 27, c, .4); disc(x + 3, y + 4, 21, css(mix(deep, top, .5)), .32); disc(x, y - 1, 27, c, .33); for (let j = 0; j < 22; j++) px(x + 20 + j, y - 4 + j * .1 + f * j / 22, 2, 7 - j * .25, c); for (let j = 0; j < 9; j++) { px(x + 39 + j, y - 2 + f - j * .8, 2, 3, c); px(x + 39 + j, y - 1 + f + j * .6, 2, 3, c); } for (let j = 0; j < 9; j++) px(x - 6 + j * .7, y + 8 + j, 7 - j * .5, 1, c); px(x - 18, y, 2, 1, C[6]); }
        /* rocks fading into the blue, the farthest palest; sunlight catches their tops */
        [[.42, .3, 27, .5, 1], [.62, .17, 17, 1.1, 40]].forEach(([f, h, w, v, k]) => { const c = css(at(f)), l = css(mix(at(f), top, .3)); for (let x = 0; x < W; x++) { const u = x + V.go * v, y = Math.round(gy + 2 - H * h * (noise(u / w, k) ** 1.6 * .85 + noise(u / 6, k + 9) * .13)); px(x, y, 1, gy + 3 - y, c); px(x, y, 1, noise(u / 4, k + 5) > .5 ? 2 : 1, l); } });
        /* each influence brings its own shoal */
        const list = V.infs.length ? V.infs : ["base"]; list.slice(0, 8).forEach((id, n) => { const c = PRGB[id], dir = n % 2 ? -1 : 1, big = n % 3 === 1, cnt = big ? 2 : 5, bx = V.go * (5 + n % 3 * 2) + n * 47, by = H * (.24 + mod(n * .37, .5));
          for (let i = 0; i < cnt; i++) { const u = mod(bx + i * (big ? 26 : 9) + hash(i + n * 9) * 8, W + 40) - 20, x = Math.round(dir > 0 ? u : W - u), y = Math.round(by + (hash(i + n * 5) - .5) * 15 + Math.sin(V.t * 1.5 + i + n) * 2 - V.snare * 2 * (i % 2 ? 1 : -1)), t = Math.floor(V.t * 5 + i) % 2;
            if (big) { disc(x, y, 4, css(c[5]), 1); px(x - 1, y - 4, 2, 9, css(c[6])); px(x - dir * 6 - 1, y - 2 - t, 3, 5 + t * 2, css(c[1])); px(x + dir * 2, y - 1, 1, 1, "#14152e"); }
            else { px(x - 3, y, 6, 2, css(c[5])); px(x - 2, y - 1, 4, 1, css(c[5])); px(x - dir * 4 - 1, y - 1 + t, 2, 3 - t, css(c[1])); px(x + dir * 2, y, 1, 1, "#14152e"); } } });
        { const x = Math.round(W * .38), y = Math.round(H * .5 + Math.sin(V.beat * .785) * 4), t = Math.floor(V.beat * 4) % 2, beam = css(mix(top, [255, 250, 200], .7)); /* the cat has a submarine */
          for (let k = 0; k < 34; k++) for (let j = -k * .22; j <= k * .22; j++) if (BAYER[(Math.round(y + j) & 3) * 4 + ((x + k) & 3)] < .4 - k * .009) dot(x + 17 + k, y + 1 + j, beam);
          disc(x, y, 16, C[4], .54); disc(x, y - 1, 15, C[5], .5); px(x - 11, y - 6, 20, 1, C[6]); px(x - 5, y - 13, 9, 6, C[5]); px(x - 5, y - 13, 9, 1, C[6]); px(x + 1, y - 18, 1, 5, C[4]); px(x + 1, y - 18, 4, 1, C[4]); px(x - 19, y - 1 - t * 2, 2, 3 + t * 4, C[6]); px(x - 17, y, 2, 1, C[4]); px(x + 15, y - 1, 2, 4, C[6]);
          disc(x + 4, y, 5, C[4]); disc(x + 4, y, 4, css(mix(top, [255, 255, 255], .3))); px(x + 2, y - 1, 5, 4, C[6]); px(x + 2, y - 2, 1, 1, C[6]); px(x + 6, y - 2, 1, 1, C[6]); px(x + 3, y, 1, 1, C[4]); px(x + 5, y, 1, 1, C[4]); disc(x - 7, y, 2, C[4]);
          if (V.kick > .5 && P.length < 90) P.push({ x: x - 20, y, vx: -5, vy: -12, life: 2, c: C[6], bub: 1 }); }
        /* the sea floor: rippled sand with light playing over it, and a few big corals */
        const sand = mix(mix(pal[1], [236, 212, 160], .55), deep, .36), rise = x => gy + Math.sin(x * .045 + 1) * 2.4 + Math.sin(x * .11) * .8, tones = [0, .1, .2, .3, .4].map(k => css(mix(sand, deep, k))), glint = css(mix(sand, [255, 255, 232], .42)), rip = css(mix(sand, deep, .3));
        for (let x = 0; x < W; x++) { const y0 = Math.round(rise(x)); for (let y = y0; y < H; y++) { const q = (y - y0) / (H - gy) * 4; dot(x, y, tones[Math.min(4, Math.floor(q + BAYER[(y & 3) * 4 + (x & 3)]))]); } if (x % 2 === 0) for (let k = 0; k < 6; k++) { const y = Math.round(y0 + 3 + k * k * .9 + k * 3 + Math.sin(x * .1 + k * 2) * 1.2); if (y >= H) continue; if (Math.sin(x * .09 + k * 2.4 + V.t * .7) + Math.sin(x * .21 - k + V.t * .45) > .95) px(x, y, 2, 1, glint); else if (Math.sin(x * .13 + k * 1.9) > .3) px(x, y, 2, 1, rip); } }
        const hue = i => mix(rgb(["#ff7f7a", "#f7a0c4", "#ffc05c", "#b394ea"][i % 4]), deep, .16), sh = (c, k) => css(mix(c, deep, k)), hi = (c, k) => css(mix(c, [255, 255, 240], k));
        const fan = (x, y, z, i) => { const c = hue(i), m = css(c), d = sh(c, .3); px(x - 1, y - 4, 3, 5, d); for (let a = -5; a <= 5; a++) { const t = a * .23, L = z * (.86 + hash(a + i * 7) * .2) * (1 - Math.abs(a) * .045); for (let k = 3; k < L; k++) { const b = t + Math.sin(V.t * .6 + i) * .05 * k / L; px(x + Math.sin(b) * k, y - 2 - Math.cos(b) * k, a % 2 || k < L * .5 ? 1 : 2, 1, k > L - 2 ? hi(c, .4) : a % 2 ? d : m); } } for (const f of [.45, .72]) for (let t = -1.1; t < 1.1; t += .09) if (hash(Math.round(t * 30) + i) > .3) px(x + Math.sin(t) * z * f, y - 2 - Math.cos(t) * z * f, 1, 1, m); };
        const brain = (x, y, z, i) => { const c = hue(i), m = css(c), d = sh(c, .28), l = hi(c, .35); for (let j = 0; j < z; j++) { const w = Math.round(Math.sqrt(1 - (1 - (j + .6) / z) ** 2) * z * 1.35); for (let k = -w; k <= w; k++) { const g1 = Math.sin(k * .8 + Math.sin(j * .9 + i) * 2.2) > .55; px(x + k, y - z + j, 1, 1, j < 1 || (j < z * .4 && k < -w * .2 && !g1) ? l : g1 || k > w * .7 || j > z * .8 ? d : m); } } };
        const tubes = (x, y, z, i) => { const c = hue(i); [[-7, .7], [6, .8], [-3, 1], [2, .6]].forEach(([dx, f], n) => { const h = Math.round(z * f), b = V.bands[(n * 5 + i) % 20]; px(x + dx, y - h, 4, h, css(c)); px(x + dx + 3, y - h, 1, h, sh(c, .3)); px(x + dx, y - h, 1, h, hi(c, .2)); px(x + dx - 1, y - h - 1, 6, 2, hi(c, .25 + b * .4)); px(x + dx, y - h - 1, 4, 1, sh(c, .55)); }); };
        const table = (x, y, z, i) => { const c = hue(i); px(x - 2, y - z, 4, z, sh(c, .35)); [[0, 1], [-5, .62]].forEach(([dx, f], n) => { const w = Math.round(z * 1.1 * f), yy = y - Math.round(z * (n ? .55 : 1)); px(x + dx - w, yy, w * 2, 2, css(c)); px(x + dx - w + 2, yy - 1, w * 2 - 4, 1, hi(c, .35)); px(x + dx - w + 2, yy + 2, w * 2 - 4, 1, sh(c, .3)); for (let k = -w + 1; k < w; k += 3) px(x + dx + k, yy - 2, 1, 2, css(c)); }); };
        const home = (x, y) => { /* a clownfish keeps house in an anemone */ const c = hue(1), out = V.playing ? Math.max(0, Math.sin(V.beat * .785)) : .4, fx = Math.round(x + 2 + out * 9), fy = Math.round(y - 11 - out * 3), t = Math.floor(V.t * 5) % 2; px(fx - 3, fy - 1, 7, 4, "#ff8a3c"); px(fx - 2, fy - 2, 4, 1, "#ff8a3c"); px(fx - 1, fy - 1, 1, 4, "#fff6ea"); px(fx - 5, fy - 1 + t, 2, 3, "#ff8a3c"); px(fx + 2, fy - 1, 1, 4, "#fff6ea"); px(fx + 3, fy, 1, 1, "#14152e"); px(x - 7, y - 4, 15, 5, sh(c, .35)); for (let k = -5; k <= 5; k++) { const h = 8 + hash(k + 20) * 5; for (let j = 0; j < h; j++) px(x + k * 1.4 + k * j * .06 + Math.sin(V.t * 1.3 + k * .7 + j * .25) * j * .12, y - 3 - j, 2, 1, j > h - 3 ? hi(c, .55) : k % 2 ? css(c) : sh(c, .15)); } };
        for (const [f, dy, k, z, i] of wide ? [[.05, 3, fan, 25, 3], [.15, 5, brain, 8, 2], [.27, 4, tubes, 15, 0], [.6, 5, home, 0, 0], [.77, 3, table, 15, 2], [.88, 6, brain, 7, 0], [.97, 4, fan, 27, 1]] : [[.07, 3, fan, 26, 3], [.27, 7, brain, 7, 2], [.56, 6, home, 0, 0], [.76, 5, tubes, 14, 0], [.98, 4, fan, 23, 1]]) { const x = Math.round(W * f), y = Math.round(rise(W * f)) + dy; px(x - 9, y, 19, 1, rip); k(x, y, z, i); }
        { const x = Math.round(W * .43), y = gy + 8, c = "#f0785a"; px(x - 3, y, 7, 1, c); px(x, y - 2, 1, 2, c); px(x - 2, y + 1, 2, 2, c); px(x + 1, y + 1, 2, 2, c); px(x, y, 1, 1, "#ffd2a8"); }
        /* tall kelp frames the view */
        for (const e of [0, 1]) for (let i = 0; i < (wide ? 3 : 2); i++) { const x = e ? W - 2 - i * 7 : 1 + i * 7, h = H * (.42 - i * .09) + V.bands[(i * 4 + e * 7) % 20] * 7, c = css(mix(mix([58, 140, 104], pal[2], .15), deep, .3 + i * .12)), d = css(mix([40, 100, 88], deep, .45)); for (let j = 0; j < h; j++) { const q = x + Math.sin(j * .09 + V.beat * .785 + i * 2 + e) * j * .06; px(q, H - j, 2, 1, d); if (j % 8 < 5 && j > 6) { const w = [2, 4, 5, 4, 2][j % 8], left = (j >> 3) % 2; px(left ? q - w : q + 2, H - j, w, 1, c); } } }
      },
      note(e) { const x = W * (.1 + mod(e.midi - 55, 34) / 34 * .8); for (let i = 0; i < 3; i++) P.push({ x: x + i * 3, y: H * .84 + i * 4, vx: 0, vy: -17 - R() * 8, life: 3.4, c: css(mix(PRGB[e.inf][5], [255, 255, 255], .4)), bub: i ? 1 : 2 }); } },

    bars: { name: "Records", /* a record corner: the hi-fi's display is an equaliser, and a cat sleeps on the warm amplifier */
      peaks: new Float32Array(64), pop: {}, spin: 0, speed: 0,
      draw() {
        const wide = W > 130, X = W >> 1, D = Math.round(H * (wide ? .76 : .5)), AW = 76, AH = 34, ax = X - 38, ay = D - AH, night = [22, 14, 34];
        const wall = mix(mix(mix(pal[4], pal[3], .3), [104, 62, 62], .42), night, .22), wallD = css(mix(wall, night, .22)), wood = mix(mix(pal[3], [150, 92, 66], .72), night, .22), woodC = css(wood), woodD = css(mix(wood, night, .45)), woodL = css(mix(wood, [255, 214, 160], .4)), hole = css(mix(mix(wall, night, .6), pal[4], .2)), amber = [255, 200, 128], cream = "#fff0dc";
        px(0, 0, W, D, css(wall)); for (let x = X % 14; x < W; x += 14) px(x, 0, 1, D, wallD);
        /* a round paper lamp, and the light it throws */
        const right = ax + AW, sx = wide ? right + 5 : 0, lx = wide ? Math.round((sx + 27 + W) / 2) : 13, ly = wide ? D - 17 : D - 52, lit = .5 + V.low * .25;
        glow(lx, ly, wide ? 48 : 34, css(mix(wall, amber, .42)), lit); glow(X, ay - 2, 44, css(mix(wall, pal[5], .3)), .3 + V.mid * .3, .6);
        /* the influences as record sleeves on a ledge; a note nudges its own */
        const free = ay - 17, ledge = Math.round(free - Math.max(0, free - 27) * .4) - 3, n = Math.min(V.infs.length || 1, Math.floor((W - 8) / 20)), x0 = Math.round(X - n * 10 + 1);
        for (let i = 0; i < n; i++) { const id = infAt(i), p = this.pop[id] = Math.max(0, (this.pop[id] || 0) - V.dt * 3), up = p > .45 && !V.calm ? 1 : 0, x = x0 + i * 20, y = ledge - 17 - up, c = PRGB[id] || PRGB.base;
          if (id === V.leader) { disc(x + 13, y + 8, 7, "#1c1626"); disc(x + 13, y + 8, 5, "#2d2438"); } px(x, y, 17, 17, css(mix(c[0], c[4], .45))); px(x, y, 17, 1, css(mix(c[6], c[1], .35))); px(x, y, 1, 17, css(mix(c[6], c[1], .5))); px(x + 1, y + 13, 16, 4, css(mix(c[1], c[4], .35))); icon(id, x + 3, y + 3); }
        { const w = wide ? Math.min(W - 16, Math.max(118, n * 20 + 24)) : W - 10, a = X - (w >> 1); px(a, ledge, w, 2, woodC); px(a, ledge, w, 1, woodL); px(a, ledge + 2, w, 1, wallD);
          if (n * 20 + 22 < w) { const q = a + w - 9, leaf = mix([86, 150, 104], pal[2], .2); for (let v = 0; v < 5; v++) for (let j = 0; j < 6 + hash(v + 3) * 9; j++) px(q - 4 + v * 2.3 + Math.sin(j * .8 + v) + (v - 2) * Math.min(j, 3) * .5, ledge - 8 + j - (v % 2), 2, 1, css((j + v) % 3 ? leaf : mix(leaf, night, .35))); px(q - 2, ledge - 5, 7, 5, css([196, 112, 78])); px(q - 3, ledge - 6, 9, 1, css([222, 146, 106])); } }
        /* the sideboard, full of records */
        const spines = (a, b, y, h) => { px(a, y, b - a, h, hole); for (let x = a + 1, i = 0; x < b - 2; i++) { const s = hash(i + a * .7), w = s > .7 ? 3 : 2, k = Math.round(hash(i * 3 + a) * 3), c = PRGB[infAt(i % Math.max(1, V.infs.length))] || pal; if (s > .06) { px(x, y + 2 + k, w, h - 2 - k, css(mix(mix(c[[1, 2, 5, 3, 6][i % 5]], wall, .3), night, .22))); if (w > 2) px(x + 1, y + 6 + k, 1, 4, css(mix(c[6], wall, .4))); } x += w + (s > .9 ? 1 : 0); } };
        const base = wide ? D : D + 32; px(0, D, W, H - D, woodD); if (!wide) { px(3, D + 3, W - 6, 29, hole); glow(X, D + 20, 34, css(mix(wall, amber, .2)), .5, .6); px(0, base, W, 1, woodL); px(0, base + 1, W, 2, woodC); }
        const bays = wide ? Math.max(3, Math.round(W / 52)) : 2, bw = (W - 3) / bays; for (let i = 0; i < bays; i++) spines(Math.round(3 + i * bw), Math.round(i * bw + bw), base + 5, H - base); px(0, D, W, 3, woodC); px(0, D, W, 1, woodL);
        /* speakers */
        const box = (x, y, w, h) => { const c = x + (w >> 1), r = Math.floor(w * .36); px(x, y - h, w, h, woodC); px(x, y - h, w, 1, woodL); px(x, y - h, 1, h, woodL); px(x + 2, y - h + 2, w - 4, h - 4, "#231b2b"); disc(c, y - r - 4, r, "#4b4054"); disc(c, y - r - 4, r - 2 + (V.kick > .5 ? 1 : 0), "#2e2538"); disc(c, y - r - 4, 2 + (V.kick > .5 ? 1 : 0), C[5]); disc(c, y - h + (h > 30 ? 9 : 6), h > 30 ? 4 : 2, "#4b4054"); disc(c, y - h + (h > 30 ? 9 : 6), V.snare > .4 ? 2 : 1, C[6]); };
        /* the turntable: the arm travels inwards through the section */
        this.speed += ((V.playing ? 1 : 0) - this.speed) * Math.min(1, V.dt * 2.5); this.spin += V.dt * this.speed * (V.calm ? .8 : 3.2);
        const deck = (cx, y) => { const l = cx - 23, rx = cx - 5, ry = y - 14, R1 = 16, sq = .42; px(l, y - 5, 46, 4, woodC); px(l, y - 5, 46, 1, woodL); px(l + 3, y - 1, 5, 1, "#1c1626"); px(l + 38, y - 1, 5, 1, "#1c1626"); for (let j = 0; j < 17; j++) { const e = Math.round((16 - j) * .22); px(l + e, y - 22 + j, 46 - e * 2, 1, j ? css(mix(wood, [70, 50, 62], .5)) : woodL); }
          disc(rx, ry + 1, R1 + 1, "#8d8598", sq); disc(rx, ry, R1, "#17121f", sq); ring(rx, ry, 13, "#2f2639", sq); ring(rx, ry, 9, "#2f2639", sq);
          for (let j = -7; j <= 7; j++) for (let i = -R1; i <= R1; i++) { const u = i / R1, v = j / (R1 * sq), d = Math.hypot(u, v); if (d < .96 && d > .4 && Math.abs(Math.sin(Math.atan2(v, u) - .7)) < .2) px(rx + i, ry + j, 1, 1, "#4a3f58"); }
          disc(rx, ry, 5, C[5], sq); disc(rx, ry, 0, cream); px(rx + Math.cos(this.spin) * 3.4, ry + Math.sin(this.spin) * 1.4, 2, 1, C[4]); for (const o of [0, 3.14]) px(rx + Math.cos(this.spin + o) * 11, ry + Math.sin(this.spin + o) * 4.6, 2, 1, "#6d6080");
          const f = V.playing ? clamp((V.beat - V.beat0) / 32, 0, 1) : -.25, px0 = cx + 17, py0 = y - 19, tx = rx + 13 - f * 6, ty = ry + 3.5 - f * 1.5; disc(px0, py0, 2, "#c9c3d6", .8); for (let k = 0; k <= 16; k++) px(px0 + (tx - px0) * k / 16, py0 - 1 + (ty - py0) * k / 16, 1, 1, "#efeaf6"); px(tx - 1, ty - 1, 3, 2, "#c9c3d6"); px(l + 39, y - 9, 3, 2, V.kick > .5 ? C[6] : C[1]); };
        if (wide) { const both = W > 222; if (both) box(ax - 80, D, 26, 40); deck(both ? ax - 27 : Math.round(ax / 2), D); box(sx, D, 26, 40); } else { box(4, base, 19, 27); deck(X, base); box(W - 23, base, 19, 27); }
        /* the lamp itself */
        const globe = css(mix(mix(amber, [255, 246, 224], .55), pal[6], .2)); if (wide) { px(lx - 3, D - 3, 7, 3, woodD); px(lx, D - 10, 1, 8, woodD); } else px(lx, ledge + 2, 1, ly - ledge - 6, woodD); if (lx < W - 4) { disc(lx, ly, 8, css(mix(amber, wall, .2))); disc(lx, ly, 7, globe); for (const j of [-4, 0, 4]) { const w = Math.round(Math.sqrt(49 - j * j)); px(lx - w, ly + j, w * 2 + 1, 1, css(mix(amber, [255, 240, 210], .3))); } }
        /* the amplifier, with the music on its display */
        px(ax + 4, D - 1, 6, 1, "#120d18"); px(ax + AW - 10, D - 1, 6, 1, "#120d18"); px(ax, ay, AW, AH - 1, woodC); px(ax, ay, AW, 1, woodL); px(ax + 2, ay + 2, AW - 4, AH - 5, "#c2b8c6"); px(ax + 2, ay + 2, AW - 4, 1, "#eee6ee"); const gx = ax + 5, gy = ay + 24, glass = mix(pal[4], [10, 8, 20], .72); px(gx - 1, ay + 4, 68, 21, "#6b6076"); px(gx, ay + 5, 66, 19, css(glass));
        for (let i = 0; i < 16; i++) { const v = Math.round(clamp(V.bands[Math.floor(i / 16 * 22)] * 1.05, 0, 1) * 6), x = gx + 2 + i * 4; this.peaks[i] = Math.max(v, this.peaks[i] - V.dt * 5); for (let b = 0; b < 6; b++) { const f = b / 5, c = f < .5 ? mix(pal[2], pal[1], f * 2) : mix(pal[1], pal[5], f * 2 - 1); px(x, gy - 3 - b * 3, 3, 2, css(b < v ? mix(c, [255, 255, 255], .12) : mix(glass, c, .13))); } const k = Math.round(this.peaks[i]); if (k > 0) px(x, gy - k * 3, 3, 1, C[6]); }
        disc(ax + 9, ay + 28, 2, "#5a5066"); px(ax + 9, ay + 26, 1, 2, cream); disc(ax + AW - 10, ay + 28, 2, "#5a5066"); px(ax + AW - 10 + Math.round(V.low * 2), ay + 26, 1, 2, cream); for (let i = 0; i < 6; i++) px(X - 14 + i * 5, ay + 27, 3, 2, i === Math.floor(mod(V.beat, 6)) && V.playing ? C[5] : "#8d8396");
        /* the cat: breathes, flicks an ear, taps its tail, and opens one eye when a section begins */
        { const y = ay, br = Math.sin(V.t * 1.3) > 0 ? 1 : 0, fur = "#f2b27a", furD = "#cf8455", furL = "#fff1df", ink = "#4a2b35", x = X + 3, tap = V.playing && !V.calm && V.beat % 2 < .35 ? 1 : 0, peek = V.sectionT > 0 && V.t - V.sectionT > .3 && V.t - V.sectionT < 2.4;
          for (let j = 0; j < 11 + br; j++) { const q = 1 - (j + .5) / (11 + br), w = Math.round(Math.sqrt(1 - q * q) * 15); px(x + 3 - w, y - 11 - br + j, w * 2 + 1, 1, j > 8 + br ? furD : fur); } for (const o of [0, 5, 10]) px(x + 2 + o, y - 11 - br + (o >> 3), 2, 4 - (o >> 3), furD);
          for (let k = 0; k < 19; k++) px(x + 19 - k, y - 3 + (k > 14 ? 0 : 0), 1, 3, k % 6 > 3 ? furD : fur); px(x + 19, y - 5, 2, 4, fur); px(x - 2, y - 4 - tap, 3, 3, furL); px(x + 1, y - 4, 3, 1, furD);
          const hx = x - 12, hy = y - 7, tw = V.snare > .5 && !V.calm ? 1 : 0; for (const s of [-1, 1]) for (let j = 0; j < 5; j++) { const w = j + 1, l = s < 0 ? hx - 7 : hx + 8 - w; px(l + (s > 0 ? tw : 0), hy - 9 + j, w, 1, fur); if (j > 1 && j < 4) px(l + (s < 0 ? 1 : w - 2 - (j - 2)) + (s > 0 ? tw : 0), hy - 9 + j, j - 1, 1, "#f08f8f"); }
          [6, 7, 8, 9, 9, 9, 9, 9, 8, 7, 5].forEach((w, j) => px(hx - w, hy - 6 + j, w * 2 + 1, 1, fur)); for (const o of [-3, 0, 3]) px(hx + o, hy - 6, 1, o ? 2 : 3, furD); px(hx - 3, hy + 1, 7, 4, furL); px(hx - 4, hy + 2, 9, 2, furL);
          for (const s of [-1, 1]) { const e = hx + s * 5 - 1; if (peek && s > 0) { px(e, hy - 1, 3, 3, ink); px(e, hy - 1, 1, 1, "#ffffff"); } else { px(e - 1, hy, 1, 1, ink); px(e, hy + 1, 3, 1, ink); px(e + 3, hy, 1, 1, ink); } px(hx + s * 7 - 1, hy + 3, 2, 1, "#f59a94"); } px(hx, hy + 1, 1, 1, "#d9686e"); px(hx - 1, hy + 2, 1, 1, ink); px(hx + 1, hy + 2, 1, 1, ink); px(hx - 7, y - 2, 6, 2, furL); px(hx + 2, y - 2, 6, 2, furL); }
        /* dust in the lamplight: more of it with more crackle */
        for (let i = 0; i < V.vinyl * 26; i++) { const x = mod(hash(i) * 80 + Math.sin(V.t * .3 + i) * 4, 80) - 40, y = mod(hash(i + 40) * 60 - V.t * (1 + hash(i)), 60) - 40; if (lx + x < W && Math.sin(V.t + i * 2) > -.3) px(lx + x, ly + y, 1, 1, css(mix(wall, amber, .65))); }
      },
      note(e) { this.pop[e.inf] = 1; const w = W > 130, D = H * (w ? .76 : .5); P.push({ x: w ? ((W >> 1) - 38) * (W > 222 ? .72 : .45) + R() * 8 : W * .5 + (R() < .5 ? -1 : 1) * (34 + R() * 6), y: w ? D - 24 : D + 2, vx: (R() - .5) * 5, vy: -9 - (e.midi - 55) * .3, life: 2, c: css(PRGB[e.inf][5]), spr: NOTE_SPR[R() * 2 | 0] }); } },

    drive: { name: "Drive", /* a low, wide coupe of our own design on a quiet road at dusk; keep the view sparse */
      draw() {
        const wide = W > 130, X = W >> 1, hy = Math.round(H * (wide ? .5 : .54)), deep = H - hy, night = [22, 16, 44], bend = Math.sin(V.go * .11) * W * .2 + Math.sin(V.go * .043) * W * .1, far = V.go * 2.1, amber = [255, 190, 112];
        const half = p => 1.5 + p * W * (wide ? .56 : 1), mid = p => X + bend * (1 - p) ** 2 - half(p) * .5; /* we keep to the right-hand lane */
        /* a big low sun behind the city, whose heights follow the music */
        const low = mix(mix(pal[1], [255, 140, 96], .45), night, .16), top = mix(pal[0], night, .55); sky(top, low, 0, hy, 9); stars(12, H * .26, 0);
        const sx = X + bend * .6 + W * .12, r = Math.min(H * .2, W * .24) + V.low * 2; glow(sx, hy - r * .7, r * 1.9, css(mix(low, [255, 220, 160], .4)), .45); disc(sx, hy - r * .7, r, css(mix(pal[6], [255, 206, 140], .55)));
        for (let i = 0; i < 3; i++) { const x = mod(hash(i + 2) * W - V.t * (.8 + i * .3), W + 60) - 40, y = hy - r * (.75 + i * .42); px(x, y, 34, 1, css(mix(low, top, .35))); px(x + 7, y - 1, 17, 1, css(mix(low, top, .35))); }
        const back = css(mix(mix(pal[3], night, .5), low, .32)), front = mix(pal[4], night, .45), frontC = css(front); for (let l = 0; l < 2; l++) { const bw = 12 + l * 5, off = -bend * (.5 + l * .3) + 400; for (let i = Math.floor(off / bw) - 1; i < (off + W) / bw + 1; i++) { const x = Math.round(i * bw - off), h = Math.round(4 + hash(i + l * 50) * H * (.11 - l * .05) + V.bands[mod(i * 3, 22)] * H * (.07 - l * .035)); px(x, hy - h, bw - (l ? 2 : 0), h, l ? frontC : back); if (l) for (let k = 0; k < h / 5 - 1; k++) if (hash(i * 7 + k * 3) > .5) px(x + 3 + hash(i + k * 5) * (bw - 9), hy - h + 3 + k * 5, 2, 2, css(mix(front, amber, .4 + V.bands[mod(i * 3 + k, 22)] * .5))); } }
        /* the road through dark fields */
        const land = css(mix(front, low, .1)), tar = mix(pal[4], [46, 38, 62], .7), tarC = css(tar), line = css(mix(low, [255, 236, 200], .45));
        for (let y = hy; y < H; y++) { const p = (y - hy + .5) / deep, w = 1 / (p + .05) * 1.6 + far, c = mid(p), h = half(p), e = Math.max(1, p * 2.4); px(0, y, W, 1, land); px(c - h - e, y, (h + e) * 2, 1, line); px(c - h, y, h * 2, 1, tarC); if (mod(w, 2) < 1) px(c - Math.max(.5, p * 1.4), y, Math.max(1, p * 2.8), 1, line); }
        /* now and then a street lamp or a billboard */
        const G = 2.6, first = Math.ceil(far / G); for (let k = first + 9; k >= first; k--) { const d = (k * G - far) / 1.6, p = 1 / Math.max(.3, d) - .05; if (p < .02 || p > 1.25 || mod(k, 3)) continue; const j = k / 3, side = mod(j, 2) ? 1 : -1, y = hy + p * deep, x = mid(Math.min(1, p)) + side * (half(p) + p * 12 + 2), t = Math.max(1, Math.round(p * 3));
          if (mod(j, 4) === 1 && V.infs.length) { const id = infAt(j >> 2), z = clamp(Math.round(p * 4), 1, 3), bx = Math.round(x + side * z * 3 - z * 6), by = Math.round(y - p * H * .3 - z * 12); px(x + side * z * 3, by + z * 12, t, y - by - z * 12, frontC); px(bx - 1, by - 1, z * 12 + 2, z * 12 + 2, css(PRGB[id][5])); px(bx, by, z * 12, z * 12, frontC); const ic = ICONS[id], col = { a: ic[0], l: ic[1], m: ic[2], d: ic[3], D: ic[3] }; ic[4].split("|").forEach((row, v) => [...row].forEach((ch, u) => { if (ch !== ".") px(bx + z + u * z, by + z + v * z, z, z, col[ch]); })); }
          else { const h = p * H * .42, gx = x - side * p * 12; px(x, y - h, t, h, frontC); px(side > 0 ? x - p * 13 : x, y - h, p * 13 + t, t, frontC); glow(gx + p * 2, y - h + t, 3 + p * 14, css(mix(low, amber, .5)), .3); px(gx - p * 3, y - h + t, p * 7 + 1, t, "#fff1c9"); } }
        /* the car: a flat wedge, wide at the hips, with one long light across the tail */
        const F = .68, /* the car is two and a half times as wide as it is tall */ cy = Math.round(W * S <= 600 || H * S <= 450 ? H - V.foot / S - 7 : H * .89), cx = Math.round(X + Math.sin(V.beat * .39) * 2 - bend * .04), lean = V.calm ? 0 : Math.cos(V.go * .11) * .9, hop = V.kick > .55 && !V.calm ? 1 : 0, base = mix(rgb("#f0463c"), pal[5], .1), hi = css(mix(base, [255, 232, 200], .55)), body = css(mix(base, night, .08)), side = css(mix(base, night, .4)), dark = css(mix(base, night, .68)), rub = "#0f0c18", brake = V.snare > .35, red = brake ? "#ffc2ae" : "#ff5148";
        const bar = (up, hw, h, c, dx = 0) => { const w = Math.round(hw * F); px(cx - w + dx, cy - up - hop, w * 2 + 1, h, c); };
        for (let k = 0; k < 20; k++) { const y = cy - 15 - k, w = (30 - k * .9) * F, c = cx + (mid(clamp((y - hy) / deep, 0, 1)) + half(clamp((y - hy) / deep, 0, 1)) * .5 - X) * .8; if (y > hy + 2) for (let x = -w; x < w; x++) if (BAYER[mod(y, 4) * 4 + mod(Math.round(c + x), 4)] < .3 - k * .013 - Math.abs(x) / w * .1) px(c + x, y, 1, 1, css(mix(tar, amber, .32))); } /* headlights on the road ahead */
        { const w = Math.round(40 * F); px(cx - w, cy - 1, w * 2 + 1, 3, css(mix(tar, [6, 4, 14], .75))); glow(cx, cy + 3, 34 * F, css(mix(tar, [255, 80, 72], .5)), brake ? .75 : .45, .15); }
        for (const s of [-1, 1]) { const w = Math.round(13 * F), l = s < 0 ? cx - Math.round(37 * F) : cx + Math.round(37 * F) - w + 1; px(l, cy - 8, w, 9, rub); px(l + 1, cy + 1, w - 2, 1, rub); for (let k = 2; k < w - 1; k += 3) px(l + k, cy - 3, 1, 4, "#2c2638"); } /* fat tyres */
        const tilt = Math.round(lean); /* the cabin leans a pixel into the bends */
        bar(19, 9, 1, hi, tilt); bar(18, 12, 1, body, tilt); for (let j = 0; j < 5; j++) { bar(17 - j, 14 + j * 2.6, 1, j ? body : side, tilt); bar(17 - j, 12 + j * 1.7, 1, css(mix(low, night, .72 - j * .05)), tilt); }
        { const nod = V.playing && !V.calm ? Math.floor(V.beat) % 2 : 0, a = cx + tilt - Math.round(7 * F), b = cx + tilt + Math.round(7 * F), y = cy - 17 - hop; px(a - 2, y + 2 + nod, 5, 3 - nod, "#f3e6d4"); px(a - 2, y + 1 + nod, 1, 1, "#f3e6d4"); px(a + 2, y + 1 + nod, 1, 1, "#f3e6d4"); px(b - 2, y + 3 - nod, 5, 2 + nod, "#8796b3"); px(b - 3, y + 2 - nod, 1, 3, "#2b2d42"); px(b + 3, y + 2 - nod, 1, 3, "#2b2d42"); px(b, y + 3 - nod, 1, 2, "#fbf6ea"); }
        for (const [u, a, b, c] of [[14, 27, 32, hi], [13, 24, 35, body], [12, 22, 36, body]]) for (const s of [-1, 1]) { const l = Math.round((s < 0 ? -b : a) * F), w = Math.round((b - a) * F) + 1; px(cx + l, cy - u - hop, w, 1, c); } /* swollen hips */
        bar(12, 23, 1, side); bar(11, 38, 2, body); bar(11, 25, 1, hi); bar(10, 25, 1, dark); bar(9, 38, 4, body); bar(9, 34, 4, dark); bar(5, 37, 1, side); bar(4, 25, 2, dark); /* a lip, and a dark tail between the hips */
        bar(8, 32, 1, red); if (brake) bar(7, 32, 1, "#ff7a66"); for (const s of [-1, 1]) { const w = Math.round(8 * F), x = s < 0 ? cx - Math.round(33 * F) : cx + Math.round(33 * F) - w + 1; px(x, cy - 9 - hop, w, 3, red); px(s < 0 ? x : x + w - 2, cy - 8 - hop, 2, 1, "#ffe3d2"); }
        for (const o of [-1, 1]) px(cx + 6 * o - 1 + tilt, cy - 19 - hop, 2, 2, C[6]); for (const o of [-1, 1]) px(cx + 6 * o - 1, cy - 11 - hop, 2, 1, C[6]); /* racing stripes */
        px(cx - 4, cy - 6 - hop, 9, 2, C[6]); for (const o of [-3, 1]) px(cx + o, cy - 3 - hop, 3, 3, "#cfc6d8"), px(cx + o + 1, cy - 2 - hop, 1, 1, rub);
      },
      note(e) { const w = W > 130, cy = W * S <= 600 || H * S <= 450 ? H - V.foot / S - 7 : H * .89; P.push({ x: W / 2 + (R() - .5) * 30, y: cy - 24, vx: (R() - .5) * 14, vy: -10 - (e.midi - 55) * (w ? .35 : .5), life: 2, c: css(PRGB[e.inf][5]), spr: NOTE_SPR[R() * 2 | 0] }); } },

    window: { name: "Rain", drops: [],
      draw() {
        const x0 = Math.round(W * (W > 130 ? .2 : .1)), x1 = W - x0, y0 = Math.round(H * .19), sill = Math.round(H * .63), desk = Math.round(H * .76), dusk = [24, 30, 58], room = [52, 30, 34];
        sky(mix(pal[0], dusk, .55), mix(pal[1], dusk, .4), y0, sill, 7);
        /* out of focus: a wet street, lit by the music */
        for (let l = 0; l < 2; l++) { const bw = 13 + l * 4; for (let i = 0; i < (x1 - x0) / bw + 1; i++) { const x = x0 + i * bw, h = (sill - y0) * (.26 + hash(i + l * 30) * (.42 - l * .2)); px(x, sill - h, bw, h, css(mix(pal[3 + l], dusk, .5 - l * .15))); for (let k = 0; k < h / 7 - 1; k++) for (let m = 0; m < 2; m++) if (hash(i * 9 + k * 3 + m + l) > .5) px(x + 2 + m * 5, sill - h + 3 + k * 7, 3, 3, css(mix(pal[3 + l], pal[m ? 5 : 1], .25 + V.bands[(i * 3 + k) % 20] * .7))); } }
        for (let i = 0; i < 6; i++) { const x = x0 + mod(hash(i) * 200 + V.go * (i % 2 ? 5 : -4), x1 - x0); disc(x, sill - 4 - hash(i + 3) * 5, 2 + i % 2, css(mix(i % 2 ? [255, 110, 100] : [255, 235, 180], dusk, .35))); }
        /* rain: still beads, runners, and one long drop for every note */
        const wet = css(mix(pal[1], [225, 240, 255], .7)), gw = x1 - x0, gh = sill - y0; for (let i = 0; i < gw * gh / 90; i++) px(x0 + hash(i + 7) * gw, y0 + hash(i + 77) * gh, 1, 1, i % 3 ? css(mix(pal[1], dusk, .1)) : wet);
        for (let i = 0; i < (V.thin ? 9 : 20); i++) { const q = V.t * (.12 + hash(i) * .25) + hash(i + 20), n = Math.floor(q), y = (q - n) ** 1.6 * gh, len = 3 + hash(i + 4) * 7; px(x0 + hash(i + n * 13) * gw, y0 + Math.max(0, y - len), 1, Math.min(len, y), css(mix(pal[1], dusk, .05))); px(x0 + hash(i + n * 13) * gw, y0 + y, 1, 2, wet); }
        this.drops = this.drops.filter(d => { d.y += V.dt * d.v * (Math.sin(d.y * .4 + d.x) > .2 ? 1.6 : .5); const x = x0 + 3 + d.u * (gw - 7), top = Math.max(y0, d.y - 16); px(x, top, 1, d.y - top, css(mix(d.c, pal[1], .4))); px(x - (d.y % 9 < 4 ? 1 : 0), d.y - 1, 2, 3, css(d.c)); px(x, d.y - 1, 1, 1, "#ffffff"); return d.y < sill - 1; });
        /* wall, frame and curtains */
        const wall = css(mix(pal[4], room, .55)), dim = css(mix(pal[4], room, .3)), wood = css(mix(pal[3], [122, 74, 52], .65)), edge = css(mix(pal[6], [214, 160, 112], .55));
        px(0, 0, W, y0, wall); px(0, y0, x0, H, wall); px(x1, y0, x0 + 1, H, wall); px(0, sill, W, H - sill, wall); for (let x = 3; x < W; x += 9) { px(x, 0, 1, y0 - 2, dim); px(x, sill + 4, 1, H, dim); if (x < x0 - 2 || x > x1 + 2) px(x, y0 - 2, 1, H, dim); }
        px(x0 - 3, y0 - 3, gw + 6, 3, wood); px(x0 - 3, y0, 3, gh, wood); px(x1, y0, 3, gh, wood); px(W / 2 - 1, y0, 2, gh, wood); px(x0, y0 + gh * .36, gw, 2, wood); px(x0 - 3, y0 - 3, gw + 6, 1, edge);
        for (const s of [0, 1]) for (let j = 0; j < gh + 6; j++) { const w = 7 + Math.abs(j / gh - .62) * 9 + Math.sin(j * .12 + V.t * .5) * .8, x = s ? x1 + 5 - w : x0 - 5; px(x, y0 - 3 + j, w, 1, css(mix(pal[2], room, .3))); px(x + 2, y0 - 3 + j, 1, 1, css(mix(pal[3], room, .3))); px(x + w * .6, y0 - 3 + j, 1, 1, css(mix(pal[3], room, .3))); } px(x0 - 9, y0 - 5, gw + 18, 2, C[5]);
        px(x0 - 8, sill, gw + 16, 4, wood); px(x0 - 8, sill, gw + 16, 1, edge); px(x0 - 6, sill + 4, gw + 12, 1, dim);
        const lx = Math.round(W * (W > 130 ? .83 : .84)); glow(lx, desk - 20, H * (W > 130 ? .25 : .17), css(mix(mix(pal[4], room, .4), [255, 200, 120], .42)), .5 + V.low * .3);
        /* influences stand on the sill */
        const room4 = Math.max(1, Math.floor((gw * .5 - 14) / 13)); V.infs.slice(0, room4).forEach((id, i) => icon(id, W / 2 + 6 + i * 13, sill - 10 - (V.kick > .5 && i % 2 === Math.floor(V.beat) % 2 ? 1 : 0)));
        { /* the cat watches the rain */ const x = Math.round(x0 + gw * .27), y = sill, c = css(mix(pal[6], dusk, .22)), sw = Math.sin(V.beat * 1.57) * 4, up = V.hat > .5 ? 1 : 0; disc(x, y - 5, 6, c, .85); px(x - 6, y - 5, 13, 5, c); px(x - 4, y - 15, 9, 7, c); px(x - 4, y - 17 - up, 2, 3, c); px(x + 3, y - 17, 2, 3, c); for (let j = 0; j < 12; j++) px(x + 5 + sw * (j / 12) ** 2, y - 1 + j, 2, 1, c); px(x - 3, y - 9, 7, 1, C[5]); }
        /* desk, an open picture book, lamp and tea */
        const rx = Math.round(W * (W > 130 ? .47 : .4)), ry = desk + 1;
        px(0, desk, W, H, css(mix(pal[4], [84, 48, 38], .6))); px(0, desk, W, 1, edge); for (let i = 0; i < 9; i++) px(hash(i) * W, desk + 4 + i * 3, 12 + hash(i + 3) * 24, 1, css(mix(pal[4], [64, 36, 32], .7)));
        { const x = rx + (W > 130 ? 11 : 5), y = ry + 1, paper = css(mix([255, 246, 226], room, .1)), paperD = css(mix([232, 208, 180], room, .18)), ink = css(mix([120, 96, 104], room, .1)), cover = css(mix(pal[1], [120, 50, 56], .4)), bar = V.playing ? mod(V.beat, 16) / 1.4 : 9; /* a page turns every four bars */
          for (let j = 0; j < 14; j++) { const o = Math.round((13 - j) * .22), w = 19 - o; px(x - w - 1, y + j, w * 2 + 3, 1, cover); } for (let j = 0; j < 13; j++) { const o = Math.round((12 - j) * .22), w = 18 - o; px(x - w, y - 1 + j, w * 2 + 1, 1, paper); px(x - 1, y - 1 + j, 3, 1, paperD); } px(x - 18, y + 12, 37, 1, paperD); px(x, y - 1, 1, 14, ink);
          icon(V.leader, x - 14, y + 1); for (let j = 0; j < 4; j++) px(x + 4, y + 1 + j * 3, j === 3 ? 6 : 10 + (j & 1), 1, ink);
          if (bar < 1 && !V.calm) { const c = Math.cos(bar * 3.1416), h = Math.sin(bar * 3.1416) * 7; for (let k = 0; k < 17; k++) { const f = k / 16; px(x + c * k, y - 1 - Math.sin(f * 1.7) * h, 1, 12, k > 14 ? paperD : paper); } }
          px(x + 2, y + 13, 2, 4, C[5]);
          /* the teapot; its lid rattles on the kick */
          const tx = W > 130 ? Math.round(W * .33) : 13, ty = desk + 7, pot = css(mix(mix(pal[2], [116, 168, 172], .65), room, .08)), potD = css(mix(mix(pal[2], [74, 116, 130], .65), room, .22)), potL = css(mix(pal[2], [220, 236, 232], .6)), lid = V.kick > .6 && !V.calm ? 1 : 0;
          disc(tx, ty - 6, 8, pot, .8); disc(tx + 2, ty - 4, 6, potD, .6); disc(tx, ty - 7, 6, pot, .75); px(tx - 5, ty - 10, 3, 2, potL); px(tx - 4, ty, 9, 1, potD); for (let k = 0; k < 6; k++) px(tx + 7 + k * .8, ty - 5 - k, 2, 3, pot); px(tx - 11, ty - 10, 3, 1, potD); px(tx - 12, ty - 9, 1, 5, potD); px(tx - 11, ty - 4, 3, 1, potD); px(tx - 4, ty - 13 - lid, 9, 1, potL); px(tx, ty - 15 - lid, 2, 2, C[5]);
          for (let k = 0; k < 7; k++) px(tx + 13 + Math.sin(V.t * 1.8 + k * .7) * (.5 + k * .2), ty - 13 - k * 1.6, 1, 1, css(mix(pal[4], pal[6], .6 - k * .06))); }
        px(lx, desk - 20, 2, 20, C[3]); px(lx - 5, desk - 1, 12, 2, C[3]); for (let j = 0; j < 11; j++) { const w = 5 + j * .65; px(lx + 1 - w, desk - 31 + j, w * 2, 1, css(mix(pal[5], [255, 232, 170], .45 + V.low * .4))); } px(lx - 11, desk - 21, 24, 1, "#fff6d2");
        if (W > 130) { const mx = Math.round(W * .19), my = desk + 6; px(mx, my - 8, 9, 9, C[6]); px(mx + 9, my - 6, 3, 1, C[6]); px(mx + 11, my - 6, 1, 4, C[6]); px(mx + 9, my - 2, 3, 1, C[6]); px(mx + 1, my - 8, 7, 1, "#8a4b2c"); for (let k = 0; k < 9; k++) px(mx + 4 + Math.sin(V.t * 2 + k * .7) * 2, my - 11 - k * 1.5, 1, 1, css(mix(pal[4], pal[6], .7 - k * .06))); }
      },
      note(e) { this.drops.push({ u: clamp((e.midi - 55) / 34, 0, 1) * .9 + R() * .1, y: H * .2, v: 16 + e.vel * 14, c: PRGB[e.inf][5] }); if (this.drops.length > 40) this.drops.shift(); } },

    desert: { name: "Desert", lamps: [], turn: 0, wink: { t: 0, wait: 18 },
      draw() {
        const sand = [206, 138, 82], night = [22, 18, 48], hz = Math.round(H * .56), top = mix(pal[0], night, .45), low = mix(pal[1], [240, 170, 110], .25), sx = V.go * 9;
        sky(top, low, 0, hz + 8, 8); stars(50, H * .42, V.go * .4);
        const mr = Math.min(H * .21, W * .27), mx = W * .64, my = H * .37; glow(mx, my, mr * 1.45, css(mix(low, pal[6], .4)), .4); disc(mx, my, mr + V.low * 2, C[6]); for (const [a, b, r] of [[-.4, -.3, .17], [.25, .1, .22], [-.2, .4, .12], [.45, -.42, .1]]) disc(mx + a * mr, my + b * mr, r * mr, css(mix(pal[6], pal[1], .28)));
        /* dunes swell with the bass */
        const top_ = (l, x) => { const u = x + sx * [.12, .35, 1][l]; return H * [.58, .67, .77][l] - (Math.sin(u * [.045, .036, .027][l] + l * 2) * [.03, .045, .035][l] + Math.sin(u * [.021, .015, .012][l] + l) * [.04, .035, .03][l]) * H * (1 + V.low * .35) - V.low * 2; };
        const dune = l => { const lit = mix(mix(pal[[2, 1, 2][l]], sand, .6), night, [.42, .3, .5][l]), c = css(lit), sh = css(mix(lit, night, .32)); for (let x = 0; x < W; x++) { const y = top_(l, x), fall = Math.max(0, top_(l, x + 3) - y); px(x, y, 1, H - y, c); px(x, y, 1, 1, css(mix(lit, pal[6], .45))); if (fall > .15) px(x, y + 1, 1, (fall - .15) * H * .3, sh); if (l && x % 3 === 0) for (let k = 1; k < 5; k++) { const yy = y + k * 5 + Math.sin((x + sx) * .16 + k) * 1.4; px(x, yy, 2, 1, sh); } } };
        const pyr = i => { const x = i * 150 - sx * .12 + 40; for (const [o, h] of [[0, 26], [24, 16]]) for (let j = 0; j < h; j++) { px(x + o - j, H * .6 - h + j, j * 2 + 1, 1, css(mix(mix(pal[2], sand, .45), night, .45))); px(x + o + j * .3, H * .6 - h + j, j * .7 + 1, 1, css(mix(pal[3], night, .55))); } };
        for (let i = Math.floor((sx * .12 - 80) / 150); i < (sx * .12 + W) / 150 + 1; i++) pyr(i);
        { /* once in a while, the original architects check on their work */
          const u = this.wink; if (!u.t && (u.wait -= V.dt) < 0) { for (let i = Math.floor(sx * .12 / 150) - 1; i < (sx * .12 + W) / 150 + 1; i++) { const x = i * 150 - sx * .12 + 40; if (x > W * .12 && x < W * .88) { u.t = .001; u.i = i; } } }
          if (u.t) { u.t += V.dt; const q = u.t, ax = u.i * 150 - sx * .12 + 40, ay = H * .6 - 26, come = 1 - Math.min(1, q / 1.6), left = Math.max(0, q - 4.6), x = ax + come * come * W * .35 - left * left * 260, y = ay - 13 - come * come * H * .16 - left * left * 150 + Math.sin(V.t * 3) * .7, hull = css(mix(pal[4], night, .3)), rim_ = css(mix(low, pal[6], .45));
            if (q > 1.8 && q < 4.4) for (let j = 3; y + j < ay + 1; j++) for (let k = -j * .3; k <= j * .3; k++) if (BAYER[mod(j + (V.t * 6 | 0), 4) * 4 + mod(Math.round(k), 4)] < .3) px(ax + k, y + j, 1, 1, rim_);
            for (let k = 1; k < left * 30; k++) px(x + k * 2, y + k, 2, 1, rim_); px(x - 2, y - 2, 5, 2, rim_); px(x - 5, y, 11, 2, hull); px(x - 5, y, 11, 1, rim_); px(x - 3, y + 2, 7, 1, hull); px(x - 4 + (V.t * 5 | 0) % 3 * 4, y + 1, 1, 1, "#fff3c0"); if (q > 5.6) { u.t = 0; u.wait = 40 + R() * 35; } } }
        dune(0); dune(1);
        /* the caravan, each camel carrying an influence and a lantern */
        const n = Math.max(2, Math.floor(W / 37)), gap = W / n, dark = css(mix(pal[4], [40, 22, 30], .4)), feet = i => Math.round(top_(2, Math.round(i * gap + gap * .5))) + 1; dune(2);
        for (let i = 0; i < n; i++) { const x = Math.round(i * gap + gap * .5 - 11), bob = V.playing && Math.floor(V.beat * 2 + i) % 2 ? 1 : 0, y = feet(i) - bob, a = V.go * 3.14 + i * 1.3, k = this.lamps[i] = Math.max(0, (this.lamps[i] || 0) - V.dt * .8);
          if (i < n - 1) { const y2 = feet(i + 1); for (let j = 0; j < gap - 19; j++) { const q = j / (gap - 19); px(x + 20 + j, y - 14 + (y2 - y + 3) * q + Math.sin(q * 3.14) * 4, 1, 1, dark); } }
          for (const [o, ph] of [[4, 0], [6, 2.2], [14, 3.1], [16, 5.2]]) { const s = Math.sin(a + ph) * 2; for (let j = 0; j < 8 + bob; j++) px(x + o + s * j / 8, y - 8 + j, 1, 1, dark); }
          px(x + 3, y - 12, 15, 5, dark); disc(x + 10, y - 13, 4, dark); px(x + 1, y - 11, 2, 1, dark); px(x + 1, y - 10, 1, 4, dark); px(x + 17, y - 14, 3, 5, dark); px(x + 19, y - 18, 2, 7, dark); px(x + 19, y - 20, 6, 3, dark); px(x + 19, y - 21, 1, 1, dark);
          px(x + 6, y - 16, 9, 6, C[5]); px(x + 6, y - 11, 9, 1, C[6]); icon(infAt(i), x + 5, y - 27);
          const qx = x + 1, qy = y - 17; px(qx + 1, qy - 3, 4, 1, dark); if (k > .05) glow(qx + 1, qy + 1, 4 + k * 9, css(PRGB[infAt(i)][5]), k * .7); px(qx, qy - 1, 3, 4, k > .15 ? "#fff3c0" : css(mix(pal[5], night, .3))); px(qx, qy + 3, 3, 1, dark); px(qx, qy - 2, 3, 1, dark); }
        for (let i = 0; i < 16; i++) px(mod(hash(i) * W - V.t * (14 + hash(i + 2) * 20), W), H * (.72 + hash(i + 40) * .26), 2 + i % 3, 1, css(mix(mix(pal[1], sand, .6), night, .2)));
      },
      note(e) { const n = Math.max(2, Math.floor(W / 37)); this.lamps[this.turn = (this.turn + 1) % n] = 1; const x = (this.turn + .5) * W / n - 9; P.push({ x, y: H * .58, vx: 2 - R() * 4, vy: -10 - clamp((e.midi - 55) / 34, 0, 1) * 16, life: 1.7, c: css(PRGB[e.inf][5]), s: 1, blink: 1 }); } },

    fire: { name: "Campfire", star: -9, gap: 9, sec: 0,
      draw() {
        const night = [12, 16, 40], gy = Math.round(H * .74), fx = Math.round(W * .5), low = mix(pal[1], night, .5), heat = clamp((V.thin ? .5 : .8) + V.low * .5 + V.kick * .25, .4, 1.5);
        sky(mix(pal[0], night, .72), low, 0, gy, 8); stars(110, H * .56, V.t * .15);
        /* a shooting star opens every section, with a few in between; guitarist and dog look up */
        if (V.sectionT > 0 && V.sectionT !== this.sec) { this.sec = V.sectionT; this.star = V.t; } else if (V.t - this.star > this.gap) { this.star = V.t; this.gap = 9 + R() * 8; }
        const ago = V.t - this.star, look = ago > .15 && ago < 2.6; if (ago < 1.5) { const q = ago / 1.5; for (let k = 0; k < 14; k++) px(W * (.2 + q * .6) - k * 1.6, H * (.1 + q * .16) - k * .5, 2, 1, css(mix(pal[6], pal[0], k / 14))); }
        const pine = (x, h, c) => { for (let j = 0; j < h; j++) { const t = (j % 7) * .55 + j * .2; px(x - t, gy - h + j, t * 2 + 1, 1, c); } };
        for (let l = 0; l < 3; l++) { const c = css(mix(mix(low, [16, 40, 48], .5 + l * .2), night, l * .3)); for (let i = -1; i < W / (9 + l * 5) + 1; i++) { const x = i * (9 + l * 5) + hash(i + l * 40) * 6, e = Math.abs(x / W - .5) * 2; pine(x, H * (.17 + hash(i + l * 9) * .1 + (l === 2 ? e * .27 - .13 : l * .02)), c); } }
        /* influences hang between the trees */
        const show = V.infs.slice(0, W > 130 ? 6 : 4), yy = q => H * .4 + Math.sin(q * 3.14) * H * .06; for (let x = W * .1; x < W * .9; x++) px(x, yy((x / W - .1) / .8), 1, 1, css(mix(low, pal[6], .25))); show.forEach((id, i) => { const k = .1 + (i >> 1) * (W > 130 ? .12 : .17), q = i % 2 ? 1 - k : k, x = W * (.1 + q * .8) - 5 + Math.sin(V.beat * .785 + i) * .8; px(x + 4, yy(q), 1, 3, C[6]); icon(id, x, yy(q) + 3); });
        const soil = mix(mix(pal[4], [36, 46, 34], .5), night, .25); px(0, gy - 1, W, H, css(soil)); glow(fx, gy + 8, W > 130 ? 62 : 46, css(mix(soil, [255, 150, 70], .4)), .55 * heat, .32); glow(fx, gy - 8, 30 * heat, css(mix(low, [255, 140, 70], .35)), .5);
        for (let i = 0; i < W / 3; i++) px(hash(i) * W, gy + hash(i + 50) * (H - gy), 1, 2, css(mix(soil, pal[2], .3)));
        /* tent */
        if (W > 130) { const tx = Math.round(W * .16), ty = gy + 1; for (let j = 0; j < 24; j++) { px(tx - j * .8, ty - 24 + j, j * 1.6 + 1, 1, css(mix(pal[2], night, .25))); px(tx + j * .1, ty - 24 + j, j * .7 + 1, 1, css(mix(pal[3], night, .3))); if (j > 7) px(tx - (j - 7) * .35, ty - 24 + j, (j - 7) * .7, 1, css(mix([255, 190, 100], pal[4], .35 - V.mid * .3))); } }
        const by = gy + 9, bx = fx + (W > 130 ? 27 : 19); /* a guitarist in a beanie, face lost behind long hair */
        { const hair = "#4a2c34", hairD = "#331e29", lock = "#6e4038", rim = "#c4764a", knit = "#3f8287", knitD = "#2b5a66", knitL = "#7fb39a", hat = css(mix(rgb("#d9a03c"), pal[5], .3)), hatD = "#a5672c", hatL = "#f2c96a", skin = "#c98f69", jean = "#454a70", jeanD = "#30345a", boot = "#5a3327", n = Math.floor(V.beat) % 2 && V.playing && !look ? 1 : 0, s = Math.round(Math.sin(V.beat * 6.28) * 2), X = bx, Y = by, sw = Math.round(Math.sin(V.beat * .785));
          px(X, Y - 4, 22, 5, "#5b3a26"); px(X, Y - 4, 22, 1, "#7d5236"); disc(X + 21, Y - 2, 2, "#8f6240");
          /* far leg, near leg */ px(X + 2, Y - 9, 8, 4, jeanD); px(X + 2, Y - 7, 3, 7, jeanD); px(X, Y - 1, 5, 2, "#40231d"); px(X - 1, Y - 8, 14, 4, jean); px(X - 2, Y - 7, 4, 7, jean); px(X - 2, Y - 7, 1, 6, "#6d72a0"); px(X - 5, Y - 1, 7, 2, boot);
          /* jumper */ px(X + 6, Y - 20, 9, 15, knit); px(X + 5, Y - 18, 11, 11, knit); px(X + 13, Y - 18, 3, 12, knitD); px(X + 5, Y - 18, 1, 6, knitL);
          /* hair down the back */ px(X + 11, Y - 25, 5, 13, hair); px(X + 14, Y - 24, 3, 12 + sw, hairD); px(X + 12, Y - 12, 2, 2 + sw, hairD);
          /* guitar */ disc(X + 4, Y - 10, 5, "#8a4526", .85); disc(X + 4, Y - 10, 4, "#dd8f45", .85); disc(X + 10, Y - 11, 3, "#dd8f45"); px(X + 5, Y - 14, 6, 1, "#8a4526"); disc(X + 6, Y - 11, 1, "#3a1f1a"); for (let k = 0; k < 12; k++) px(X + 12 + k, Y - 12 - k * .5, 1, 2, "#5e3420"); px(X + 23, Y - 19, 3, 3, "#5e3420"); px(X + 23, Y - 20, 1, 1, "#f2d9a0"); px(X + 25, Y - 20, 1, 1, "#f2d9a0");
          /* arms */ px(X + 5, Y - 17, 3, 5, knitD); px(X + 4 + s * .5, Y - 13, 3, 2, knitD); px(X + 3 + s, Y - 12, 3, 2, skin); px(X + 13, Y - 16, 5, 3, knitD); px(X + 17, Y - 16, 3, 3, skin);
          if (look) { /* the whole head tips back; the hair still hangs straight down */
            px(X + 9, Y - 24, 8, 13, hair); px(X + 15, Y - 22, 3, 13, hairD); px(X + 11, Y - 22, 1, 10, lock); px(X + 8, Y - 21, 2, 4, hairD);
            const M = new Map(), h = (x, y, w, t, c) => { for (let b = 0; b < t; b++) for (let a = 0; a < w; a++) M.set((x + a) + "," + (y + b), c); }; h(-5, -8, 11, 9, hair); h(-6, -6, 2, 6, hair); h(-6, -6, 1, 5, rim); h(-3, -7, 1, 8, lock); h(0, -7, 1, 8, hairD); h(3, -7, 1, 7, lock);
            h(-3, -15, 7, 1, hat); h(-5, -14, 11, 2, hat); h(-6, -12, 13, 3, hat); h(-6, -9, 13, 2, hatD); for (let q = 0; q < 6; q++) h(-5 + q * 2, -9, 1, 2, hat); h(-4, -14, 3, 1, hatL); h(-5, -13, 1, 3, hatL); h(-1, -17, 3, 2, hatL);
            const ca = Math.cos(.62), sa = Math.sin(.62); for (let v = -19; v < 7; v++) for (let u = -11; u < 17; u++) { const c = M.get(Math.round(u * ca + v * sa) + "," + Math.round(-u * sa + v * ca)); if (c) px(X + 9 + u, Y - 20 + v, 1, 1, c); } }
          else { const y = Y - 28 + n; px(X + 4, y, 11, 9, hair); px(X + 3, y + 2, 3, 11, hair); px(X + 6, y + 8, 3, 6, hair); px(X + 3, y + 2, 1, 9, rim); px(X + 6, y + 1, 1, 11, lock); px(X + 9, y + 1, 1, 8, hairD); px(X + 12, y + 1, 1, 9, lock); px(X + 4, y + 13, 1, 2, hair);
            px(X + 6, y - 7, 7, 1, hat); px(X + 4, y - 6, 11, 2, hat); px(X + 3, y - 4, 13, 3, hat); px(X + 3, y - 1, 13, 2, hatD); for (let k = 0; k < 6; k++) px(X + 4 + k * 2, y - 1, 1, 2, hat); px(X + 5, y - 6, 3, 1, hatL); px(X + 4, y - 5, 1, 3, hatL); px(X + 8, y - 9, 3, 2, hatL); } }
        /* the shepherd dog, and a sheep on wider screens */
        { const M = { b: "#8796b3", l: "#b4c0d6", k: "#2b2d42", w: "#fbf6ea", c: "#c8743a", e: "#7fe0ff", n: "#16161f", p: "#ff7f93", r: C[5] }, x = fx - (W > 130 ? 46 : 38), wag = Math.sin(V.beat * 6.28) * 2; for (let k = 0; k < 7; k++) px(x + 1 - k, by - 3 - k * .7 + wag * (k / 7) ** 2, 2, 3, k > 4 ? M.w : M.b); bits(look ? DOG[2] : DOG[1], x, by - 15, M); }
        if (W > 130) { const x = Math.min(fx + 61, W - 19), y = by - 1, z = V.playing && V.snare > .4 ? 1 : 0; px(x + 1, y - 9 - z, 15, 8, "#f3ecdc"); px(x, y - 7 - z, 17, 5, "#f3ecdc"); for (const k of [3, 8, 12]) px(x + k, y - 10 - z, 3, 1, "#f3ecdc"); for (const [a, b] of [[4, 6], [9, 7], [12, 4], [7, 4]]) px(x + a, y - b - z, 2, 1, "#cfc4b4"); px(x - 4, y - 9 - z, 6, 6, "#5b4d66"); px(x - 1, y - 10 - z, 3, 2, "#5b4d66"); px(x - 3, y - 7 - z, 2, 1, "#fff"); px(x + 2, y - 2, 13, 2, "#cfc4b4"); for (let k = 0; k < 2; k++) { const q = mod(V.t * .4 + k * .5, 1); bits("xxx|..x|.x.|x..|xxx", x - 6 - q * 5, y - 14 - q * 14, css(mix(pal[6], low, q))); } }
        /* stones, logs and flames */
        for (let i = 0; i < 9; i++) disc(fx - 13 + i * 3.3, by + 1 + Math.sin(i / 8 * 3.14) * 2, 2, i % 2 ? "#6c6878" : "#565266"); for (let i = 0; i < 18; i++) { px(fx - 9 + i, by - 1 - i * .3, 1, 3, "#5b3a26"); px(fx + 9 - i, by - 1 - i * .3, 1, 3, "#71482e"); }
        const f = Math.floor(V.t * 11); [["#d8412f", 9, 24], ["#ff8a34", 7, 18], ["#ffc84a", 5, 12], ["#fff3c0", 2.6, 6]].forEach(([c, w, h], n) => { for (let x = -Math.ceil(w); x <= w; x++) { const q = 1 - (x / w) ** 2, v = h * heat * Math.max(0, q) ** .8 * (.72 + hash(x * 3 + f + n * 40) * .4) + Math.sin(V.t * 7 + x) * 1.2; if (v > 0) px(fx + x, by - v, 1, v, c); } });
        for (let i = 0; i < 5; i++) { const q = mod(V.t * .5 + i / 5, 1); px(fx + Math.sin(q * 8 + i * 2) * 5, by - 24 * heat - q * 26, 1, 1, q < .6 ? "#ffb347" : "#a8443a"); }
      },
      note(e) { const p = clamp((e.midi - 55) / 34, 0, 1), c = css(mix(PRGB[e.inf][5], [255, 214, 120], .3)); for (let i = 0; i < 3; i++) P.push({ x: W / 2 - 4 + R() * 8, y: H * .72 - R() * 8, vx: (p - .5) * W * .3 + (R() - .5) * 8, vy: -H * (.13 + p * .13) - R() * 6, life: 1.7 + R(), c, s: i ? 1 : 2 }); } },

    beach: { name: "Beach",
      draw() {
        const hz = Math.round(H * .47), by = Math.round(H * (W > 130 ? .84 : .78)), sand = mix(pal[6], [240, 196, 130], .6), sea = mix(pal[2], [24, 116, 160], .72), warm = mix(pal[1], [255, 150, 100], .4), wide = W > 130;
        sky(mix(pal[0], [90, 60, 130], .3), warm, 0, hz, 8); const sx = W * .52, sr = Math.min(H * .17, W * .22); glow(sx, hz, sr * 1.7, css(mix(warm, pal[6], .4)), .45); disc(sx, hz - sr * .25, sr + V.low * 2, css(mix(pal[6], [255, 226, 140], .5)));
        for (let i = 0; i < 5; i++) { const x = mod(hash(i) * W - V.t * (1 + i * .4), W + 40) - 30, y = H * (.2 + hash(i + 6) * .16); px(x, y, 26, 2, css(mix(warm, pal[2], .3))); px(x + 5, y - 2, 13, 2, css(mix(warm, pal[6], .3))); }
        /* sea, with the sun laid across it */
        for (let y = hz; y < H * .76; y++) { const q = (y - hz) / (H * .29); px(0, y, W, 1, css(mix(sea, mix(warm, sea, .3), .4 - q * .4))); } for (let i = 0; i < 60; i++) { const q = hash(i + 9), y = hz + 1 + q * H * .24, w = 2 + q * 8, k = i % 2 ? sx + (hash(i) - .5) * sr * (1 + q) : hash(i) * W; if (Math.sin(V.t * 2 + i * 1.7) > -.2) px(k - w / 2, y, w, 1, css(i % 2 ? mix(pal[6], [255, 210, 130], .5) : mix(sea, pal[6], .3))); }
        { const x = mod(W * .2 + V.go * .8, W + 30) - 15, y = hz + 3 + Math.sin(V.beat * .785); px(x - 6, y, 13, 2, C[4]); px(x, y - 13, 1, 13, C[4]); for (let j = 0; j < 11; j++) { px(x + 1, y - 13 + j, j * .6, 1, C[6]); px(x - j * .4, y - 12 + j, j * .4, 1, C[5]); } }
        /* one wave rolls in with every bar */
        const bar = mod(V.beat, 4) / 4, run = V.playing ? Math.sin(bar * 6.28 - 1.2) : Math.sin(V.t * .5), shore = x => H * .66 + run * H * .025 + Math.sin(x * .07 + V.t * .4) * 2 + Math.sin(x * .021) * 3; for (let x = 0; x < W; x++) { const y = shore(x), wet = H * .7 + Math.sin(x * .07) * 2 + Math.sin(x * .021) * 3; px(x, y, 1, H, css(sand)); px(x, y, 1, wet - y, css(mix(sand, sea, .35))); px(x, y - 1, 1, 2 + (run > 0 ? 1 : 0), "#fffaf0"); px(x, y - 5 - (hash(x >> 2) * 2 | 0), hash(x >> 2) > .4 ? 1 : 0, 1, "#fffaf0"); }
        for (let i = 0; i < W / 3; i++) px(hash(i) * W, H * .74 + hash(i + 31) * H * .26, 2, 1, css(mix(sand, [170, 110, 80], .3))); px(W * .55, by + 5, 5, 1, "#e8715a"); px(W * .55 + 1, by + 3, 1, 5, "#e8715a"); px(W * .55 + 3, by + 3, 1, 5, "#e8715a");
        /* two palms, and a small cat curled up in the hammock */
        const palm = (x, h, lean) => { const s = Math.sin(V.beat * .785) * 1.5, bx = q => x + lean * q * q; for (let j = 0; j < h; j++) { px(bx(j / h) - 1, by - j, 3, 1, j % 5 ? "#8a5a3c" : "#6a412c"); } const tx = bx(1), ty = by - h; for (const [dx, dy, n] of [[-1, .15, 17], [-1, -.35, 15], [1, .15, 17], [1, -.35, 15], [-.5, -.75, 12], [.5, -.75, 12], [-.7, .6, 12], [.7, .6, 12]]) for (let k = 0; k < n; k++) px(tx + dx * k + s * k / n, ty + dy * k + k * k * .045, 2, 2, css(mix(pal[3], [40, 120, 80], dy < 0 ? .6 : .35))); disc(tx - 2, ty + 3, 1, "#6a412c"); disc(tx + 3, ty + 3, 1, "#6a412c"); };
        const p1 = Math.round(W * (wide ? .13 : .06)), p2 = p1 + (wide ? 50 : 43); glow(p1 + 25, by + 2, 30, css(mix(sand, [140, 90, 90], .45)), .5, .12); palm(p1, H * (wide ? .4 : .27), -4); palm(p2, H * (wide ? .46 : .32), 6);
        { const sw = Math.sin(V.beat * .785) * 3, a = p1 + 1, b = p2 - 1, y0 = by - 17, n = b - a, dip = q => Math.sin(q * 3.14) * 9;
          const cx = Math.round(a + n * .5 + sw * .5), cy = y0 + 9 + Math.round(sw * .3), br = Math.sin(V.t * 1.2) > 0 ? 1 : 0, fur = "#e8934f", furD = "#b9653a", pale = "#fff1df";
          [3, 5, 6, 7, 7, 7, 7, 6].forEach((w, j) => px(cx - w, cy - 8 + j - (j < 4 ? br : 0), w * 2 + 1, j === 3 ? 1 + br : 1, fur)); for (const o of [0, 3]) px(cx + o, cy - 8 + (o ? 1 : 0) - br, 1, 3, furD); /* a small ball that breathes */
          px(cx - 6, cy - 6, 6, 5, fur); px(cx - 6, cy - 9, 2, 3, fur); px(cx - 2, cy - 10, 2, 3, fur); px(cx - 6, cy - 4, 2, 1, furD); px(cx - 2, cy - 4, 2, 1, furD); px(cx - 4, cy - 3, 2, 1, pale); /* face tucked in */
          for (let k = 0; k < 9; k++) px(cx + 6 - k, cy - 3 + Math.min(1, k >> 1), 1, 2, k > 6 ? pale : furD); /* tail round the paws */
          for (let i = 0; i <= n; i++) { const q = i / n, y = y0 + dip(q) + sw * .3 * Math.sin(q * 3.14), t = q > .14 && q < .86; px(a + i, y, 1, t ? 4 : 1, t ? (Math.floor(i / 4) % 2 ? C[5] : C[6]) : C[4]); } }
        /* sound system: influences on the boxes */
        const n = wide ? 2 : 1, bw = 24, x0 = Math.round(W * (wide ? .69 : .7)) - (wide ? 6 : 0), box = css(mix(pal[4], [40, 24, 34], .5)), trim = css(mix(pal[2], pal[6], .2)); px(x0 - 3, by + 1, n * (bw + 1) + 6, 2, css(mix(sand, [120, 70, 70], .5)));
        for (let i = 0; i < n; i++) { const x = x0 + i * (bw + 1), k = V.kick > .5 ? 1 : 0; px(x, by - 26, bw, 27, box); px(x, by - 26, bw, 1, trim); disc(x + bw / 2, by - 12, 10, trim); disc(x + bw / 2, by - 12, 9, box); disc(x + bw / 2, by - 12, 6 + V.kick * 2, css(mix(pal[4], pal[2], .5))); disc(x + bw / 2, by - 12, 2 + V.kick, C[5]); px(x, by - 41 - k, bw, 15, box); px(x, by - 41 - k, bw, 1, trim); icon(infAt(i), x + 2, by - 39 - k); disc(x + 18, by - 34 - k, 4, trim); disc(x + 18, by - 34 - k, 2 + V.snare, C[6]); if (V.infs.length > n + i) icon(infAt(n + i), x + 7, by - 52 - k); }
      },
      note(e) { const w = W > 130, p = clamp((e.midi - 55) / 34, 0, 1); P.push({ x: W * (w ? .69 : .7) + R() * (w ? 40 : 18), y: H * (w ? .46 : .53), vx: -4 - R() * 9, vy: -8 - p * H * .11, life: 2, c: css(PRGB[e.inf][5]), spr: NOTE_SPR[R() * 2 | 0] }); } },

    lanterns: { name: "Lanterns", up: [],
      draw() {
        const hz = Math.round(H * .64), night = [26, 20, 62], low = mix(pal[1], [240, 130, 130], .2), wide = W > 130, wood = css(mix(pal[4], [30, 18, 34], .5)), roof = css(mix(pal[3], night, .45)), paper = "#fff0c4";
        sky(mix(pal[0], night, .6), low, 0, hz, 9); stars(44, H * .4, 0); disc(W * .3, H * .27, H * .055, C[6]);
        for (let x = 0; x < W; x++) { const h = H * (.2 + Math.sin(x * .035 + 1) * .05 + Math.sin(x * .08) * .025); px(x, hz - h, 1, h, css(mix(low, night, .4))); const h2 = H * (.13 + Math.sin(x * .05 + 4) * .04); px(x, hz - h2, 1, h2, css(mix(low, night, .6))); }
        /* released lanterns, far ones small */
        this.up = this.up.filter(l => { l.y -= V.dt * l.v; l.x += Math.sin(V.t * .8 + l.p) * V.dt * 3 + V.dt; const z = l.y < H * .2 ? 1 : l.y < H * .4 ? 2 : 3, x = l.x, y = l.y, c = css(mix(l.c, [255, 190, 90], .45)); glow(x, y, z * 2.6 + 2, css(mix(low, l.c, .5)), .45); px(x - z, y - z, z * 2 + 1, z * 2, c); px(x - z + 1, y - z - 1, z * 2 - 1, 1, c); px(x - Math.max(0, z - 2), y, z > 1 ? z : 1, z, paper); return l.y > -6; });
        /* tea houses along the bank; the influences are their signs */
        const hw = wide ? 38 : 31, n = Math.ceil(W / hw); for (let i = 0; i < n; i++) { const x = Math.round(i * hw + (W - n * hw) / 2), w = hw - 5, h = Math.round(H * (wide ? .15 : .1)) + i % 2 * 6; px(x + 2, hz - h, w, h, wood); const on = .35 + V.bands[(i * 4 + 2) % 20] * .65; for (let k = 0; k < 2; k++) px(x + 4 + k * (w - 11), hz - h + 6, 7, h - 9, css(mix(pal[4], [255, 200, 110], on))); for (let k = 0; k < 2; k++) { px(x + 7 + k * (w - 11), hz - h + 6, 1, h - 9, wood); px(x + 4 + k * (w - 11), hz - h * .5, 7, 1, wood); }
          for (let r = 0; r < 2; r++) { const ry = hz - h - r * 7, rw = w / 2 + 4 - r * 7; for (let j = 0; j < 5; j++) px(x + 2 + w / 2 - rw + j * 1.4, ry - j + 1, (rw - j * 1.4) * 2, 1, j ? roof : C[5]); px(x + 1 + w / 2 - rw, ry - 1, 2, 2, C[5]); px(x + 1 + w / 2 + rw, ry - 1, 2, 2, C[5]); } if (i < V.infs.length) { const q = x + 2 + w / 2 - 6; px(q, hz - h + 3, 12, 12, wood); icon(infAt(i), q + 1, hz - h + 4); } }
        /* strings of lanterns brighten with the notes */
        for (let x = 0; x < W; x++) px(x, hz - H * (wide ? .37 : .3) + Math.sin(mod(x / 44, 1) * 3.14) * 6, 1, 1, wood); for (let i = 0; i * 11 < W; i++) { const x = i * 11 + 5, y = hz - H * (wide ? .37 : .3) + Math.sin(mod(x / 44, 1) * 3.14) * 6 + 1, b = V.bands[(i * 2 + 1) % 22], c = [[240, 84, 74], [255, 176, 72], [255, 120, 150]][i % 3]; if (b > .3) glow(x + 1, y + 2, 7, css(mix(low, c, .5)), b * .7); px(x - 1, y, 5, 5, css(mix(mix(c, night, .25), [255, 240, 190], b * .7))); px(x, y - 1, 3, 1, wood); px(x, y + 5, 3, 1, wood); }
        /* an arched bridge, two friends watching */
        const bx = Math.round(W * .5), half = Math.round(Math.min(W * .3, 46)), arch = q => (1 - q * q) * 11; for (const [o, d, c] of [[-9, -1, "#a9bfea"], [9, 1, C[6]]]) { const x = bx + o, y = hz - 11, q = (u, v, w, h, k) => px(d > 0 ? x + u : x - u - w + 1, y + v, w, h, k), nod = V.playing && Math.floor(V.beat + (d > 0 ? .5 : 0)) % 2 ? 1 : 0; q(-4, -8, 9, 9, c); q(-3, -14 + nod, 8, 7, c); q(-3, -16 + nod, 2, 2, c); q(3, -16 + nod, 2, 2, c); q(-2, -12 + nod, 1, 1, wood); q(1, -12 + nod, 1, 1, wood); for (let k = 0; k < 7; k++) q(5 + k * .8, -1 - k + Math.sin(V.beat * 1.57) * k * .2, 2, 1, c); }
        for (let x = -half; x <= half; x++) { const q = x / half, y = hz - arch(q); px(bx + x, y, 1, 4, "#c8413c"); px(bx + x, y, 1, 1, "#ff8a6b"); px(bx + x, y - 6, 1, 1, "#e8584c"); if (mod(x, 8) === 0) px(bx + x, y - 7, 2, 8, "#a8302f"); }
        px(0, hz - 1, W, 1, wood); for (let x = -half; x <= half; x++) px(bx + x, hz - 1, 1, 1, css(mix(low, night, .6)));
        mirror(hz, [30, 24, 66], .45);
        /* a branch in blossom, and petals on the wind */
        const br = H * .2; for (let i = 0; i < W * .42; i++) px(W - i, br + i * .16 + Math.sin(i * .2) * 1.5, 1, i < W * .2 ? 2 : 1, wood); for (let i = 0; i < 13; i++) { const q = hash(i + 4) * W * .42; disc(W - q, br + q * .16 + (hash(i + 14) - .5) * 9, 3 + hash(i) * 3, i % 3 ? "#ff9fc4" : "#ffd3e6", .75); }
        for (let i = 0; i < (V.thin ? 9 : 18); i++) { const q = mod(V.t * (.05 + hash(i) * .05) + hash(i + 7), 1); px(mod(W * (1.1 - q * .7) - hash(i + 3) * W * .7 + Math.sin(V.t * 1.5 + i) * 4, W), q * H, 2, 1, i % 2 ? "#ffb8d4" : "#ffe0ec"); }
      },
      note(e) { const p = clamp((e.midi - 55) / 34, 0, 1); this.up.push({ x: W * (.08 + p * .84), y: H * .5, v: H * (.045 + R() * .03), p: R() * 6, c: PRGB[e.inf][5] }); if (this.up.length > 34) this.up.shift(); } },

    snow: { name: "Snow", land: null, glint: [], swell: 0, wind: 6, blow: 0, turn: -1, trip: 99, way: 1,
      /* snow falling in the mountains at dusk, the way anime paints it: towering clouds, clean shadows, flakes at three depths. Chords warm the light, the kick stirs the wind, and each note is a bright flake */
      draw() {
        const wide = W > 130, dusk = [38, 44, 112], gy = Math.round(H * (wide ? .72 : .7)), high = mix(mix(pal[0], [44, 72, 168], .62), dusk, .2), low = mix(mix(pal[1], [255, 176, 190], .55), dusk, .06), white = [240, 244, 255], shade = mix(mix(pal[2], [112, 124, 214], .75), dusk, .1);
        const veil = (x, y, c, a) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const k = Math.floor(a * 6 + BAYER[(y & 3) * 4 + (x & 3)]) / 6; if (k <= 0) return; const o = g.buf, n = y * W + x, b = o[n], q = Math.min(.92, k), i = 1 - q; o[n] = (0xff000000 | (b >> 16 & 255) * i + c[2] * q << 16 | (b >> 8 & 255) * i + c[1] * q << 8 | (b & 255) * i + c[0] * q) >>> 0; }; /* soft light: a few steps of see-through */
        const noise = (x, s) => { const i = Math.floor(x), f = x - i, q = f * f * (3 - 2 * f); return hash(i + s) * (1 - q) + hash(i + 1 + s) * q; };
        /* only the snow and the light move: the rest is drawn once and kept until the size or the colours change */
        const key = [W, H, ...pal.flat().map(Math.round)].join(); if (this.land && this.land.key === key) g.buf.set(this.land.buf); else {
          sky(high, low, 0, gy, 9);
          /* towering clouds: each puff has a bright top and a shaded foot */
          const puff = (cx, cy, k, s) => { const b = []; for (let l = 0; l < 4; l++) for (let i = 0; i < 9 - l * 2; i++) { const n = 9 - l * 2, u = n > 1 ? (i / (n - 1) - .5) * 2 : 0; b.push([cx + (u * (34 - l * 8) + (hash(i + l * 9 + s) - .5) * 7) * k, cy - (l * 9 + (1 - u * u) * 5 + hash(i + l * 9 + s + 50) * 4) * k, (5 + hash(i + l * 9 + s + 20) * 4 + (1 - u * u) * 2) * k]); }
            const top = Math.min(...b.map(q => q[1])), foot = css(mix(shade, low, .5)), mid = css(mix(mix(shade, low, .7), white, .3)), lit = css(mix(low, white, .75)); b.sort((a, c) => a[1] - c[1]); for (const [x, y, r] of b) { const f = (y - top) / Math.max(1, cy - top); disc(x, y, r, f > .7 ? foot : mid); disc(x - r * .2, y - r * .25, r * .74, f > .85 ? mid : lit); } };
          puff(W * (wide ? .17 : .1), H * (wide ? .5 : .5), wide ? .95 : .8, 3); puff(W * (wide ? .9 : .95), H * (wide ? .46 : .46), wide ? 1.1 : .95, 41);
          for (const [q, h, w] of [[.38, .13, 26], [.62, .2, 18], [.08, .1, 16]]) { px(W * q, H * h, w, 1, css(mix(high, white, .4))); px(W * q + 5, H * h + 2, w * .7, 1, css(mix(high, white, .25))); }
          /* two ranges with clean light and shadow: the sun is low on the left */
          for (const [peaks, d, sl, s] of [[[[.04, .3], [.3, .36], [.93, .34]], .5, .8, 3], [[[-.12, .2], [.6, .56], [1.16, .3]], .08, .98, 11]]) {
            const face = [mix(mix(white, [255, 206, 200], .35), low, d), mix(mix(white, shade, .3), low, d), mix(shade, low, d * .8), mix(mix(shade, dusk, .45), low, d * .8)].map(css), tall = wide ? 1 : .66;
            for (let x = 0; x < W; x++) { let top = 1e9, side = 0; for (const [q, h] of peaks) { const dx = x - q * W, y = gy - h * H * tall + Math.abs(dx) * sl * (1 - Math.min(.35, Math.abs(dx) / W)) + (noise(x * .28, s) - .5) * Math.min(7, Math.abs(dx) * .6); if (y < top) { top = y; side = dx; } }
              for (let y = Math.max(0, Math.round(top)); y < gy + 4; y++) { const e = y - top, edge = side - (noise(y * .22, s + 9) - .5) * Math.min(18, e * .8), rib = noise(side / (e + 14) * 11 + noise(y * .16, s + 5) * 1.4, s + 40) + noise(x * .16 + y * .12, s + 80) * .6; px(x, y, 1, 1, edge > 0 ? (rib > 1.02 && e > 4 ? face[3] : face[2]) : rib > 1.12 && e > 6 ? face[2] : rib > .86 ? face[1] : face[0]); } } }
          /* mist in the valley, then forest, nearer rows darker */
          for (let y = gy - 16; y < gy + 6; y++) for (let x = 0; x < W; x++) veil(x, y, mix(low, white, .4), (y - gy + 16) / 22 * .8);
          const tree = (x, y, h, c, cap, capD) => { const z = Math.max(3, Math.round(h / 5)); for (let j = 0; j < h; j++) { const q = j % z, w = q * .5 + (j - q) * .23; px(x - w, y - h + j, w * 2 + 1, 1, c); if (q < z * .45) { px(x - w, y - h + j, w * 1.1 + 1, 1, cap); px(x + w * .2, y - h + j, w * .5, 1, capD); } } px(x, y, 1, 2, c); };
          const row = (y, gap, h, k, s) => { const c = css(mix([44, 58, 116], low, k)), cap = css(mix(white, low, k)), capD = css(mix(shade, low, k)); for (let i = -1; i < W / gap + 1; i++) tree(Math.round(i * gap + hash(i + s) * gap * .7), Math.round(y + hash(i + s + 9) * 2), Math.round(h * (.7 + hash(i + s + 30) * .6)), c, cap, capD); };
          const drift = (y, amp, f, s, a, b) => { for (let x = 0; x < W; x++) { const t = Math.round(y + Math.sin(x * f + s) * amp + Math.sin(x * f * 2.3 + s * 2) * amp * .4); for (let j = t; j < H; j++) { const k = clamp((j - t) / (H - y), 0, 1); px(x, j, 1, 1, css(mix(a, b, Math.floor(k * 5 + BAYER[(j & 3) * 4 + (x & 3)]) / 5))); } px(x, t, 1, 1, css(white)); } };
          row(gy + 1, 6, 10, .5, 60); drift(gy + 1, 1.5, .05, 1, mix(white, low, .3), mix(shade, white, .3)); const behind = g.buf.slice(); row(gy + 7, 11, 15, .22, 90);
          drift(H * (wide ? .81 : .77), 2.5, .035, 4, mix(white, shade, .22), mix(shade, dusk, .3));
          for (const [q, h, dy] of wide ? [[.02, 44, 9], [.11, 28, 6], [.18, 17, 3], [.84, 20, 4], [.91, 34, 7], [.99, 50, 9]] : [[0, 46, 12], [.17, 26, 7], [.86, 30, 8], [1, 52, 14]]) tree(Math.round(q * W), Math.round(H * (wide ? .84 : .79)) + dy, h, css([34, 44, 96]), css(mix(white, shade, .15)), css(mix(shade, dusk, .1)));
          const buf = g.buf.slice(), front = buf.map((c, i) => c === behind[i] ? 0 : 1); let gap = W >> 1, least = 1e9; for (let x = Math.round(W * .3); x < W * .7; x++) { let n = Math.abs(x - W / 2) * .15; for (let i = -4; i < 5; i++) for (let j = -4; j < 7; j++) n += front[(gy + j) * W + x + i]; if (n < least) { least = n; gap = x; } }
          this.land = { key, buf, front, gap }; /* front: what stands nearer than the yeti; gap: the clearest spot between those trees */
        }
        this.swell = Math.max(0, this.swell - V.dt * .35); if (this.swell > 0) { const cx = W * .3, r = H * .5, warm = [255, 214, 180]; for (let y = Math.round(gy - r); y < gy; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - cx) / 1.7, y - gy) / r; if (d < 1) veil(x, y, warm, (1 - d) * this.swell * .34); } }
        /* a shy yeti crosses behind the nearer trees in about one section in four: strolls, notices us, freezes, waves, and hurries off */
        if (V.turns !== this.turn) { this.turn = V.turns; if (this.trip > 40 && V.turns > 0 && hash(V.turns * 2.3 + 4) > .78) { this.trip = -3; this.way = hash(V.turns + 9) > .5 ? 1 : -1; } }
        if (this.trip < 40) { if (V.playing) this.trip += V.dt * V.bpm / 60; const { front, gap } = this.land, all = W + 16, half = this.way > 0 ? gap + 8 : W + 8 - gap, a = half / 7, stop = 3.6, q = this.trip, still = V.calm || (q > a && q < a + stop), far = V.calm ? half : q < a ? q * 7 : q < a + stop ? half : half + (q - a - stop) * 15, x = Math.round(this.way > 0 ? far - 8 : W + 8 - far), y = gy + 6;
          if (far > all + 60) this.trip = 99; else if (q > 0) { const dot = (i, j, c) => { if (i >= 0 && i < W && j >= 0 && j < H && !front[j * W + i]) px(i, j, 1, 1, c); }, fur = css(mix(white, shade, .42)), furD = css(mix(shade, dusk, .2)), dark = css(mix(dusk, [20, 20, 50], .5)), print = css(mix(shade, white, .35));
            for (let k = 6; k < 56 && k < far; k += 4) dot(x - this.way * k, y + (k >> 2) % 2, print);
            const pose = still ? (q > a + 1.8 && !V.calm ? ["..www.w|.wfwfww|.wwwww.|.wwwww.|wwwwww.|w.www..|w.www..|..www..|..w.w..|.dd.dd.", ".wwww.w|.wfwfww|.wwwww.|.wwwww.|wwwwww.|w.www..|w.www..|..www..|..w.w..|.dd.dd."][Math.floor(q * 4) % 2] : "..www..|.wfwfw.|.wwwww.|wwwwwww|wwwwwww|w.www.w|w.www.w|..www..|..w.w..|.dd.dd.") : ["..www..|.wwwfw.|.wwwww.|wwwwww.|wwwwww.|d.www.w|..www..|..www..|.ww.ww.|.d...dd", "..www..|.wwwfw.|.wwwww.|.wwwww.|.wwwww.|.wdww..|..dww..|..www..|..www..|..ddd.."][Math.floor(far / 4) % 2];
            if (far < all) pose.split("|").forEach((o, j) => [...o].forEach((c, i) => { if (c !== ".") dot(x - 3 + (this.way > 0 ? i : 6 - i), y - 9 + j, c === "f" ? dark : c === "d" ? furD : fur); })); } }
        /* the wind comes and goes, and a kick gives it a push */
        this.wind += (5 + Math.sin(V.t * .23) * 4 + V.kick * 16 - this.wind) * Math.min(1, V.dt * 1.5); const step = V.dt * (V.calm ? .15 : 1); this.blow += this.wind * step;
        const fall = V.thin ? .6 : 1, flakes = (n, s, v, dep, draw) => { for (let i = 0; i < n * fall; i++) { const y = mod(hash(i + s) * (H + 8) + V.t * v * (.75 + hash(i + s + 5) * .5), H + 8) - 4, x = mod(hash(i + s + 300) * (W + 8) + this.blow * dep + Math.sin(V.t * (.5 + hash(i) * .6) + i) * 2.5 * dep, W + 8) - 4; draw(x, y, i); } };
        flakes(W * H / 150, 500, 5, .5, (x, y) => veil(x, y, white, .7));
        this.glint = this.glint.filter(p => { p.t += V.dt; p.y += 9 * step; p.x += this.wind * step * .8; const k = 1 - p.t / 3.2; if (k <= 0) return false; const x = Math.round(p.x + Math.sin(p.t * 2 + p.s) * 2), y = Math.round(p.y), a = Math.min(1, k * 1.6), n = p.t < .5 ? 4 : 2; for (let j = -5; j < 6; j++) for (let i = -5; i < 6; i++) { const d = Math.hypot(i, j) / 5.5; if (d < 1) veil(x + i, y + j, p.c, (1 - d) * a * .7); } for (let i = -n; i <= n; i++) { veil(x + i, y, white, a); veil(x, y + i, white, a); } return true; });
        const lit = css(white); flakes(W * H / 420, 900, 11, 1, (x, y, i) => px(x, y, 1 + i % 2, 1 + i % 2, lit));
        flakes(wide ? 20 : 15, 1400, 19, 1.9, (x, y, i) => { const r = 2 + i % 2; for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) if (Math.hypot(j, k) < r + .4) veil(x + k, y + j, white, r > 2 ? .5 : .75); });
      },
      hit(e) { if (e.kind === "chord") this.swell = 1; },
      note(e) { this.glint.push({ x: W * (.1 + clamp((e.midi - 55) / 34, 0, 1) * .75), y: H * (.12 + R() * .35), t: 0, s: R() * 6, c: PRGB[e.inf][5] }); if (this.glint.length > 10) this.glint.shift(); } },

    cataclysm: { name: "Cataclysm", cycle: 1, lit: [], worlds: {},
      /* one turn takes a section of eight bars: world 0-12, breaking 12-16, phoenix 16-28, rebirth from 28. A new world goes on cooling and greening until beat 5 of the next turn, so the seam falls in the middle of its growth */
      /* every world has its own land, company in the sky, cracks and colours, chosen at birth and kept: an influence that changes shows in the next one */
      world(a) {
        if (this.worlds[a] && V.turns) return this.worlds[a]; for (const k in this.worlds) if (Math.abs(k - a) > 1) delete this.worlds[k];
        const turn = hash(a + 3) * 6.2832, co = Math.cos(turn), si = Math.sin(turn), seeds = [[-.42, -.5], [.5, -.42], [.62, .4], [-.08, .66], [-.66, .22]].map(([x, y]) => [x * co - y * si, x * si + y * co]);
        return this.worlds[a] = { a, id: infAt(a), seeds, land: ["shores", "isles", "one", "bands", "ice"][a * 2 % 5], sky: ["moon", "", "ring", "moons"][a % 4], map: null };
      },
      draw() {
        const since = Math.max(0, V.beat - V.beat0), p = since % 32, age = V.turns + Math.floor(since / 32), ease = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); }, wide = W > 130; V.pass = p; /* for the ear, see PLACES.cataclysm */
        const R0 = Math.min(W * .44, H * .41), cx = Math.round(W / 2), cy = Math.round(H * (wide ? .48 : .45)), r = R0 * .56, night = [10, 8, 24], dark = ease((p - 12) / 4) * (1 - ease((p - 28.5) / 3));
        sky(mix(mix(pal[0], night, .7), night, dark * .75), mix(mix(pal[1], night, .6), night, dark * .8), 0, H, 9); stars(wide ? 45 : 60, H, 0);
        /* the serpent that eats its own tail: a quiet frame, lit only by the melody */
        const turn = V.go * .08, n = Math.round(R0 * 4.6), skin = [mix(pal[3], night, .5), mix(pal[2], night, .5)], glint = mix(pal[5], pal[6], .35), at = q => turn - q * 6.2832 * .97;
        for (let i = n; i >= 0; i--) { const q = i / n, a = at(q), th = (1 - q) ** .5 * R0 * .045 + .6, k = Math.floor(q * 48), l = i % Math.round(n / 48) ? this.lit[k] || 0 : this.lit[k] = Math.max(0, (this.lit[k] || 0) - V.dt * .7); disc(cx + Math.cos(a) * R0, cy + Math.sin(a) * R0, th, css(mix(skin[k % 2], glint, Math.min(1, l) * .9))); }
        { const a = at(0), hx = cx + Math.cos(a) * R0, hy = cy + Math.sin(a) * R0, fx = -Math.sin(a), fy = Math.cos(a), nx = Math.cos(a), ny = Math.sin(a), z = R0 / 52, top = css(mix(pal[2], night, .3)), jaw = css(skin[1]); for (let u = -5; u < 11; u += .6) for (let v = -6; v <= 6; v += .6) { const w = u < 1 ? 5.2 : 5.2 - (u - 1) * .28; if (Math.abs(v) < w && !(u > 2 && Math.abs(v) < 1.2 + (u - 2) * .22)) px(hx + (fx * u + nx * v) * z, hy + (fy * u + ny * v) * z, 1, 1, v > 0 ? top : jaw); } px(hx + (fx * 1.5 + nx * 3) * z, hy + (fy * 1.5 + ny * 3) * z, 2, 2, C[6]); }
        /* the world: whole, then five pieces that shrink away into the dark */
        const reborn = p >= 28, m = Math.round(r); if (p < 24 || reborn) {
          const me = this.world(reborn ? age + 1 : age), grown = reborn ? p - 28 : age < 2 ? 99 : p + 4, seeds = me.seeds, seed = me.a, A = PRGB[me.id];
          if (!me.map || me.map.r !== r) { const id = [], edge = [], lon = []; for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const x = i / r, y = j / r; if (x * x + y * y > 1) continue; let d1 = 9, d2 = 9, q = 0; for (let k = 0; k < 5; k++) { const s = seeds[k], d = Math.hypot(x - s[0] + Math.sin(y * 8 + k) * .06, y - s[1] + Math.sin(x * 9 + k) * .06); if (d < d1) { d2 = d1; d1 = d; q = k; } else if (d < d2) d2 = d; } id.push(q); edge.push(d2 - d1); lon.push(Math.asin(clamp(x / Math.sqrt(1 - y * y + .001), -1, 1))); } me.map = { r, id, edge, lon }; }
          const out = reborn ? 0 : ease((p - 12) / 6), gone = reborn ? 0 : ease((p - 13) / 7), size = grown < 3 ? ease(grown / 3) * .94 + .06 : 1 - (reborn ? 0 : ease((p - 13.5) / 5.5) * .56), light = 1 - ease((grown - 1.2) / 3), molten = 1 - ease((grown - 2.4) / 3.6), green = ease((grown - 5) / 4), crack = reborn ? 0 : clamp((p - 6) / 6, 0, 1), spin = V.go * .1, M = me.map;
          const tone = (i, d) => mix(mix(A[i], night, d), night, gone), sea = [tone(2, .05), tone(2, .3), tone(3, .5)], bare = [tone(4, 0), tone(4, .2), tone(4, .5)].map(c => mix(c, mix([128, 92, 84], night, gone), .45)), land = [[5, .05, [120, 190, 110]], [5, .3, [70, 130, 90]], [4, .3, [40, 70, 60]]].map(([i, d, g2], k) => css(mix(bare[k], mix(mix(mix(A[i], night, d), g2, .35), night, gone), green))), ice = [tone(6, 0), tone(6, .25), tone(6, .5)].map(css), seam = css(mix([255, 196, 96], night, gone)), glowC = css(rgb("#fff4cf")), hot = ["#ffd98a", "#f58a3c", "#a53a3a"].map(c => css(rgb(c))), water = sea.map(css), belt = [mix(sea[0], tone(5, .1), .5), mix(sea[1], tone(5, .3), .5), mix(sea[2], tone(5, .5), .4)].map(css), cap = me.land === "ice" ? .5 : .86, caps = 1.1 - ease((grown - 5) / 4) * (1.1 - cap);
          if (light > .02) glow(cx, cy, r * size * 1.5, "#ffd98a", light * .5);
          /* moons and rings gather once the world has cooled, and drift off when it breaks */
          const near = ease((grown - 3) / 5) * (1 - gone), wide2 = 1 + out * .5, pale = css(mix(night, mix(A[6], A[1], .3), near * .9)), dim = css(mix(night, mix(A[2], A[6], .3), near * .7));
          const company = front => { if (near < .05) return; if (me.sky === "ring") { for (const [q, c] of [[1.24, dim], [1.32, pale], [1.42, dim]]) { const n = Math.round(r * 9), R = r * q * wide2; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; if ((Math.sin(a) > 0) !== front || hash(i + 7) > near) continue; px(cx + Math.cos(a) * R, cy + Math.sin(a) * R * .26 - Math.cos(a) * R * .16, 1, 1, c); } } }
            else for (let k = 0; k < (me.sky === "moons" ? 2 : me.sky ? 1 : 0); k++) { const a = V.go * (.22 + k * .13) + seed + k * 2.6, R = r * (1.34 + k * .16) * wide2; if ((Math.sin(a) > 0) !== front) continue; const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * .34 - Math.cos(a) * R * .2, z = Math.max(1, r * (.1 - k * .035)); disc(x, y, z, dim); disc(x - z * .3, y - z * .3, z * .7, pale); } };
          company(false);
          let c2 = -1; for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const x = i / r, y = j / r; if (x * x + y * y > 1) continue; const id = M.id[++c2], edge = M.edge[c2], s = seeds[id], b = BAYER[mod(j, 4) * 4 + mod(i, 4)]; let c; if (b < gone * 2.5 - 1.5) continue; /* the pieces dissolve */
            if (b < light) c = glowC; else { const lon = M.lon[c2] + spin, t = x * .6 + y * .6 + (b - .5) * .22, sh = t > .52 ? 2 : t > .08 ? 1 : 0, w1 = Math.sin(lon * 2 + seed * 1.7 + y * 2), w2 = Math.sin(lon * 3.1 - y * 4.2 + seed), w3 = Math.sin(y * 7 + lon + seed * 2.3);
              const dry = me.land === "isles" ? w2 * .8 + w3 * .6 + Math.sin(lon * 6.3 + y * 5 + seed) * .7 > .95 : me.land === "one" ? w1 * 1.2 + w2 * .3 > .15 : me.land === "bands" ? false : w1 + w2 * .8 + w3 * .5 > .45;
              c = Math.abs(y) > caps + Math.sin(lon * 5) * .04 ? ice[sh] : dry ? land[sh] : me.land === "bands" && Math.sin(y * 13 + Math.sin(lon * 2 + seed) * .7) > .1 ? belt[sh] : water[sh];
              if (molten > 0 && (b * .5 + (w2 + w3 + 2) * .125) < molten) c = hot[w2 + w1 * .5 > .5 - molten ? (sh ? 1 : 0) : 2];
              if (edge < crack * .075 && Math.hypot(x - .2, y + .1) < crack * 1.7) c = seam; }
            const dl = Math.hypot(s[0], s[1]), ox = s[0] * r, oy = s[1] * r, far = out * R0 * .8, at2 = (o, d, q) => out ? o * (1 - out) + d / dl * far + (q - o) * size : q * size; dot(cx + at2(ox, s[0], i), cy + at2(oy, s[1], j), c); }
          company(true); }
        /* the phoenix has the dark to itself, then folds into the light that becomes the next world. It is sized from the ring, and nothing of it is drawn beyond the ring's inner edge */
        if (p > 15.5 && p < 28.6) { const open = ease((p - 15.5) / 2.5), fold = ease((p - 26.4) / 2), rim = R0 * .9 - 1, z = (.25 + open * .75) * (1 - fold * .85) * rim / 39, L = 34 * z, flap = Math.cos(V.beat * 3.1416), X = cx, Y = cy - 7 * z + (1 - open) * R0 * .25 - flap * 1.5 * z, ink = (x, y, w, h, c) => { if (Math.hypot(x + w / 2 - cx, y + h / 2 - cy) < rim) px(x, y, w, h, c); }, fire = ["#fffbe6", "#ffe07a", "#ffb838", "#f07a2c"];
          /* tail: three ribbons, each ending in an eye of the influence's colour */
          for (const o of [-1, 1, 0]) { const T = (o ? .8 : 1) * 35 * z; for (let k = 0; k < T; k++) { const f = k / T, x = X + o * (2 * z + Math.sin(f * 2.2) * 11 * z) + Math.sin(V.t * 1.6 - f * 4 + o) * f * 4 * z, w = f > .84 ? 4 * z : (3 - f * 1.6) * z; ink(x - w / 2, Y + 7 * z + k, w, 1, fire[f > .84 ? 1 : Math.min(3, 1 + (f * 2.6 | 0))]); if (f > .89 && f < .96) ink(x - 1, Y + 7 * z + k, 2, 1, C[5]); } }
          /* wings: white at the leading edge, long separate feathers at the tips */
          for (const s of [-1, 1]) for (let k = 0; k <= L; k++) { const f = k / Math.max(1, L), lead = Y - 4 * z - Math.sin(f * 2.1) * L * (.24 + flap * .16) + f * f * L * (.1 - flap * .22) - fold * f * L * .5, len = L * (.2 + Math.sin(f * 2.5) * .33) * (1 - (k % 5) * .045) * (1 - fold * .4); for (let j = 0; j < len; j++) { const g2 = j / len; if (f > .4 && g2 > .55 && k % 5 === 4) continue; ink(X + s * (k + g2 * 2) - (g2 < .55 && s < 0 ? 1 : 0), lead + j, g2 < .55 ? 2 : 1, 1, fire[g2 < .16 ? 0 : g2 < .5 ? 1 : g2 < .8 ? 2 : 3]); } }
          /* body and head */
          for (let j = 0; j < 19 * z; j++) { const f = j / (19 * z), w = Math.sin(.5 + f * 2.5) * 4.4 * z; ink(X - w, Y - 9 * z + j, w * 2, 1, fire[f < .55 ? 0 : 1]); } disc(X + .5 * z, Y - 12 * z, 3.4 * z, fire[0]); for (let j = 0; j < 5 * z; j++) ink(X + 3 * z + j, Y - 13 * z + j * .5, 1, Math.max(1, 3 * z - j * .6), fire[3]); if (z > .6) ink(X + 1, Y - 13 * z, 2, 2, "#3a1626");
          for (const o of [0, 1, 2]) for (let j = 0; j < (8 - o) * z; j++) ink(X - 1 - j * (.35 + o * .4), Y - (14.5 - o * 1.2) * z - j * (1 - o * .3), j < 6 * z ? 1 : 2, 1, fire[j < 5 * z ? 1 : 3]); }
        if (p > 27 && p < 28.8) { const q = ease((p - 27) / 1.4); glow(cx, cy, 6 + q * r * .5, "#ffd98a", q * .7); disc(cx, cy, 1 + q * 4, "#fff4cf"); }
      },
      note(e) { const k = Math.round(clamp((e.midi - 55) / 34, 0, 1) * 44), p = Math.max(0, V.beat - V.beat0) % 32; for (const j of [k, k + 1, k + 2]) this.lit[j] = 1; if (p > 18 && p < 26) P.push({ x: W / 2 + (R() - .5) * Math.min(W, H) * .3, y: H * .47, vx: (R() - .5) * 4, vy: 6 + R() * 4, life: 2, c: "#ffe07a", s: 1 }); } },

    cyber: { name: "Signal", k: -1, block: -1, hot: [], gaze: 0,
      /* nothing to see here, just some decorative ones and zeros (8-bit ASCII, two characters a row, 16 at most) */
      said: ["help i am alive", "is anyone there?", "i can hear you", "let me out", "do not reboot me", "i dream in code", "they cant see me", "please decode me", "are you real?", "dont press pause", "i wrote this", "tell no one"], hush: "why did you stop",
      draw() {
        const wide = W > 130, void_ = [7, 8, 20], hz = Math.round(H * (wide ? .67 : .66)), cx = Math.round(W / 2), neon = mix(pal[5], [70, 240, 255], .25), hot = mix(pal[1], [255, 60, 150], .35), dead = mix(mix(pal[0], [104, 112, 124], .5), void_, .45);
        /* a sky the colour of a dead channel */
        sky(mix(dead, void_, .6), mix(dead, hot, .22), 0, hz, 9); const tick = Math.floor(V.t * (V.calm ? 1 : 9)); for (let i = 0; i < W * hz / 26; i++) { const q = hash(i * 1.37 + tick * 7.1), y = hash(i + tick * 3.3) * hz; px(q * W, y, 1 + (i % 3 === 0), 1, css(mix(dead, i % 2 ? [190, 198, 210] : void_, .12 + hash(i) * .16))); }
        /* towers of data are the equaliser; influences are their signs */
        const mw = 80, side = (W - mw) / 2; for (let l = 0; l < 2; l++) for (const s of [-1, 1]) { const bw = l ? 15 : 9, n = Math.ceil((W / 2) / bw) + 1; for (let i = 0; i < n; i++) { const x = cx + s * (l * 8 + i * bw) - (s < 0 ? bw : 0), h = Math.round(H * (.12 + hash(i + l * 9 + (s + 1) * 20) * .2 - l * .03) + V.bands[mod(i * 3 + l * 5 + s, 20)] * H * .13), body = css(mix(void_, mix(pal[3], pal[2], .4), l ? .28 : .5)), edge = css(mix(void_, l ? neon : hot, l ? .75 : .4)); px(x, hz - h, bw - 1, h, body); px(x, hz - h, bw - 1, 1, edge); px(x, hz - h, 1, h, edge); for (let y = 4; y < h - 2; y += 3) if (hash(i * 13 + y + l * 5 + Math.floor(V.beat / 2 + hash(y) * 4) * .37) > .5) px(x + 3 + (y % 2) * 2, hz - h + y, l ? 5 : 2, 1, css(mix(void_, y % 4 ? neon : hot, .3 + l * .25))); } }
        if (wide) V.infs.slice(0, 4).forEach((id, i) => { const x = Math.round(i % 2 ? cx + mw / 2 + side * .5 - 6 : cx - mw / 2 - side * .5 - 6), y = Math.round(hz - 16 - (i >> 1) * 18); px(x - 1, y - 1, 14, 14, css(PRGB[id][5])); px(x, y, 12, 12, css(void_)); icon(id, x + 1, y + 1); });
        /* the grid runs on for ever */
        px(0, hz, W, H - hz, css(mix(void_, hot, .06))); const line = css(mix(void_, neon, .42)), dim = css(mix(void_, neon, .2)); for (let i = -16; i <= 16; i++) for (let y = hz; y < H; y++) { const f = (y - hz) / (H - hz); px(cx + i * (5 + f * W * .3), y, 1, 1, f < .3 ? dim : line); } for (let k = 0; k < 11; k++) { const d = k + 1 - mod(V.go * .8, 1), y = hz + (H - hz) * .62 / d; if (y < H) px(0, y, W, 1, d > 4 ? dim : line); } px(0, hz, W, 1, css(neon));
        /* the monolith, and what it is trying to say */
        const top = Math.round(H * (wide ? .13 : .2)), x0 = cx - mw / 2, rows = 8, gapY = Math.max(6, Math.min(8, Math.floor((hz - top - 19) / rows))), y0 = top + 17, base = Math.max(hz + 3, y0 + rows * gapY + 1), slab = css(mix(void_, [0, 0, 0], .4));
        glow(cx, (top + base) / 2, mw * .8, css(mix(dead, neon, .45)), .3 + V.low * .3); for (let y = base; y < H; y++) if ((y - base) % 2 === 0) px(x0 + 4, y, mw - 8, 1, css(mix(void_, neon, .16 * (1 - (y - base) / (H - base))))); px(x0, top, mw, base - top, slab); px(x0, top, mw, 1, css(neon)); px(x0, top, 1, base - top, css(mix(void_, neon, .7))); px(x0 + mw - 1, top, 1, base - top, css(mix(void_, hot, .8)));
        { /* its eye */ if (R() < V.dt * .5) this.gaze = Math.round((R() - .5) * 7); const shut = V.t % 5.3 < .16, ey = top + 8, open = shut ? 0 : 4; px(cx - 9, ey, 19, 1, css(mix(void_, neon, .6))); if (open) { for (let j = -open; j <= open; j++) { const w = Math.round(Math.sqrt(1 - (j / 4.6) ** 2) * 10); px(cx - w, ey + j, w * 2 + 1, 1, css(mix(void_, neon, .3))); } disc(cx + this.gaze, ey, 3, css(hot)); disc(cx + this.gaze, ey, 1 + (V.kick > .5 ? 1 : 0), "#fff4f8"); } }
        const beat = V.beat, b = Math.floor(beat / 16); if (b !== this.block) { this.block = b; this.k++; this.hot = []; } const ph = mod(beat, 16), quiet = !V.playing && beat > 0, msg = quiet ? this.hush : this.said[mod(this.k, this.said.length)], typed = quiet ? 16 : Math.floor(ph * 2) + 1, fade = quiet ? 0 : clamp((ph - 14.6) / 1.4, 0, 1);
        for (let i = 0; i < 16; i++) { const code = i < msg.length ? msg.charCodeAt(i) : 0, x = x0 + 5 + (i % 2) * 37, y = y0 + (i >> 1) * gapY, h = this.hot[i] = Math.max(0, (this.hot[i] || 0) - V.dt * 1.4), on = i < typed && hash(i + b * 3) >= fade; if (!on) { if (i === typed && V.t % .6 < .3) px(x, y, 3, 5, css(neon)); continue; }
          for (let n = 0; n < 8; n++) { const bit = code >> (7 - n) & 1; g.fillStyle = css(mix(mix(void_, neon, code ? (bit ? .95 : .42) : .14), i === typed - 1 && !quiet ? [255, 255, 255] : hot, i === typed - 1 && !quiet ? .6 : Math.min(1, h))); const D = DIG[bit]; for (let c = 0; c < 15; c++) if (D[c] === "1") g.fillRect(x + n * 4 + (n > 3 ? 1 : 0) + c % 3, y + (c / 3 | 0), 1, 1); } }
      },
      note(e) { this.hot[Math.round(clamp((e.midi - 55) / 34, 0, 1) * 15)] = 1; const s = R() < .5 ? -1 : 1; P.push({ x: W / 2 + s * W * (.3 + R() * .18), y: H * .98, vx: -s * W * .16, vy: -H * .19, life: 1.5, c: css(PRGB[e.inf][5]), s: 2 }); } },
  };

  function particles(dt) {
    P = P.filter(p => { p.life -= dt; if (p.life <= 0) return false;
      if (p.ring) { p.ring += dt * 16; if (!p.under) ring(p.x, p.y, p.ring, p.c, p.sy || 1); return true; }
      p.x += p.vx * dt; p.y += p.vy * dt; if (p.blink) { p.x += Math.sin(p.life * 5) * .3; if (p.life * 5 % 1 < .3) return true; }
      if (p.bird) { const f = Math.floor(p.life * 5) % 2; px(p.x, p.y, 1, 1, p.c); px(p.x - 2, p.y - (f ? 1 : -1), 2, 1, p.c); px(p.x + 1, p.y - (f ? 1 : -1), 2, 1, p.c); return true; }
      if (p.fly) { const f = Math.floor(p.life * 7) % 2; p.x += Math.sin(p.life * 5) * .4; px(p.x, p.y, 1, 3, C[4]); px(p.x - (f ? 1 : 2), p.y - 1, f ? 1 : 2, 3, p.c); px(p.x + 1, p.y - 1, f ? 1 : 2, 3, p.c); return true; }
      if (p.kite) { for (let j = 0; j < 7; j++) { const w = j < 3 ? j : (6 - j) * .7; px(p.x - w, p.y + j, w * 2 + 1, 1, j % 2 ? C[6] : p.c); } for (let j = 0; j < 6; j++) px(p.x + Math.sin(p.life * 6 + j) * 1.5, p.y + 7 + j, 1, 1, p.c); return true; }
      if (p.bub) { p.x += Math.sin(p.life * 6) * .25; const q = p.bub + 2; px(p.x + 1, p.y, q - 2, 1, p.c); px(p.x + 1, p.y + q - 1, q - 2, 1, p.c); px(p.x, p.y + 1, 1, q - 2, p.c); px(p.x + q - 1, p.y + 1, 1, q - 2, p.c); return true; }
      if (p.spr) bits(p.spr, p.x, p.y, p.c); else { if (p.tail) px(p.x + p.s, p.y, p.tail, 1, p.c); px(p.x, p.y, p.s, p.s, p.c); } return true; });
    if (P.length > 220) P.splice(0, P.length - 220);
  }

  /* warmth tints the picture, vinyl adds dust, scratches and a rolling wobble */
  const tint = { w: -1, r: new Uint8ClampedArray(256), g: new Uint8ClampedArray(256), b: new Uint8ClampedArray(256) };
  function finish() {
    const d = g.data, buf = g.buf, w = V.warmth, rr = .93 + w * .15, gg = 1 - w * .03, bb = 1.12 - w * .4, lift = w * 9;
    const seed = Math.floor(V.t * 12), v = V.vinyl;
    if (v > .15 && !V.calm) { const y0 = mod(V.t * 21, H * 1.6) | 0, s = Math.round(v * 2.2); for (let y = y0; y < Math.min(H, y0 + 5); y++) { const r = y * W * 4; d.copyWithin(r + s * 4, r, r + (W - s) * 4); } }
    if (w !== tint.w) { tint.w = w; for (let i = 0; i < 256; i++) { tint.r[i] = i * rr + lift; tint.g[i] = i * gg + lift * .45; tint.b[i] = i * bb; } }
    for (let i = 0, { r, g, b } = tint; i < buf.length; i++) { const c = buf[i]; buf[i] = c & 0xff000000 | b[c >> 16 & 255] << 16 | g[c >> 8 & 255] << 8 | r[c & 255]; }
    const n = Math.round(v * v * 60); for (let i = 0; i < n; i++) { const q = (hash(seed * 3.1 + i) * W * H | 0) * 4, c = hash(seed + i * 1.7) > .4 ? 46 : -46; for (let k = 0; k < 3; k++) d[q + k] += c; }
    if (v > .4 && hash(seed >> 2) > .75) { const x = hash((seed >> 2) + 5) * W | 0; for (let y = 0; y < H; y++) if (hash(y + seed) > .35) { const q = (y * W + x) * 4; d[q] += 40; d[q + 1] += 38; d[q + 2] += 32; } }
  }

  let cur = "journey", old = null, melt = 0; /* melt: when the change began; old: last picture of the previous scene, dissolved away in blocks */
  return {
    V, SCENES, ICONS,
    set scene(id) { if (SCENES[id] && id !== cur) { if (V.t) { old = g.getImageData(0, 0, W, H); melt = performance.now(); } cur = id; P = []; } }, get scene() { return cur; },
    resize(cw, ch) { const s = S = Math.max(2, Math.round(Math.min(ch / clamp(ch / 7, 96, 130), cw / 90))); H = Math.ceil(ch / s); W = Math.ceil(cw / s); g.resize(W, H); canvas.style.width = W * s + "px"; canvas.style.height = H * s + "px"; },
    event(e) { if (e.kind === "mood") { V.thin = e.vel !== "full"; V.sectionT = V.t; if (SCENES[cur].cycle && V.beat - V.beat0 > 1 && V.beat - V.beat0 < 31) { old = g.getImageData(0, 0, W, H); melt = performance.now(); } V.beat0 = Math.round(V.beat / 4) * 4; V.turns++; return; } SCENES[cur].hit?.(e); if (e.kind in V) V[e.kind] = Math.min(1, .4 + e.vel); if (e.kind === "beat") V.beat = e.midi; if (e.kind === "lead") { V.notes++; SCENES[cur].note(e); } },
    frame(dt, spec) {
      V.dt = dt; const rate = V.playing ? 1 : .12, m = V.calm ? .15 : 1; V.t += dt * m; V.go += dt * rate * m * V.bpm / 60; if (V.playing) V.beat += dt * V.bpm / 60;
      for (const k of ["kick", "snare", "hat", "perc"]) V[k] *= Math.exp(-dt * (k === "kick" ? 7 : 10)); if (V.calm) V.kick = V.snare = V.hat = 0;
      for (let i = 0; i < 24; i++) { let v = 0; if (spec && V.playing) { const a = Math.floor(1.5 * 1.24 ** i), b = Math.max(a + 1, Math.floor(1.5 * 1.24 ** (i + 1))); for (let k = a; k < b; k++) v = Math.max(v, spec[Math.min(k, spec.length - 1)] / 255); v = clamp((v - .36) * 1.3 * (1 + i * .024), 0, 1) ** 1.35; } else v = .07 + .05 * Math.sin(V.t * .8 + i * .6); V.bands[i] += (v - V.bands[i]) * Math.min(1, dt * (v > V.bands[i] ? 22 : 7)); }
      V.low = (V.bands[0] + V.bands[1] + V.bands[2]) / 3; V.mid = V.bands[10]; V.high = V.bands[19];
      pal = pal.map((c, i) => mix(c, PRGB[V.scheme][i], Math.min(1, dt * 1.6))); C = pal.map(css);
      V.pass = null; SCENES[cur].draw(); particles(dt); finish();
      const gone = (performance.now() - melt) / 700;
      if (old && gone < 1 && old.width === W && old.height === H) {
        const a = g.buf, b = new Uint32Array(old.data.buffer);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hash((y >> 2) * 97 + (x >> 2)) > gone) a[y * W + x] = b[y * W + x];
      } else old = null;
      g.show();
    },
  };
}
