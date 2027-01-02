/* Copyright 2026-2027 Koromaru BV. All rights reserved. Terms of use: LICENSE.txt */
"use strict";
/* Generative lo-fi engine. Everything is synthesised with Web Audio: no samples.
   createEngine(ctx, dest) works on a live AudioContext or an OfflineAudioContext. */

const MODES = {
  aeolian:    { s: [0, 2, 3, 5, 7, 8, 10], label: "minor",             progs: [[0, 5, 2, 6], [0, 3, 6, 2], [3, 6, 2, 5], [0, 5, 3, 6]] },
  dorian:     { s: [0, 2, 3, 5, 7, 9, 10], label: "dorian",            progs: [[0, 3, 0, 3], [0, 6, 3, 0], [0, 2, 6, 3], [0, 1, 2, 3]] },
  ionian:     { s: [0, 2, 4, 5, 7, 9, 11], label: "major",             progs: [[1, 4, 0, 5], [3, 2, 1, 0], [0, 5, 1, 4], [3, 4, 2, 5]] },
  /* bright major with the progressions of pop openings (4-5-3-6 and friends) */
  pop:        { s: [0, 2, 4, 5, 7, 9, 11], label: "major",             progs: [[3, 4, 2, 5], [5, 3, 4, 0], [3, 4, 2, 5, 3, 4, 0, 0], [0, 4, 5, 2, 3, 0, 3, 4]] },
  mixolydian: { s: [0, 2, 4, 5, 7, 9, 10], label: "mixolydian",        progs: [[0, 6, 3, 0], [0, 4, 6, 3], [0, 3, 6, 3]] },
  hijaz:      { s: [0, 1, 4, 5, 7, 8, 10], label: "hijaz",             progs: [[0, 1, 0, 6], [0, 3, 1, 0], [0, 6, 1, 0]] },
  /* dom: every chord is a dominant ninth, over an eight-bar blues */
  blues:      { s: [0, 2, 4, 5, 7, 9, 10], label: "blues", dom: 1,    progs: [[0, 3, 0, 0, 3, 3, 0, 4], [0, 4, 3, 3, 0, 4, 0, 4], [0, 0, 3, 3, 0, 4, 0, 4]] },
  /* six: the home chord takes a sixth instead of a major seventh */
  harmonic:   { s: [0, 2, 3, 5, 7, 8, 11], label: "harmonic minor", six: 1, progs: [[0, 3, 4, 0], [0, 5, 3, 4], [0, 3, 0, 4], [0, 4, 4, 0]] },
  charukeshi: { s: [0, 2, 4, 5, 7, 8, 10], label: "charukeshi",        progs: [[0, 3, 0, 6], [0, 6, 3, 0], [0, 4, 3, 0]] },
};
const NOTE = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

/* mel = melody scale in semitones; leads = [instrument, label, low, high];
   lens = note lengths in 16ths to draw from; perc strings: x loud, o soft. */
const BASE = {
  id: "base", name: "Plain lo-fi", modes: ["aeolian", "ionian"], mel: null,
  leads: [["keys", "Electric piano", 67, 84]], lens: [2, 2, 3, 4, 4, 6], rest: .35, swing: .24, perc: [],
};
const INFLUENCES = [
  { id: "asian", name: "Asian", detail: "Koto, bamboo flute, taiko",
    modes: ["aeolian", "dorian"], mel: { aeolian: [0, 2, 3, 7, 8], dorian: [0, 2, 5, 7, 9] },
    leads: [["koto", "Koto", 62, 84], ["shaku", "Bamboo flute", 65, 82]],
    lens: [2, 2, 4, 4, 6, 8], rest: .25, swing: .16, ost: "gliss",
    perc: [["taiko", "x.........o.....", .7], ["block", "......o.......x.", .35]] },
  { id: "african", name: "African", detail: "Kora, kalimba, djembe",
    modes: ["ionian", "mixolydian"], mel: { ionian: [0, 2, 4, 7, 9], mixolydian: [0, 2, 4, 7, 9] },
    leads: [["kalimba", "Kalimba", 67, 88], ["balafon", "Balafon", 60, 79]],
    lens: [1, 2, 2, 3, 3], rest: .22, swing: .12, ost: "kora",
    perc: [["bell", "x..x..x...x.x...", .22], ["djembe", "x..o..x.o..xo.x.", .5], ["shaker", "o.xoo.xoo.xoo.xo", .45]] },
  { id: "native", name: "Native American", detail: "Cedar flute, frame drum, rattle",
    modes: ["aeolian", "dorian"], mel: { aeolian: [0, 3, 5, 7, 10], dorian: [0, 3, 5, 7, 10] },
    leads: [["cedar", "Cedar flute", 62, 79], ["cedar", "Low cedar flute", 53, 70]],
    lens: [2, 4, 6, 8, 8, 12], rest: .3, swing: .1, ost: "low",
    perc: [["frame", "x...o...x...o...", .7], ["shaker", "..x...x...x...x.", .32]] },
  { id: "chip", name: "Chiptune", detail: "Pulse waves, arpeggios",
    modes: ["aeolian", "ionian"], mel: null,
    leads: [["pulse", "Pulse lead", 67, 88], ["tri", "Triangle lead", 67, 86]],
    lens: [1, 1, 2, 2, 2, 4], rest: .2, swing: .05, ost: "arp",
    perc: [["blip", "..o...o...o...oo", .6]] },
  { id: "mideast", name: "Middle Eastern", detail: "Oud, ney, darbuka",
    modes: ["hijaz"], mel: { hijaz: [0, 1, 4, 5, 7, 8, 10] },
    leads: [["oud", "Oud", 57, 76], ["ney", "Ney", 65, 81]],
    lens: [1, 1, 2, 2, 4, 6], rest: .22, swing: .1, ost: "riff",
    perc: [["dum", "x.......x.......", .65], ["tek", "..x..ox.o...x.oo", .4]] },
  { id: "classical", name: "Classical piano", detail: "Felt piano, cello",
    modes: ["aeolian", "ionian", "harmonic"], mel: null, piano: 1,
    leads: [["piano", "Felt piano", 67, 88], ["cello", "Cello", 48, 67]],
    lens: [2, 4, 4, 6, 8], rest: .24, swing: .05, ost: "nocturne",
    kick: "x.........o.....", snare: "........o.......", hat: "o...o...o...o...", comp: [[0, 14]], perc: [] },
  { id: "cuban", name: "Cuban", detail: "Trumpet, tres, montuno piano, congas",
    modes: ["harmonic", "dorian", "mixolydian"], mel: null,
    leads: [["trumpet", "Trumpet", 64, 81], ["tres", "Tres", 60, 79]],
    lens: [1, 2, 2, 3, 3, 4], rest: .24, swing: .06, ost: "montuno",
    kick: "x.......o.......", snare: "............o...", bass: [[[0, 3], [6, 5], [12, 4]], [[6, 5], [12, 4]]], comp: [[0, 3], [6, 5]],
    perc: [["conga", "..x.o.oo..x.o.xx", .5], ["clave", "x..x..x...x.x...", .3], ["shaker", "x.o.x.o.x.o.x.o.", .25]] },
  { id: "celtic", name: "Celtic", detail: "Whistle, harp, bodhrán",
    modes: ["mixolydian", "dorian"], mel: { mixolydian: [0, 2, 4, 5, 7, 9], dorian: [0, 2, 3, 5, 7, 10] },
    leads: [["whistle", "Tin whistle", 72, 88], ["harp", "Harp", 62, 84]],
    lens: [1, 2, 2, 2, 2, 4], rest: .16, swing: .18, ost: "harp",
    perc: [["bodhran", "x..ox.o.x..ox.oo", .5]] },
  { id: "indian", name: "Indian", detail: "Sitar, bansuri, tabla, drone",
    modes: ["charukeshi", "dorian"], mel: null,
    leads: [["sitar", "Sitar", 60, 79], ["bansuri", "Bansuri", 64, 83]],
    lens: [1, 2, 2, 4, 6, 8], rest: .22, swing: .08, ost: "drone",
    perc: [["ge", "x.....o.x...o...", .6], ["na", "x.xo..x.xoxo..xo", .32]] },
  { id: "jazz", name: "Jazz", detail: "Vibraphone, muted horn, ride",
    modes: ["dorian", "ionian"], mel: null,
    leads: [["vibes", "Vibraphone", 65, 86], ["horn", "Muted horn", 62, 79]],
    lens: [1, 2, 2, 3, 3, 4, 6], rest: .28, swing: .32, walk: true, ost: "stabs",
    perc: [["ride", "x...x.o.x...x.o.", .8], ["brush", "o.o.x.o.o.o.x.o.", .6]] },
  { id: "reggae", name: "Reggae / dub", detail: "Melodica, organ skank, tape echo",
    modes: ["aeolian", "dorian"], mel: { aeolian: [0, 3, 5, 7, 10], dorian: [0, 2, 3, 7, 9, 10] },
    leads: [["melodica", "Melodica", 64, 81], ["organ", "Organ", 64, 81]],
    lens: [2, 2, 3, 4, 6, 8], rest: .34, swing: .14, ost: "skank", echo: .56,
    kick: "........x.......", snare: "........o.......", bass: [[[0, 3], [3, 3], [6, 2], [10, 3], [13, 3]], [[2, 2], [4, 3], [8, 5], [14, 2]], [[0, 5], [6, 2], [8, 2], [11, 4]]],
    perc: [["dubrim", "........x.....o.", .6], ["shaker", "o.x.o.x.o.x.o.x.", .4]] },
  { id: "anime", name: "Anime", detail: "Bright synth, glockenspiel, claps",
    modes: ["pop"], mel: { pop: [0, 2, 4, 7, 9, 11] },
    leads: [["synth", "Bright synth", 67, 86], ["glock", "Glockenspiel", 74, 93]],
    lens: [1, 2, 2, 2, 3, 3, 4], rest: .12, swing: .05, ost: "sparkle", upbeat: 1, /* never slows or thins out, and likes to jump up a key */
    kick: "x...x...x...x...", hat: "o.x.o.x.o.x.o.xx", comp: [[0, 2], [3, 2], [6, 3], [10, 2], [12, 3]],
    bass: [[[0, 2], [3, 2], [6, 2], [8, 2], [11, 2], [14, 2]], [[0, 2], [2, 2], [4, 2], [6, 2], [8, 2], [10, 2], [12, 2], [14, 2]]],
    perc: [["clap", "....x.......x..o", 1.3], ["tamb", "..x...x...x...x.", .45]] },
  { id: "balkan", name: "Balkan", detail: "Clarinet, accordion, davul",
    modes: ["harmonic", "hijaz"], mel: null,
    leads: [["clarinet", "Clarinet", 62, 82], ["accordion", "Accordion", 62, 81]],
    lens: [1, 1, 2, 2, 2, 3, 4], rest: .18, swing: .06, ost: "oompah", /* counted 3+3+2, so it leans */
    kick: "x.....x.....x...", snare: "......o.....o...", bass: [[[0, 4], [6, 4], [12, 3]]],
    perc: [["dum", "x.....x.....x..o", .4], ["tek", "..xo.x..xo.x..xo", .3]] },
  { id: "synthwave", name: "Synthwave", detail: "Analog lead, pads, gated snare",
    modes: ["aeolian", "aeolian", "dorian"], mel: { aeolian: [0, 2, 3, 5, 7, 10], dorian: [0, 2, 3, 5, 7, 9, 10] },
    leads: [["analog", "Analog lead", 62, 81], ["hollow", "Hollow synth", 67, 86]], pad: 1,
    lens: [2, 2, 3, 4, 6, 8], rest: .24, swing: 0, ost: "seq", echo: .42,
    kick: "x.......x.......", hat: "x.x.x.x.x.x.x.xo", comp: [[0, 16]],
    bass: [[[0, 2], [2, 2], [4, 2], [6, 2], [8, 2], [10, 2], [12, 2], [14, 2]]],
    perc: [["gate", "....x.......x...", .6]] },
  { id: "blues", name: "Blues", detail: "Slide guitar, harmonica, stomp",
    modes: ["blues", "blues", "aeolian"], mel: { blues: [0, 3, 5, 6, 7, 10], aeolian: [0, 3, 5, 6, 7, 10] },
    leads: [["steel", "Slide guitar", 57, 77], ["harmonica", "Harmonica", 62, 79]],
    lens: [2, 2, 2, 4, 4, 6, 8], rest: .3, swing: .38, ost: "boogie",
    perc: [["stomp", "x.......x.......", .7], ["wash", "o.o.x.o.o.o.x.oo", .4]] },
];
/* two more beats per influence, besides the one above: whatever a beat does not name stays as it is above */
const BEATS = {
  asian: [{ perc: [["taiko", "x.....o...x.....", .7], ["rim", "....o.......o..o", .25]] }, { perc: [["taiko", "x...............", .75], ["block", "..o...o...o...x.", .3], ["shaker", "....x.......x...", .35]] }],
  african: [{ perc: [["bell", "x.x..x.x..x.x..x", .18], ["djembe", "x.....xox..o..x.", .5]] }, { perc: [["djembe", "x...o.x...x.o.oo", .55], ["shaker", "x..ox..ox..ox..o", .5]] }],
  native: [{ perc: [["frame", "x.x.....x.x.....", .65], ["shaker", "x...x...x...x...", .3]] }, { perc: [["frame", "x...............", .8], ["shaker", "xoooxoooxoooxooo", .22]] }],
  chip: [{ perc: [["blip", "....x.......x.x.", .6]] }, { perc: [["blip", "x..x..x...o.o...", .5]] }],
  mideast: [{ perc: [["dum", "x..x....x.......", .6], ["tek", "......x.o.x.x.oo", .4]] }, { perc: [["dum", "x.....x...x.....", .65], ["tek", "...x.o..x...xo..", .38], ["tamb", "....x.......x...", .3]] }],
  classical: [{ kick: "x...............", snare: "................", hat: "....o.......o...", perc: [] }, { kick: "x.......o.......", snare: "............o...", hat: "o.o.o.o.o.o.o.o.", perc: [["rim", "......o.......o.", .2]] }],
  cuban: [{ kick: "x..x....x..x....", snare: "................", bass: [[[3, 3], [6, 5], [12, 4]]], perc: [["conga", "x.o...xxo.o...xx", .5], ["clave", "..x.x...x..x..x.", .3]] },
    { kick: "x...x...x...x...", snare: "................", bass: [[[0, 5], [6, 2], [8, 3], [12, 4]]], perc: [["conga", "..o.x...o.o.x.o.", .5], ["shaker", "x.xxx.xxx.xxx.xx", .28]] }],
  celtic: [{ perc: [["bodhran", "x.ox.ox.x.ox.o..", .5]] }, { perc: [["bodhran", "x.......x...o.o.", .6], ["tamb", "....x.......x...", .25]] }],
  indian: [{ perc: [["ge", "x..o......x.....", .6], ["na", "..x.x.xo..x.x.x.", .3]] }, { perc: [["ge", "x...............", .6], ["na", "....x...x.x...oo", .28]] }],
  jazz: [{ perc: [["brush", "x...o.o.x...o.o.", .65], ["rim", "............x...", .25]] }, { perc: [["ride", "x...x...x...x...", .7], ["rim", "......x...x.....", .22]] }],
  reggae: [{ kick: "x.......x.......", snare: "............o...", perc: [["dubrim", "....x.......x..o", .5], ["shaker", "x.o.x.o.x.o.x.o.", .4]] }, { kick: "x...x...x...x...", snare: "........x.......", perc: [["dubrim", "......x...x...o.", .5]] }],
  anime: [{ kick: "x.....x.x.......", hat: "..x...x...x...x.", perc: [["clap", "....x.......x...", 1.2], ["tamb", "x.xxx.xxx.xxx.xx", .3]] }, { kick: "x..x..x...x..x..", hat: "x...x...x...x...", perc: [["clap", "....x..x....x...", 1.1], ["shaker", "xoxoxoxoxoxoxoxo", .3]] }],
  balkan: [{ kick: "x.......x.......", snare: "....o.......o...", bass: [[[0, 4], [8, 4]]], perc: [["dum", "x.......x.....o.", .45], ["tek", "..x.x.xo..x.x.xo", .3]] }, { kick: "x..x..x...x.x...", snare: "......o.......o.", bass: [[[0, 3], [3, 3], [6, 4], [10, 2], [12, 4]]], perc: [["dum", "x..x..x...x.x...", .35], ["tamb", "..x..x..x...x...", .3]] }],
  synthwave: [{ kick: "x...x...x...x...", hat: "..x...x...x...x.", bass: [[[0, 7], [8, 7]]], perc: [["gate", "....x.......x...", .55]] }, { kick: "x.....x...x.....", hat: "x.o.x.o.x.o.x.o.", bass: [[[0, 5], [6, 3], [10, 5]]], perc: [["gate", "........x.......", .65], ["tamb", "..x...x...x...x.", .25]] }],
  blues: [{ perc: [["stomp", "x.....x.x.......", .65], ["clap", "....x.......x...", .5]] }, { perc: [["stomp", "x...............", .7], ["brush", "x...o.o.x...o.o.", .55]] }],
};
const KICKS = ["x......x..x.....", "x.....x...x.....", "x..x......x.....", "x.........xx....", "x......xx......."];
/* The arrangement a tune keeps from start to end: full = everything; airy = no backing figure; strip = no chords, only the figure;
   bare = no drum kit; build = drums and bass begin, then the backing, then the melody; half = half-time beat and backing */
const arrangements = L => ["full", "build", ...(L.ost ? ["airy", "strip"] : []), ...(L.upbeat ? [] : ["bare", "half"])];
const FEELS = ["plain", "plain", "short", "long", "riff"]; /* how the melody moves */
/* how much two tunes sound alike, 0 to about 11 */
const alike = (a, b) => { const same = a.id === b.id;
  return (a.lead === b.lead ? 2.2 : 0) + (a.mode === b.mode ? .7 : 0) + ("" + a.degs === "" + b.degs ? 1 : 0) + (a.arr === b.arr ? 2.2 : 0) + (same && a.ost === b.ost && a.arr !== "airy" && b.arr !== "airy" ? 1.8 : 0) + (same && a.beat === b.beat && a.arr !== "bare" ? 1.3 : 0) + (a.kick === b.kick ? .4 : 0) + (a.feel === b.feel ? 1 : 0) + (a.reg === b.reg ? .4 : 0); };
const byId = Object.fromEntries([BASE, ...INFLUENCES].map(i => [i.id, i]));

const R = Math.random, pick = a => a[Math.floor(R() * a.length)], chance = p => R() < p;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mod = (a, n) => ((a % n) + n) % n;

/* Drift: influences that go well together share a scale, a groove or a mood but differ in their instruments */
const PAIRS = [["asian", "celtic"], ["asian", "native"], ["asian", "indian"], ["asian", "synthwave"], ["asian", "chip"], ["african", "reggae"], ["african", "cuban"], ["african", "jazz"], ["african", "celtic"],
  ["native", "blues"], ["native", "celtic"], ["chip", "synthwave"], ["chip", "anime"], ["chip", "classical"], ["anime", "synthwave"], ["anime", "asian"], ["mideast", "balkan"], ["mideast", "indian"], ["mideast", "jazz"],
  ["classical", "celtic"], ["classical", "jazz"], ["classical", "balkan"], ["cuban", "jazz"], ["cuban", "reggae"], ["cuban", "balkan"], ["indian", "celtic"], ["blues", "jazz"], ["blues", "reggae"], ["blues", "celtic"]];
const heard = []; /* the order influences were last heard in, most recent last */
const hear = ids => { for (const id of ids) { const i = heard.indexOf(id); if (i >= 0) heard.splice(i, 1); heard.push(id); } return heard.slice(); }; /* app.js keeps the answer between visits */
const RARE = ["indian", "mideast", "balkan"]; /* Drift picks these half as often */
const draw = ids => pick(ids.flatMap(id => RARE.includes(id) ? [id] : [id, id]));
/* one that has not been heard for a while: any of the fresh ones, else the one heard longest ago */
const fresh = ids => { const f = ids.filter(id => !heard.slice(-6).includes(id)); return f.length ? draw(f) : ids.slice().sort((a, b) => heard.indexOf(a) - heard.indexOf(b))[0]; };
const partner = (id, ...not) => fresh(PAIRS.filter(p => p.includes(id)).map(p => p[p[0] === id ? 1 : 0]).filter(x => !not.includes(x))); /* none left: undefined */
/* Drift keeps time in minutes: n sections at 60 bpm (32 seconds each), as whole sections at this tempo */
const spell = (n, bpm) => Math.max(1, Math.round(n * bpm / 60));
const newFirst = (...not) => fresh(INFLUENCES.map(i => i.id).filter(x => !not.includes(x)));
const newPair = (...not) => { const a = newFirst(...not); return [a, partner(a, ...not)]; };
const about = () => .75 + R() * .5; /* no two pairs in Drift last equally long */

const hz = m => 440 * 2 ** ((m - 69) / 12);

/* Gains, filters and panners go round: when a sound has ended, its parts are kept for the next one. Firefox goes on working out every such part until its garbage collector comes round, connected or not, so new ones for each note made the processor busier by the hour.
   sound(make) remembers all that make() creates through part() and source(). When the last of its sources has ended, the parts rest until the filters have rung out, by the clock of the sound, which stops in a pause; then they are free. With once they are only disconnected, for sounds that others may still play into. What is made outside a sound stays */
function createTidy(ctx) {
  const spare = { Gain: [], BiquadFilter: [], StereoPanner: [] }, rest = [];
  let now = null;
  const clear = s => { for (const n of s.parts) { n.disconnect(); if (s.once || !n.kind) continue; for (const p of [n.gain, n.frequency, n.Q, n.pan]) p?.cancelScheduledValues(0); spare[n.kind].push(n); } };
  return {
    part(kind) { let n = now && spare[kind].pop(); if (!n) { n = ctx["create" + kind](); n.kind = kind; } now?.parts.push(n); return n; },
    source(n) { const s = now; if (s) { s.parts.push(n); s.live++; n.onended = () => { if (!--s.live) { s.free = ctx.currentTime + .2; rest.push(s); } }; } return n; },
    sound(make, once = false) { while (rest.length && rest[0].free < ctx.currentTime) clear(rest.shift()); const was = now, s = now = { parts: [], live: 0, once, free: 0 }; try { return make(); } finally { now = was; if (!s.live) clear(s); } },
  };
}

function createEngine(ctx, dest) {
  const sr = ctx.sampleRate, { part, source, sound } = createTidy(ctx);
  const G = (v, to) => { const g = part("Gain"); g.gain.value = v; if (to) g.connect(to); return g; };
  const F = (type, f, q, to) => { const b = part("BiquadFilter"); b.type = type; b.frequency.value = f; b.Q.value = q; if (to) b.connect(to); return b; };

  /* ---------- signal path: buses > duck > tone > wobble > glue > out ---------- */
  const volume = G(.8, dest);
  const analyser = ctx.createAnalyser(); analyser.fftSize = 1024; analyser.smoothingTimeConstant = .6; analyser.minDecibels = -84; analyser.maxDecibels = -16;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -5; limiter.ratio.value = 16; limiter.attack.value = .002; limiter.release.value = .12; limiter.knee.value = 2;
  limiter.connect(volume); limiter.connect(analyser);
  const glue = ctx.createDynamicsCompressor();
  glue.threshold.value = -20; glue.ratio.value = 2.5; glue.attack.value = .02; glue.release.value = .2;
  const makeup = G(1.5, limiter); glue.connect(makeup);
  const wobble = ctx.createDelay(.1); wobble.delayTime.value = .015; wobble.connect(glue);
  const tone = F("lowpass", 4000, .5, wobble);
  const shelf = F("lowshelf", 180, 1, tone);
  const post = G(1, shelf);
  const sat = ctx.createWaveShaper(); sat.oversample = "2x";
  { const c = new Float32Array(1025); for (let i = 0; i < 1025; i++) c[i] = Math.tanh((i / 512 - 1) * 2) / Math.tanh(2); sat.curve = c; }
  sat.connect(post);
  const drive = G(1, sat);
  const duck = G(1, drive), drums = G(.8, drive);
  const near = G(1, duck); /* the direct sound of the melody instruments: steps back as Space goes up */
  const keysBus = G(.5, near), bassBus = G(.21, duck), leadBus = G(.62, near), ostBus = G(.72, near), percBus = G(.55, drive);

  /* two rooms: a small one, and a long, dark hall that opens up in the upper half of the Space slider */
  const room = (secs, bend, soft, wait, cut) => { /* cut: keep only the first seconds and fade them out, at the loudness of the whole */
    const c = ctx.createConvolver(), n = Math.floor(sr * secs), w = Math.floor(sr * wait), m = cut ? w + Math.floor(sr * cut) : n, b = ctx.createBuffer(2, m, sr);
    const fade = x => x < .63 ? 1 : Math.cos((x - .63) / .37 * Math.PI / 2) ** 1.7;
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let l = 0; for (let i = w; i < m; i++) { const q = (i - w) / (n - w); l += ((R() * 2 - 1) - l) * soft * (1 - q * .6); d[i] = l * (1 - q) ** bend * (cut ? fade((i - w) / (m - w)) * 653 / sr : 1); } }
    c.normalize = !cut; c.buffer = b; return c;
  };
  const conv = room(1.9, 2.8, .35, 0), hall = room(5, 3.2, .3, .03, .5), hallIn = F("highpass", 220, .5, hall);
  const verb = G(.55, duck), far = G(0, duck), repeats = G(.4, duck); conv.connect(verb); hall.connect(far);
  /* the hall is a real room for half a second only; then six long delay lines, each feeding all others, carry it on. Same fade and colour as a room of five seconds, for half the work or less.
     Browsers hand sound round a loop one block late, so every loop passes through one joint (knot > fan) and what is heard is taken there: with paths that disagree by a block, the hall swells instead of fading */
  { const LINES = [.393, .423, .316, .364, .472, .513], N = LINES.length, ears = ctx.createChannelSplitter(2), knot = ctx.createChannelMerger(N), fan = ctx.createChannelSplitter(N), out = ctx.createChannelMerger(2), all = G(-2 / N);
    const ways = [G(.75), G(.75)]; hall.connect(ears); ways.forEach((g, i) => ears.connect(g, i)); knot.connect(fan); out.connect(far);
    LINES.forEach((s, i) => { const d = ctx.createDelay(1), g = G(10 ** (-3 * s / 6)); d.delayTime.value = Math.round(s * sr) / sr; /* silent after some 6 seconds */
      ways[i % 2].connect(d); fan.connect(d, i); d.connect(g); g.connect(knot, 0, (i + 1) % N); g.connect(all); all.connect(knot, 0, i); fan.connect(out, i, i % 2); }); }
  const small = G(1, conv), big = G(1, hallIn); /* the ways into the two rooms, see rooms() */
  leadBus.connect(G(.4, small)); keysBus.connect(G(.22, small)); ostBus.connect(G(.35, small)); percBus.connect(G(.18, small));
  leadBus.connect(G(.5, big)); keysBus.connect(G(.4, big)); ostBus.connect(G(.45, big)); percBus.connect(G(.3, big)); drums.connect(G(.09, big));
  /* the rooms cost more than everything else together, so each is shut off while it cannot be heard: a silent input lets the browser put it to sleep */
  const open = [true, true], rooms = () => [[small, conv, st.loud && st.space > 0], [big, hallIn, st.loud && st.space > .18]].forEach(([a, b, on], i) => { on = !!on; if (on === open[i]) return; open[i] = on; on ? a.connect(b) : a.disconnect(); });
  const echo = ctx.createDelay(2); echo.delayTime.value = .5;
  const fb = G(.32, echo); const dub = G(.55, echo); /* extra send for dub throws */ echo.connect(fb); echo.connect(repeats); leadBus.connect(G(.28, echo));

  /* slow autopan on the keys */
  const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : G(1);
  pan.connect(keysBus);
  const lfo = (f, depth, param) => { const o = ctx.createOscillator(), g = G(depth); o.frequency.value = f; o.connect(g); g.connect(param); o.start(); return g; };
  if (pan.pan) lfo(.35, .35, pan.pan);
  const wow = lfo(.555, 0, wobble.delayTime), flutter = lfo(6.3, 0, wobble.delayTime); /* .555 Hz = 33⅓ rpm */

  const noise = ctx.createBuffer(1, sr * 2, sr);
  { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }

  /* ---------- vinyl: a three-revolution loop, so scratches come round again ---------- */
  const vinylBus = G(0, limiter);
  { const n = Math.floor(sr * 5.4), b = ctx.createBuffer(2, n, sr), rev = Math.floor(sr * 1.8);
    const scratch = [.13, .61].map(p => Math.floor(p * rev));
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let l = 0, r = 0;
      for (let i = 0; i < n; i++) { const w = R() * 2 - 1; l += (w - l) * .3; r = (r + w * .02) * .996; d[i] = l * .022 + r * .05; }
      const pop = (at, amp) => { const len = 70 + R() * 160; let s = 0; for (let j = 0; j < len && at + j < n; j++) { s += ((R() * 2 - 1) - s) * .22; d[at + j] += s * amp * 1.5 * Math.min(1, j / 14) * (1 - j / len) ** 2; /* eased in, so it thuds rather than clicks */ } };
      for (let i = 0; i < 200; i++) pop(Math.floor(R() * n), .12 + R() ** 4 * .5);
      for (let k = 0; k < 3; k++) for (const s of scratch) pop(k * rev + s + Math.floor(R() * 60), .5);
    }
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true;
    const lp = F("lowpass", 2400, .3, F("lowpass", 3200, .3, vinylBus)); s.connect(lp); s.start(); }

  /* ---------- instruments ---------- */
  const start = (n, t, end) => { n.start(t); n.stop(end); };
  const osc = (type, f, t, end, to) => { const o = source(ctx.createOscillator()); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); start(o, t, end); return o; };
  const hiss = (t, dur, to, rate = 1) => { const s = source(ctx.createBufferSource()); s.buffer = noise; s.playbackRate.value = rate; s.connect(to); s.start(t, R() * 1.5); s.stop(t + dur); return s; };
  const decay = (peak, t, d, to, a = .002) => { const g = G(0, to); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + a + d); return g; };

  /* vibrato: the pitch sways by depth cents around base, coming in between a and b seconds after t. Written out as a curve, because in Firefox an oscillator that another one plays into leaves something running after its end */
  const sways = (t, end, rate, depth, a, b, base = 0) => { const n = Math.ceil((end - t) * Math.max(rate, 4) * 24) + 1; return Float32Array.from({ length: n }, (_, i) => { const x = i / (n - 1) * (end - t); return base + depth * clamp((x - a) / (b - a), 0, 1) * Math.sin(x * rate * 2 * Math.PI); }); };
  const vibrato = (o, t, end, ...how) => o.detune.setValueCurveAtTime(sways(t, end, ...how), t, end - t);

  function ep(t, m, v, dur, to = pan) {
    const f = hz(m), end = t + dur + .5, out = G(0, to);
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(v * .3, t + .008);
    out.gain.exponentialRampToValueAtTime(v * .1, t + Math.max(.2, dur)); out.gain.exponentialRampToValueAtTime(.0004, end);
    const c = osc("sine", f, t, end, out); c.detune.value = (R() - .5) * 8;
    const b = bark(f, v); c.frequency.setValueCurveAtTime(b, t, (b.length - 1) / sr);
  }
  /* the bark of an electric piano: its pitch, sample by sample, bent by a sine at the same pitch that dies away in .9 s and by one seven times as high, gone in .12 s. A curve for the same reason as vibrato */
  function bark(f, v) {
    const n = Math.ceil(sr * .6), out = new Float32Array(n).fill(f), rise = sr * .002;
    for (const [w, peak, d] of [[f, f * 1.5 * v, .9], [f * 7, f * .7 * v * v, .12]]) { /* x, y: a sine that turns by a fixed step, far cheaper than Math.sin */
      const c = Math.cos(2 * Math.PI * w / sr), s = Math.sin(2 * Math.PI * w / sr), k = (.0004 / peak) ** (1 / (d * sr)), end = Math.min(n, sr * d); let a = peak, x = 1, y = 0;
      for (let i = 0; i < end; i++) { out[i] += i < rise ? peak * i / rise * y : (a *= k) * y; const z = x * c - y * s; y = x * s + y * c; x = z; }
    }
    out[n - 1] = f; return out;
  }
  function bass(t, m, v, dur) {
    const f = hz(m), end = t + dur + .12, lp = F("lowpass", 420, .7, bassBus), g = G(0, lp);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .75, t + .012);
    g.gain.exponentialRampToValueAtTime(v * .42, t + dur * .8); g.gain.linearRampToValueAtTime(0, end);
    osc("sine", f, t, end, g); osc("triangle", f, t, end, G(.45, g));
  }

  /* plucked strings: Karplus-Strong, rendered once per note and cached */
  const STR = { /* soft: seconds the pluck takes to swell, so that it does not hit hard; lv: level */
    koto:  { b: .3, T: 2.0, br: .85, pick: .1 },  tres: { b: .4, T: 1.1, br: .75, pick: .13 },
    nylon: { b: .5, T: 1.7, br: .3, pick: .3 },   kora: { b: .4, T: 1.6, br: .6, pick: .2 },
    oud:   { b: .5, T: 1.0, br: .5, pick: .07 },  harp: { b: .5, T: 2.4, br: .35, pick: .5 },
    steel: { b: .38, T: 2.2, br: .65, pick: .12 },
    sitar: { b: .34, T: 2.4, br: .4, pick: .18, buzz: .5, soft: .014, lv: .45 }, tanpura: { b: .18, T: 3.6, br: .6, pick: .3, buzz: .7 },
  };
  const cache = new Map();
  function string(type, m) {
    const key = type + m; if (cache.has(key)) return cache.get(key);
    const p = STR[type], N = sr / hz(m), L = Math.floor(N - p.b - .1), d = N - p.b - L, C = (1 - d) / (1 + d);
    const n = Math.floor(sr * Math.min(3, p.T)), out = new Float32Array(n), line = new Float32Array(L);
    let l = 0; for (let i = 0; i < L; i++) { l += ((R() * 2 - 1) - l) * p.br; line[i] = l; }
    const src = line.slice(), pp = Math.max(1, Math.floor(L * p.pick));
    let mean = 0; for (let i = 0; i < L; i++) { line[i] = src[i] - src[mod(i - pp, L)]; mean += line[i]; }
    for (let i = 0; i < L; i++) line[i] -= mean / L;
    const g = 10 ** (-3 * N / (sr * p.T)); let k = 0, prev = 0, ax = 0, ay = 0, peak = 0;
    for (let i = 0; i < n; i++) {
      const y = line[k]; const f = g * ((1 - p.b) * y + p.b * prev); prev = y;
      const a = C * f + ax - C * ay; ax = f; ay = a; line[k] = a; k = k + 1 === L ? 0 : k + 1;
      out[i] = p.buzz ? y + p.buzz * .35 * Math.sin(y * 7) : y;
      if (p.soft && i < p.soft * sr) out[i] *= Math.sin(i / (p.soft * sr) * 1.5708) ** 2;
      const q = Math.abs(out[i]); if (q > peak) peak = q;
    }
    const fade = Math.floor(sr * .15);
    for (let i = 0; i < n; i++) out[i] *= .8 * (p.lv || 1) / peak * Math.min(1, i / 40, (n - i) / fade);
    const b = ctx.createBuffer(1, n, sr); b.copyToChannel(out, 0); cache.set(key, b); return b;
  }
  function pluck(type, t, m, v, dur, to, bend = 0) {
    const s = source(ctx.createBufferSource()), g = G(v * .85, to); s.buffer = string(type, m); s.connect(g);
    if (bend) { s.playbackRate.setValueAtTime(2 ** (bend / 12), t); s.playbackRate.setValueAtTime(2 ** (bend / 12), t + .05); s.playbackRate.linearRampToValueAtTime(1, t + .16); }
    if (type === "steel" && dur > .35 && to === leadBus) { const x = t + .2; s.playbackRate.setValueCurveAtTime(sways(x, t + dur + .5, 5.4, .009, 0, .3, 1), x, dur + .3); }
    const off = t + Math.max(.5, dur * 1.6); g.gain.setValueAtTime(v * .85, off); g.gain.linearRampToValueAtTime(0, off + .3);
    s.start(t); s.stop(off + .32);
  }
  const WIND = {
    shaku:    { breath: .5, h2: .12, vib: 14, rate: 4.6, a: .09, slide: -1, lv: .3 },
    cedar:    { breath: .32, h2: .2, vib: 16, rate: 5, a: .07, slide: -.6, lv: .34 },
    whistle:  { breath: .16, h2: .16, vib: 7, rate: 5.6, a: .02, slide: -.4, lv: .32 },
    ney:      { breath: .6, h2: .3, vib: 13, rate: 5.3, a: .08, slide: -.7, lv: .28 },
    bansuri:  { breath: .28, h2: .2, vib: 12, rate: 4.8, a: .06, slide: -1.5, lv: .31 },
  };
  function wind(type, t, m, v, dur, to) {
    const p = WIND[type], f = hz(m), len = Math.max(.14, dur * .94), end = t + len + .14, g = G(0, to), k = v * p.lv;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(k, t + p.a); g.gain.setValueAtTime(k * .9, t + len * .7 + p.a * .3);
    g.gain.linearRampToValueAtTime(0, end);
    const o = osc("sine", f, t, end, g), o2 = osc("triangle", f * 2, t, end, G(p.h2, g));
    if (p.slide) for (const [q, r] of [[o, 1], [o2, 2]]) { q.frequency.setValueAtTime(f * r * 2 ** (p.slide / 12), t); q.frequency.exponentialRampToValueAtTime(f * r, t + .09); }
    if (len > .3) for (const x of [o, o2]) vibrato(x, t, end, p.rate, p.vib, .15, Math.min(len, .7));
    hiss(t, end - t, F("bandpass", f * 1.5, 2.5, G(p.breath, g)));
  }
  const MALLET = {
    kalimba: [[1, .5, 1.1], [2, .07, .5], [5.4, .13, .1]], balafon: [[1, .5, .45], [3.9, .2, .12], [9.2, .08, .04]],
    piano: [[1, .4, 1.7], [2.002, .17, 1], [3.006, .07, .6], [4.013, .035, .35], [5.02, .015, .2]],
    glock: [[1, .34, 1.2], [2.76, .1, .5], [5.4, .04, .15]],
    vibes: [[1, .42, 2.2], [4, .1, .6], [10, .03, .08]],
  };
  function mallet(type, t, m, v, to) {
    for (const [r, a, d] of MALLET[type]) osc("sine", hz(m) * r, t, t + d + .05, decay(v * a, t, d, to));
    if (type !== "vibes" && type !== "glock") hiss(t, .03, F("bandpass", 1800, 1, decay(v * .15, t, .02, to)));
  }
  const pulseWave = (() => { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) re[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * .25); return ctx.createPeriodicWave(re, im); })();
  function chip(tri, t, m, v, dur, to) {
    const len = Math.max(.05, dur * .85), g = G(0, to), k = v * (tri ? .46 : .27);
    g.gain.setValueAtTime(k, t); g.gain.setValueAtTime(k * .7, t + len * .4); g.gain.setValueAtTime(k * .4, t + len * .75); g.gain.linearRampToValueAtTime(0, t + len + .01);
    const o = osc("triangle", hz(m), t, t + len + .02, g); if (!tri) o.setPeriodicWave(pulseWave);
    if (len > .3) for (let i = 0; .15 + i / 14 < len; i++) o.detune.setValueAtTime(i % 2 ? -12 : 12, t + .15 + i / 14);
  }
  function horn(t, m, v, dur, to) {
    const f = hz(m), end = t + dur + .1, g = G(0, to), bp = F("bandpass", 1300, 1.1, g), lp = F("lowpass", 2600, .6, bp);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .55, t + .04); g.gain.linearRampToValueAtTime(v * .38, t + dur * .8); g.gain.linearRampToValueAtTime(0, end);
    const o = osc("sawtooth", f * .985, t, end, lp); o.frequency.linearRampToValueAtTime(f, t + .06);
    vibrato(o, t, end, 5, 10, .2, .6);
  }
  /* free reeds: two slightly detuned reeds behind a vowel-like filter */
  const REED = { accordion: { f: 1300, q: .5, vib: 6, slide: 0, lv: .17 }, melodica: { f: 1500, q: .7, vib: 5, slide: 0, lv: .2 }, harmonica: { f: 1900, q: 1.3, vib: 16, slide: -1, lv: .27 } };
  function reed(type, t, m, v, dur, to) {
    const p = REED[type], f = hz(m), len = Math.max(.12, dur * .92), end = t + len + .1, g = G(0, to), bp = F("bandpass", p.f, p.q, g);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * p.lv, t + .04); g.gain.setValueAtTime(v * p.lv * .85, t + len * .75); g.gain.linearRampToValueAtTime(0, end);
    if (type === "harmonica") { bp.frequency.setValueAtTime(900, t); bp.frequency.linearRampToValueAtTime(p.f, t + Math.min(.3, len)); }
    for (const [w, d] of [["square", -4], ["sawtooth", 5]]) { const o = osc(w, f, t, end, bp); vibrato(o, t, end, 5.2, p.vib, .12, .45, d); if (p.slide) { o.frequency.setValueAtTime(f * 2 ** (p.slide / 12), t); o.frequency.exponentialRampToValueAtTime(f, t + .11); } }
  }
  /* sustained reeds, brass and strings: one wave through a filter that opens as the note speaks */
  const TONE = {
    cello:    { w: "sawtooth", lp: 1200, open: .6, a: .1, vib: 12, rate: 5.2, slide: -.4, lv: .36 },
    trumpet:  { w: "sawtooth", lp: 2600, open: .35, a: .025, vib: 9, rate: 5.5, slide: -.3, lv: .42 },
    analog:   { w: "sawtooth", lp: 2800, open: .5, a: .02, vib: 13, rate: 5, slide: -2, lv: .27 },
    hollow:   { w: "square", lp: 2200, open: 1.6, a: .012, vib: 8, rate: 4.6, slide: 0, lv: .19 },
    seq:      { w: "sawtooth", lp: 900, open: 2.8, a: .006, vib: 0, rate: 5, slide: 0, lv: .2 },
    pad:      { w: "sawtooth", lp: 850, open: .5, a: .22, vib: 7, rate: .8, slide: -.12, lv: .19 },
    clarinet: { w: "square", lp: 1700, open: .5, a: .025, vib: 11, rate: 5.6, slide: -1, lv: .19 },
  };
  function sing(type, t, m, v, dur, to) {
    const p = TONE[type], f = hz(m), len = Math.max(p.a + .06, dur * .93), end = t + len + .1, k = v * p.lv, g = G(0, to), lp = F("lowpass", p.lp, .7, g);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(k, t + p.a); g.gain.setValueAtTime(k, t + len * .7 + p.a * .3); g.gain.linearRampToValueAtTime(0, end);
    lp.frequency.setValueAtTime(p.lp * p.open, t); lp.frequency.linearRampToValueAtTime(p.lp, t + p.a * 1.6);
    const o = osc(p.w, f * 2 ** (p.slide / 12), t, end, lp); o.frequency.exponentialRampToValueAtTime(f, t + .07);
    if (len > .25) vibrato(o, t, end, p.rate, p.vib, .12, Math.min(len, .55));
  }
  /* three detuned saws with a quick upward scoop */
  function synth(t, m, v, dur, to) {
    const f = hz(m), len = Math.max(.09, dur * .9), end = t + len + .12, g = G(0, to), lp = F("lowpass", 2200, .8, g);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .16, t + .012); g.gain.setTargetAtTime(v * .11, t + .03, .12); g.gain.setValueAtTime(v * .11, t + len); g.gain.linearRampToValueAtTime(0, end);
    lp.frequency.setValueAtTime(6500, t); lp.frequency.exponentialRampToValueAtTime(2600, t + .25);
    for (const d of [-9, 0, 9]) { const o = osc("sawtooth", f * .944, t, end, lp); o.frequency.exponentialRampToValueAtTime(f, t + .035); vibrato(o, t, end, 6, 13, .15, .4, d); }
  }
  function organ(t, m, v, dur, to) {
    const end = t + Math.max(.07, dur * .85), g = G(0, to); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .2, t + .006); g.gain.setValueAtTime(v * .2, end); g.gain.linearRampToValueAtTime(0, end + .03);
    for (const [r, a] of [[1, .7], [2, .45], [3, .3], [4, .12]]) osc("sine", hz(m) * r, t, end + .04, G(a, g));
  }
  function lead(inst, t, m, v, dur, to) {
    if (inst === "keys") ep(t, m, v * 1.1, dur, to);
    else if (STR[inst]) pluck(inst, t, m, v, dur, to, inst === "steel" && to === leadBus && chance(.6) ? -2 : (inst === "koto" || inst === "sitar") && dur > .4 && chance(.4) ? -1.5 : 0);
    else if (REED[inst]) reed(inst, t, m, v, dur, to);
    else if (TONE[inst]) sing(inst, t, m, v, dur, to);
    else if (inst === "synth") synth(t, m, v, dur, to);
    else if (inst === "organ") organ(t, m, v, dur, to);
    else if (WIND[inst]) wind(inst, t, m, v, dur, to);
    else if (MALLET[inst]) mallet(inst, t, m, v, to);
    else if (inst === "horn") horn(t, m, v, dur, to);
    else chip(inst === "tri", t, m, v, dur, to);
  }

  /* ---------- drums ---------- */
  const skin = (t, f0, f1, d, v, slap, to) => {
    const o = osc("sine", f0, t, t + d + .05, decay(v, t, d, to)); o.frequency.exponentialRampToValueAtTime(f1, t + Math.min(.09, d * .5));
    if (slap) hiss(t, .06, F("bandpass", 900 + slap * 1800, .8, decay(v * slap, t, .04, to)));
  };
  const nz = (t, type, f, q, d, v, to, a) => hiss(t, d + .05, F(type, f, q, decay(v, t, d, to, a)));
  const HIT = {
    kick: (t, v) => { skin(t, 125, 46, .3, v * .95, .08, drums); duck.gain.cancelScheduledValues(t); duck.gain.setValueAtTime(1 - .32 * v, t + .005); duck.gain.linearRampToValueAtTime(1, t + .26); },
    snare: (t, v) => { nz(t, "bandpass", 1900, .6, .16, v * .7, drums); skin(t, 210, 165, .1, v * .35, 0, drums); },
    hat: (t, v) => nz(t, "highpass", 7500, .7, .045, v * .3, drums),
    open: (t, v) => nz(t, "highpass", 7000, .7, .22, v * .2, drums),
    taiko: (t, v) => skin(t, 105, 58, .55, v, .2, percBus),
    frame: (t, v) => skin(t, 120, 78, .42, v, .1, percBus),
    bodhran: (t, v) => skin(t, 150, 92, .24, v, .25, percBus),
    djembe: (t, v) => v > .3 ? skin(t, 125, 74, .28, v, .15, percBus) : skin(t, 360, 290, .11, v * 1.4, .7, percBus),
    conga: (t, v) => v > .3 ? skin(t, 232, 205, .2, v, .2, percBus) : skin(t, 330, 300, .07, v * 1.2, .8, percBus),
    clave: (t, v) => osc("sine", 2350, t, t + .09, decay(v, t, .06, percBus)),
    dum: (t, v) => skin(t, 140, 84, .32, v, .12, percBus),
    tek: (t, v) => { skin(t, 520, 430, .05, v * .5, .9, percBus); nz(t, "bandpass", 3800, 1.5, .05, v, percBus); },
    ge: (t, v) => { const o = osc("sine", 82, t, t + .45, decay(v, t, .4, percBus)); o.frequency.linearRampToValueAtTime(118, t + .16); },
    na: (t, v) => { for (const [r, a] of [[1, .7], [2.02, .4], [3.01, .2]]) osc("sine", 345 * r, t, t + .25, decay(v * a, t, .2 / r, percBus)); nz(t, "bandpass", 2600, 1, .02, v * .4, percBus); },
    block: (t, v) => osc("sine", 940, t, t + .1, decay(v, t, .07, percBus)),
    rim: (t, v) => { osc("triangle", 1650, t, t + .05, decay(v, t, .03, percBus)); osc("sine", 820, t, t + .06, decay(v * .5, t, .04, percBus)); },
    dubrim: (t, v) => { const g = G(1, percBus); if (chance(.45)) g.connect(dub); osc("triangle", 1500, t, t + .06, decay(v, t, .04, g)); nz(t, "bandpass", 2300, .8, .07, v * .7, g); },
    clap: (t, v) => { for (const [o, a] of [[0, .5], [.011, .6], [.024, 1]]) nz(t + o, "bandpass", 1500, 1.1, a === 1 ? .13 : .012, v * a, percBus); },
    gate: (t, v) => { const g = G(0, percBus); g.gain.setValueAtTime(v * .6, t); g.gain.setValueAtTime(v * .4, t + .17); g.gain.linearRampToValueAtTime(0, t + .2); hiss(t, .22, F("bandpass", 1300, .5, g)); }, /* the big snare that stops dead */
    stomp: (t, v) => skin(t, 92, 52, .2, v, .12, percBus),
    wash: (t, v) => nz(t, "bandpass", 4300, 1.4, .05, v, percBus, .012),
    bell: (t, v) => { const bp = F("bandpass", 1100, 2, decay(v, t, .16, percBus)); osc("square", 587, t, t + .2, bp); osc("square", 845, t, t + .2, bp); },
    shaker: (t, v) => nz(t, "bandpass", 5600, .9, .06, v, percBus, .018),
    tamb: (t, v) => { nz(t, "highpass", 6200, 2, .11, v * .8, percBus); nz(t + .02, "highpass", 8000, 2, .08, v * .4, percBus); },
    ride: (t, v) => { nz(t, "bandpass", 8200, 1.2, .5, v * .5, percBus); osc("square", 3170, t, t + .3, decay(v * .035, t, .25, percBus)); },
    brush: (t, v) => nz(t, "bandpass", 3000, .5, .13, v * .8, percBus, .03),
    blip: (t, v) => osc("square", pick([1760, 2093, 2637]), t, t + .04, decay(v * .4, t, .03, percBus)),
  };

  /* ---------- composition ---------- */
  const st = { on: [], bpm: 76, tonic: Math.floor(R() * 12), sec: null, bar: 0, step: 0, next: 0, count: 0, turn: 0, force: null, voicing: null, beat: 0, energy: .5, space: .5, drift: false, stay: 0 /* sections this pair has played */, vary: about() /* how long it lasts, against the usual */, left: [] /* the last two that Drift took out, latest first */, since: 0 /* when it began */, solo: false /* the one that stayed plays alone for a moment */, onBeat: null /* called as each beat is scheduled: (time, number, seconds per beat) */, pads: null /* the listener's own rhythm: eight half-beats, true where the leader plays; null = Auto */, tapped: -99, slow: false, led: 0 /* sections in a row for this leader */, soon: null /* what Drift plays next, known one bar ahead */, fresh: false /* New tune was pressed: make the next section as different as possible */ };
  const past = []; /* the last four tunes, latest first */
  const keysPast = []; /* and their keys */
  const lastVar = {}; /* the backing and beat each influence last had */
  const queue = [];
  const emit = (t, kind, inf, midi, vel) => { queue.push({ t, kind, inf, midi, vel }); if (queue.length > 900) queue.splice(0, 300); };

  function chordOf(mode, deg) {
    const s = MODES[mode].s, at = i => s[mod(deg + i, 7)] + 12 * Math.floor((deg + i) / 7), r = at(0);
    const d7 = MODES[mode].dom, third = d7 ? 4 : at(2) - r, fifth = d7 ? 7 : at(4) - r, sev = d7 ? 10 : MODES[mode].six && deg === 0 ? 9 : at(6) - r, nine = d7 ? 14 : at(8) - r;
    const pcs = [third, sev, fifth]; if (nine === 14) pcs.push(14);
    const n = nine === 14 ? "9" : "7";
    const q = sev === 9 && fifth === 7 ? (third === 3 ? "m6" : "6") : fifth === 6 ? "m7♭5" : third === 3 ? (sev === 11 ? "m(maj7)" : "m" + n) : (sev === 11 ? "maj" + n : fifth === 8 ? "+7" : n);
    const root = mod(st.tonic + r, 12);
    return { root, name: NOTE[root] + q, pcs: pcs.map(x => mod(root + x, 12)), tones: [root, ...pcs.map(x => mod(root + x, 12))] };
  }
  function voice(ch) { /* place each tone near the last voicing so chords move smoothly */
    const mid = st.voicing ? st.voicing.reduce((a, b) => a + b) / st.voicing.length : 60, c = mid * .6 + 60 * .4;
    const v = ch.pcs.map(p => { let m = p + 12 * Math.round((c - p) / 12); while (m < 51) m += 12; while (m > 71) m -= 12; return m; }).sort((a, b) => a - b);
    return st.voicing = v;
  }
  function ladder(scale, lo, hi) { const o = []; for (let m = lo; m <= hi; m++) if (scale.includes(mod(m - st.tonic, 12))) o.push(m); return o; }
  function motif(inf, lad, feel, reg) {
    const byLen = inf.lens.slice().sort((a, b) => a - b), mid = byLen.length >> 1;
    const lens = feel === "short" || feel === "riff" ? byLen.slice(0, mid + 1) : feel === "long" ? byLen.slice(mid).map(l => Math.max(4, l * 1.5 | 0)) : inf.lens;
    const rest = inf.rest + (feel === "long" ? .06 : feel === "short" ? -.05 : 0), stop = feel === "riff" ? 13 : 26;
    const notes = []; let p = pick([0, 0, 2, 4]), i = Math.floor(lad.length * ([.15, .35, .55][reg] + R() * .25));
    while (p < stop) {
      const len = pick(lens);
      if (!chance(rest) || !notes.length) notes.push({ p, len, i });
      i += pick([-2, -1, -1, 1, 1, 2, chance(.25) ? 4 : -1]);
      if (i < 1 || i > lad.length - 2) i = clamp(i, 2, lad.length - 3) + pick([-1, 0, 1]);
      p += len;
    }
    if (feel === "riff") { const up = pick([-1, 0, 0, 1]); for (const n of notes.slice()) notes.push({ p: n.p + 16, len: n.len, i: clamp(n.i + up, 0, lad.length - 1) }); } /* one bar, said twice */
    return notes;
  }
  const melScale = (inf, mode) => (inf.mel && inf.mel[mode]) || MODES[mode].s;

  /* A tune: the choices that last until New tune, Drift's next influence, or six sections. The first is always full. */
  const sketch = L => { const lead = pick(L.leads), mode = pick(L.modes);
    return { id: L.id, lead: lead[1], leadOf: lead, mode, degs: pick(MODES[mode].progs), arr: st.count ? pick(arrangements(L)) : "full", ost: Math.floor(R() * 3), beat: Math.floor(R() * 3), feel: pick(FEELS), reg: Math.floor(R() * 3), kick: L.kick || pick(KICKS) }; };
  function newTune(L) { /* of many sketches, take the one least like the last four tunes; the latest counts most */
    let best, low = 1e9;
    for (let n = 0; n < 40; n++) { const c = sketch(L), x = past.reduce((a, q, i) => a + alike(c, q) ** 2 * [1, .7, .5, .35][i], R()); if (x < low) { low = x; best = c; } }
    past.unshift(best); past.length = Math.min(4, past.length);
    lastVar[L.id] = [best.ost, best.beat];
    let at = 0; const riff = Array.from({ length: 8 }, () => { const x = at; at = clamp(at + pick([-2, -1, -1, 1, 1, 2]), -4, 4); return x; }); /* the pitches behind the listener's pads, as steps on the leader's scale */
    return { ...best, riff, k: 0, vars: { [L.id]: [best.ost, best.beat] }, bass: pick([[[0, 6], [6, 3], [10, 5]], [[0, 9], [10, 5]], [[0, 5], [7, 2], [10, 4], [14, 2]], [[0, 12]]]), comp: pick([[[0, 13]], [[0, 8], [10, 5]], [[0, 5], [6, 9]], [[2, 12]]]) };
  }
  /* the backing and beat an influence has in this tune; guests sometimes leave their backing out (-1) */
  const varsOf = (T, inf) => { if (!T.vars[inf.id]) { const l = lastVar[inf.id] || [-1, -1], o = x => pick([0, 1, 2].filter(y => y !== x)); lastVar[inf.id] = [o(l[0]), o(l[1])]; T.vars[inf.id] = [chance(.3) ? -1 : lastVar[inf.id][0], lastVar[inf.id][1]]; } return T.vars[inf.id]; };
  const beatOf = (T, inf) => { const n = varsOf(T, inf)[1]; return n && BEATS[inf.id] ? { ...inf, ...BEATS[inf.id][n - 1] } : inf; };

  /* what Drift plays after this section, or null for the same again: a second influence joins the opening one, later one of the pair is swapped after some two minutes, or four when Drift is slow, give or take a quarter. After one swap in four the one that stays first plays alone for half a minute. The two that left last do not come back yet; without another partner a new pair starts */
  const lasts = () => Math.max(1, Math.round(spell(4, st.bpm) * (st.slow ? 2 : 1) * st.vary)); /* sections a pair plays */
  const joined = (id, ...not) => { const p = partner(id, ...not); return p ? [id, p] : newPair(id, ...not); };
  const due = () => st.on.length === 1 ? spell(st.solo ? 1 : 2, st.bpm) : lasts(); /* sections until Drift changes the influences */
  function comingUp() {
    if (!st.drift || st.force !== null || st.fresh) return null;
    if (st.on.length === 1) return st.stay >= due() ? joined(st.on[0], ...st.left) : null;
    if (st.on.length < 2 || st.stay < due()) return null;
    const [gone, stays] = st.on; hear(st.on); return chance(.25) ? [stays] : joined(stays, gone, st.left[0]);
  }

  function newSection() {
    let swap = false;
    const next = st.soon || comingUp(); st.soon = null;
    if (next) { const gone = st.on.filter(x => !next.includes(x)); swap = gone.length > 0; st.left = [...gone, ...st.left].slice(0, 2); st.solo = next.length === 1; st.vary = about(); st.on = next; st.turn = swap ? 0 : 1; st.stay = 0; } /* after a swap the one that stays leads first; in the opening the one that joins does */
    if (!st.stay++) st.since = st.next;
    const act = st.on.map(id => byId[id]);
    let L = BASE;
    if (act.length) L = (st.force && act.find(a => a.id === st.force)) || act[st.turn++ % act.length];
    /* Drift: each leads for half a minute, or a whole one when slow */
    if (st.drift && !next && !st.fresh && st.force === null && st.led < spell(st.slow ? 2 : 1, st.bpm) && st.sec && act.includes(st.sec.L)) { L = st.sec.L; st.turn--; st.led++; } else st.led = 1;
    st.force = null;
    const guests = act.filter(a => a !== L).sort(() => R() - .5).slice(0, 2);
    const fresh = st.fresh; st.fresh = false;
    if (st.tune) st.tune.k++;
    const long = lasts(), turn = !st.tune || fresh || swap || st.tune.k >= (!st.drift ? 6 : long > 10 ? long / 2 : 99); /* at a quick tempo a pair plays so many sections that it gets a second tune halfway */ if (turn) { st.tune = newTune(L); st.tune.at = st.next; }
    const T = st.tune, arr = arrangements(L).includes(T.arr) ? T.arr : "full";
    const mode = turn ? T.mode : pick(L.modes); if (st.count && !fresh && chance(L.upbeat ? .5 : .35)) st.tonic = mod(st.tonic + pick(L.upbeat ? [1, 2] : [5, 7, -2, 3]), 12);
    const degs = turn ? T.degs : pick(MODES[mode].progs), prog = degs.map(d => chordOf(mode, d));
    const cast = [L, ...guests].map(inf => {
      const [inst, label, lo, hi] = turn && inf === L ? T.leadOf : pick(inf.leads), lad = ladder(melScale(inf === L ? L : L.mel ? L : inf, mode), lo, hi);
      return { inf, inst, label, lad, m: motif(inf, lad, T.feel, T.reg) };
    });
    const energy = (L.upbeat && st.count) || (st.count && !T.k) ? "full" : st.count % 5 === 0 ? "warm" : st.count % 5 === 3 ? "thin" : "full";
    const B = beatOf(T, L), half = arr === "half";
    st.sec = { L, guests, mode, degs, prog, fresh, cast, energy, arr, k: T.k, slow: !L.upbeat && prog.length === 4 && (half || chance(.4)),
      kick: B.kick || T.kick, snare: B.snare || "....x.......x...", beats: [B, ...guests.map(g => beatOf(T, g))],
      hat: B.hat || pick(["x.x.x.x.x.x.x.x.", "x.o.x.oox.o.x.o.", "o.x.o.x.o.x.o.xo", "x.ooxoo.x.ooxoo."]),
      bass: half ? pick([[[0, 14]], [[0, 9], [10, 5]]]) : B.bass ? pick(B.bass) : T.bass, comp: half ? [[0, 15]] : L.comp || T.comp };
    st.count++; st.bar = 0;
  }

  const tail = L => Math.min(.74, (L && L.echo || .32) * (.3 + st.space * 1.4)); /* echo feedback */

  /* one bar becomes a list of [step, play(time, stepDuration)] */
  function planBar() {
    const S = st.sec, b = st.bar, ev = [], ch = S.prog[(S.slow ? b >> 1 : b) % S.prog.length], e = st.energy,
      /* the Energy slider: no drums, then hats only, then sections as composed, then always full, then busy */
      still = e < .2, thin = still || (S.energy === "thin" && e < .7), warm = !thin && (e < .38 || (S.energy === "warm" && b < 4 && e < .7)), busy = e > .85, hit = .6 + e * .8,
      arr = S.arr === "bare" && e >= .7 ? "full" : S.arr, bare = arr === "bare", half = arr === "half",
      intro = S.k || thin || warm ? 9 : arr === "build" ? b >> 1 : 9; /* build: 0 = drums and bass, 1 = backing too, 2 and up = melody too */
    const add = (s, f) => ev.push([s, f]);
    /* in half-time a one-bar pattern is stretched over two bars */
    const wide = !half ? add : (s, f) => { const q = s * 2 - b % 2 * 16; if (q >= 0 && q < 16) add(q, (t, d) => f(t, d * 2)); };
    const v = voice(ch);
    add(0, t => emit(t, "cast", S.L.id, 0, st.on.slice()));
    add(0, t => emit(t, "chord", S.L.id, ch.root, ch.name));
    if (!b) add(0, t => { emit(t, "mood", S.L.id, 0, thin || bare ? "thin" : warm ? "warm" : "full"); glide(fb.gain, tail(S.L), t, .2); });
    if (intro > 0 && arr !== "strip") for (const [s, len] of S.comp) add(s, (t, d) => v.forEach((m, i) => { const at = t + i * .012 + R() * .006, k = .5 + R() * .18; if (S.L.piano) mallet("piano", at, m, k, keysBus); else if (S.L.pad) sing("pad", at, m, k, len * d, pan); else ep(at, m, k, len * d); emit(t, "keys", S.L.id, m, .5); }));

    const root = 33 + mod(ch.root - 33, 12) - (mod(ch.root - 33, 12) > 8 ? 12 : 0);
    if (bare && !S.k && b < 2) { /* melody and backing open alone */ }
    else if (S.L.walk && !thin && !half) {
      const nx = S.prog[(S.slow ? (b + 1) >> 1 : b + 1) % S.prog.length].root, app = 33 + mod(nx - 33, 12) + pick([-1, 1]);
      [root, ch.pcs[0], ch.pcs[2], app].forEach((m, i) => { const n = i && i < 3 ? 33 + mod(m - 33, 12) : m; add(i * 4, (t, d) => { bass(t, n, .7, 3.6 * d); emit(t, "bass", S.L.id, n, .7); }); });
    } else for (const [s, len] of thin ? [[0, 14]] : S.bass) {
      const m = s && chance(.3) ? root + (chance(.5) ? 12 : 7) : root;
      add(s, (t, d) => { bass(t, m, .8, len * d); emit(t, "bass", S.L.id, m, .8); });
    }

    const pat = (str, name, vel, inf, put = add) => [...str].forEach((c, s) => { if (c === ".") return; const x = vel * hit * (c === "x" ? 1 : .5) * (.82 + R() * .3); put(s, t => { HIT[name](t, x); emit(t, HIT[name] && ["kick", "snare", "hat", "open"].includes(name) ? name : "perc", inf || "base", 0, x); }); });
    if (!b && S.fresh && !still && !bare) pat("x...............", "open", .9);
    if (bare) { if (S.k > 2 && !still) pat("....x.......x...", "hat", .4); }
    else if (!thin) {
      if (!warm) { pat(S.kick, "kick", .9, 0, wide); pat(S.snare, "snare", .7, 0, wide); if (chance(.35)) pat(pick([".......o........", ".........o......", "...............o"]), "snare", .4); }
      pat(S.hat, "hat", warm ? .5 : .8); if (chance(.25)) pat("..............x.", "open", .8);
      if (b === 7) pat(pick(["..........x.xx.x", "............xoxx"]), "snare", .5);
      if (e > .7) pat("..x...x...x...x.", "shaker", .22);
      if (busy) { pat(".o.o.o.o.o.o.o.o", "hat", .55); pat("..x...x...x...x.", "open", .45); if (!warm) pat(".......o......o.", "kick", .8); if (b === 3) pat("............x.xx", "snare", .45); }
    } else if (!still) pat("....x.......x...", "hat", .5);
    if (!still && !(bare && !S.k)) S.beats.forEach((inf, i) => { for (const [n, str, vel] of inf.perc) if (!i || n !== "shaker") pat(str, n, vel * (i ? .7 : 1) * (thin || bare ? .8 : 1), inf.id, wide); });

    /* The pads: looked up as each note is due, so a tap is heard at once. The leader plays them for six bars, then a guest answers for two, unless a pad was tapped in the last two bars. A note lasts until the next pad that is on, and at a quick tempo rings a little over it. */
    const byHand = () => !!st.pads && (b < 6 || S.cast.length < 2 || st.next - st.tapped < 120 * 4 / st.bpm);
    for (let i = 0; i < 8; i++) add(i * 2, (t, d) => {
      if (!st.pads || !st.pads[i] || !byHand()) return;
      const { inst, lad, inf } = S.cast[0]; let gap = 1; while (gap < 5 && !st.pads[(i + gap) % 8]) gap++;
      let m = lad[clamp(Math.round(lad.length * [.3, .45, .6][st.tune.reg]) + st.tune.riff[i] + [0, 1, 0, -1][b >> 1], 0, lad.length - 1)];
      if (gap > 1 || i % 4 === 0) m = lad.reduce((a, q) => ch.tones.includes(q % 12) && Math.abs(q - m) < Math.abs(a - m) ? q : a, 99);
      const vel = .62 + (i % 2 ? 0 : .12) + R() * .14; lead(inst, t, m, vel, Math.max(.36, gap * 2 * d), leadBus); emit(t, "lead", inf.id, m, vel);
    });
    /* phrases are two bars long and pass between the leader and its guests */
    const ph = b >> 1, side = b % 2;
    const who = ph % 2 && S.cast.length > 1 ? S.cast[1 + (ph >> 1) % (S.cast.length - 1)] : S.cast[0];
    if (intro > 1 && !(thin && ph % 2 && S.cast.length < 2)) {
      const shift = [0, 1, 0, -1][ph], last = who.m[who.m.length - 1];
      for (const n of who.m) {
        if ((n.p >= 16 ? 1 : 0) !== side) continue;
        const s = n.p % 16; let i = clamp(n.i + shift + (n === last && ph === 3 ? -1 : 0), 0, who.lad.length - 1), m = who.lad[i];
        if (n.len >= 4 || s % 8 === 0 || n === last) { let best = 99; for (const q of who.lad) if (ch.tones.includes(q % 12) && Math.abs(q - m) < Math.abs(best - m)) best = q; if (Math.abs(best - m) < 5) m = best; }
        const vel = .62 + (s % 4 ? 0 : .12) + R() * .14;
        add(s, (t, d) => { if (byHand()) return; lead(who.inst, t, m, vel, n.len * d, leadBus); emit(t, "lead", who.inf.id, m, vel); });
      }
    }

    if (intro > 0 && arr !== "airy") [S.L, ...S.guests].filter(i => i.ost && varsOf(st.tune, i)[0] >= 0).slice(0, 2).forEach((inf, k) => ostinato(inf, varsOf(st.tune, inf)[0], ch, v, half ? b >> 1 : b, wide, (k ? .7 : 1) * (byHand() ? .7 : 1) /* steps back for the listener's own melody */, thin, half ? b % 2 === 0 : true, add));
    return ev;
  }
  /* The figure behind the melody: three versions (k) per influence. b counts bars of the pattern; first: its first bar in half-time; raw: add without stretching. */
  function ostinato(inf, k, ch, v, b, add, g, thin, first, raw) {
    const near = (pc, c) => pc + 12 * Math.round((c - pc) / 12), up = c => ch.tones.map(p => near(p, c)).sort((a, b) => a - b);
    const P = (s, inst, m, vel, len, late = 0) => add(s, (t, d) => { lead(inst, t + late, m, vel * g, len * d, ostBus); emit(t + late, "ost", inf.id, m, vel * g); });
    const T = up(66), at = (a, i) => a[mod(i, a.length)];
    const run = (steps, f) => steps.forEach((s, i) => { if (!thin || i % 2 === 0) f(s, i); });
    ({
      arp: [
        () => { for (let s = 0; s < 16; s += thin ? 2 : 1) P(s, "pulse", at(T, s + b) + 12 * (s >> 2 & 1), .55, 1); },
        () => run([0, 2, 4, 6, 8, 10, 12, 14], (s, i) => P(s, "tri", i % 2 ? at(T, i >> 1) + 12 : near(ch.root, 54), .36, 1.4)),
        () => run([0, 3, 6, 9, 12, 14], (s, i) => P(s, "pulse", at(T, 3 - i + b) + (i < 2 ? 12 : 0), .55, 2))],
      kora: [
        () => [0, 3, 6, 8, 11, 14].forEach((s, i) => P(s, "kora", at(T, i * 2 + b) + (i % 3 ? 0 : -12), .8, 3)),
        () => run([0, 2, 3, 5, 6, 8, 10, 11, 13, 14], (s, i) => P(s, "kora", at(T, 9 - i) + (i < 4 ? 12 : i > 7 ? -12 : 0), .65, 2)),
        () => [0, 6, 8, 14].forEach((s, i) => { P(s, "kora", near(i % 2 ? ch.pcs[2] : ch.root, 52), .75, 4); if (i % 2 === 0) P(s, "kora", at(T, b + i), .6, 4, .03); })],
      harp: [
        () => [0, 2, 4, 6, 8, 11, 14].forEach((s, i) => P(s, "harp", at(T, i) + (i > 3 ? 12 : 0), .6, 5)),
        () => run([0, 3, 6, 8, 11, 14], (s, i) => P(s, "harp", at(T, 5 - i) + (i < 2 ? 12 : i > 3 ? -12 : 0), .6, 5)),
        () => [0, 8].forEach((s, i) => { if (!i || !thin) [near(ch.root, 50), ...T].forEach((m, n) => P(s, "harp", m + (i ? 12 : 0), i ? .4 : .55, 7, n * .05)); })],
      skank: [0, 1, 2].map(n => () => { const wet = chance(.4), hits = [[2, 6, 10, 14], [2, 3, 6, 7, 10, 11, 14, 15], [4, 12]][n], end = hits[hits.length - 1];
        hits.forEach((s, i) => add(s, (t, d) => { const o = G(1, ostBus), q = n === 1 && i % 2 ? .6 : 1; if ((wet || n === 2) && s === end) o.connect(dub); v.forEach(m => { organ(t, m + (m < 60 ? 12 : 0), .62 * g * q, (n === 2 ? 1.6 : .7) * d, o); if (q === 1) pluck("nylon", t, m, .34 * g, .1, o); emit(t, "ost", inf.id, m, .5 * g); }); })); }),
      boogie: [
        () => { const r0 = near(ch.root, 45); for (let i = 0; i < 8; i++) { P(i * 2, "steel", r0, .62, 1.6); P(i * 2, "steel", r0 + (i % 4 === 2 ? 9 : 7), .5, 1.6); } },
        () => { const r0 = near(ch.root, 45), third = mod(ch.pcs[0] - ch.root, 12); run([0, third, 7, 9, 10, 9, 7, third].map((_, i) => i * 2), (s, i) => P(s, "steel", r0 + [0, third, 7, 9, 10, 9, 7, third][i], .62, 1.8)); },
        () => { P(0, "steel", near(ch.root, 45), .7, 5); if (b % 2) [6, 8, 10].forEach((s, i) => P(s, "steel", near(ch.root, 60) + [10, 7, 5][i], .5, 2)); else [6, 7].forEach(s => v.forEach(m => P(s, "nylon", m, .4, 1.5))); }],
      nocturne: [
        () => { const N = [near(ch.root, 43), near(ch.pcs[2], 50), near(ch.root, 56), near(ch.pcs[0], 62)]; run([0, 2, 4, 6, 8, 10, 12, 14], (s, i) => P(s, "piano", N[[0, 1, 2, 3, 2, 1, 2, 3][i]], i ? .48 : .66, 4)); },
        () => { P(0, "piano", near(ch.root, 41), .66, 8); (thin ? [8] : [4, 12]).forEach(s => v.forEach(m => P(s, "piano", m, .32, 6))); },
        () => { P(0, "piano", near(ch.root, 43), .6, 8); run([2, 3, 4, 5, 6], (s, i) => P(s, "piano", at(up(62), i) + (i > 3 ? 12 : 0), .42, 5)); if (b % 2) [10, 12].forEach((s, i) => P(s, "piano", at(up(76), 2 - i), .36, 4)); }],
      montuno: [
        () => [0, 3, 4, 6, 7, 10, 11, 14].forEach((s, i) => { const m = at(T, [0, 2, 1, 3, 0, 2, 1, 3][i]); P(s, "piano", m, .36, 1.5); P(s, "piano", m + 12, .3, 1.5); }),
        () => [0, 2, 5, 7, 10, 13].forEach((s, i) => { if (i % 2) P(s, "piano", near(ch.root, 54), .42, 1.5); else [at(T, 1), at(T, 2)].forEach(m => P(s, "piano", m, .36, 1.5)); }),
        () => [0, 3, 4, 7, 8, 10, 12, 15].forEach((s, i) => P(s, "tres", at(up(62), [0, 1, 2, 1, 3, 2, 1, 0][i]), .7, 1.6))],
      oompah: [
        () => { [0, 6, 12].forEach((s, i) => P(s, "tres", near(i % 2 ? ch.pcs[2] : ch.root, 47), .6, 2)); [3, 5, 9, 11, 14].forEach(s => v.forEach(m => P(s, "accordion", m, .42, 1))); },
        () => { [0, 8].forEach((s, i) => P(s, "tres", near(i ? ch.pcs[2] : ch.root, 47), .65, 3)); [4, 12].forEach(s => v.forEach(m => P(s, "accordion", m, .45, 1.6))); },
        () => { v.forEach(m => P(0, "accordion", m, .3, 11)); [12, 13, 14, 15].forEach((s, i) => P(s, "tres", at(up(62), 3 - i), .45, 1)); }],
      seq: [
        () => { for (let s = 0; s < 16; s += thin ? 2 : 1) P(s, "seq", at(up(60), [0, 1, 2, 3, 2, 1][(s + b * 4) % 6]) + (s % 8 > 5 ? 12 : 0), s % 4 ? .5 : .68, 1); },
        () => run([0, 3, 6, 8, 11, 14], (s, i) => P(s, "seq", at(up(60), i) + (i > 3 ? 12 : 0), .7, 2)),
        () => run([0, 2, 4, 6, 8, 10, 12, 14], (s, i) => P(s, "hollow", at(up(60), b % 2 ? 7 - i : i) + (((b % 2 ? 7 - i : i) >> 2) * 12), .38, 1.6))],
      sparkle: [
        () => [0, 2, 3, 6, 8, 10, 11, 14].forEach((s, i) => P(s, "glock", at(up(78), [0, 1, 2, 3, 1, 2, 3, 2][(i + b) % 8]) + (s === 14 ? 12 : 0), .42, 2)),
        () => [0, 4, 7, 12].forEach((s, i) => P(s, "glock", at(up(84), 3 - i), .46, 3)),
        () => [0, 3, 6, 10, 12].forEach((s, i) => { P(s, "synth", at(T, i + b), .3, 1.2); P(s, "synth", at(T, i + b + 1), .26, 1.2); })],
      drone: (() => { const sa = 48 + mod(st.tonic, 12) - (st.tonic > 6 ? 12 : 0); return [
        () => [7, 12, 12, 0].forEach((x, i) => P(i * 4, "tanpura", sa + x, .75, 10)),
        () => [0, 7].forEach((x, i) => P(i * 8, "tanpura", sa + x, .85, 14)),
        () => run([0, 2, 4, 6, 8, 10, 12, 14], (s, i) => P(s, "tanpura", sa + [0, 12, 12, 7, 12, 12, 7, 12][i], i % 4 ? .42 : .7, 5))]; })(),
      riff: [
        () => [[0, 0], [3, 0], [6, 1], [8, 0], [11, 2], [14, 1]].forEach(([s, i]) => P(s, "oud", near([ch.root, ch.pcs[2], ch.pcs[0]][i], 50), .7, 2)),
        () => run([0, 2, 3, 6, 8, 10, 11, 14], (s, i) => P(s, "oud", i % 2 ? near(at(ch.pcs, i >> 1), 57) : near(ch.root, 45), i % 2 ? .5 : .65, 1.6)),
        () => [0, 8, 12, 14].forEach((s, i) => { const m = near(i === 2 ? ch.pcs[2] : ch.root, 45); P(s, "oud", m, .65, 4); P(s, "oud", m + 12, .5, 4); })],
      gliss: (() => { const l = ladder(melScale(inf, st.sec.mode), 60, 84), K = (s, i, vel, late) => raw(s, t => { pluck("koto", t + late, at(l, i), vel * g, .8, ostBus); emit(t + late, "ost", inf.id, at(l, i), vel); }); return [
        () => { if (b % 2 === 0 && first) for (let i = 0; i < 6; i++) K(12, Math.min(l.length - 1, i + 3), .5, i * .07); },
        () => run([0, 4, 6, 8, 12, 14], (s, i) => P(s, "koto", at(up(i % 3 ? 62 : 50), i), i % 3 ? .4 : .55, 4)),
        () => { if (b % 2 === 0 && first) { const n = Math.floor(l.length / 2) + b % 3; [0, .34, .6, .8, .95, 1.06, 1.15].forEach((late, i) => K(8, n, .5 - i * .05, late)); } else if (first) P(0, "koto", near(ch.root, 50), .55, 8); }]; })(), /* a run, a slow broken chord, a note that repeats faster and faster */
      stabs: [
        () => (b % 2 ? [6] : [6, 14]).forEach(s => v.forEach(m => P(s, "piano", m, .34, 1.4))),
        () => run([0, 3, 6, 10], (s, i) => P(s, "vibes", at(up(72), i + b), .36, 4)),
        () => [0, 4, 8, 12].forEach((s, i) => v.forEach((m, n) => P(s, "nylon", m, i % 2 ? .36 : .26, 1.2, n * .012)))],
      low: [
        () => P(0, "cedar", near(ch.root, 55), .3, 14),
        () => { P(0, "cedar", near(b % 2 ? ch.pcs[2] : ch.root, 55), .29, 7); P(8, "cedar", near(b % 2 ? ch.root : ch.pcs[2], 55), .26, 7); },
        () => { if (b % 2) [8, 10, 12].forEach((s, i) => P(s, "cedar", at(up(62), 2 - i), .3, i < 2 ? 1.8 : 4)); else P(0, "cedar", near(ch.root, 50), .31, 10); }],
    })[inf.ost][k]();
  }

  let plan = [];
  function schedule(until) {
    if (st.next < ctx.currentTime - .3) st.next = ctx.currentTime + .06; /* woke up late: pick up from now */
    while (st.next < until) {
      const d = 60 / st.bpm / 4;
      if (st.step === 0) { if (st.sec && (st.bar >= 8 || st.fresh)) emit(st.next, "section", st.sec.L.id, 0, 0); if (!st.sec || st.bar >= 8 || st.force !== null) newSection(); if (st.bar === 7) st.soon = comingUp(); plan = planBar(); }
      if (st.step % 2 === 0) emit(st.next, "step", "base", st.step / 2, 1);
      if (st.step % 4 === 0) st.onBeat?.(st.next, st.beat, 60 / st.bpm);
      if (st.step % 4 === 0) emit(st.next, "beat", st.sec.L.id, st.beat++, 1);
      const base = st.next + (st.step % 2 ? st.sec.L.swing * d : 0);
      for (const [s, f] of plan) if (s === st.step) sound(() => f(Math.max(ctx.currentTime, base + R() * .008), d));
      st.next += d; if (++st.step === 16) { st.step = 0; st.bar++; }
    }
  }
  /* New tune: the instruments fade over what is left of the bar while the drums play a fill, then everything comes back changed */
  function turnOver() {
    st.fresh = true; if (!st.sec || !st.step) return;
    const d = 60 / st.bpm / 4, end = st.next + (16 - st.step) * d, t0 = Math.max(ctx.currentTime, st.next - .2);
    for (const [bus, v] of [[keysBus, .5], [bassBus, .21], [leadBus, .62], [ostBus, .72]]) { const p = bus.gain; p.cancelScheduledValues(t0); p.setValueAtTime(v, t0); p.linearRampToValueAtTime(v * .06, Math.max(t0 + .05, end - .03)); p.setValueAtTime(v * .06, Math.max(t0 + .06, end - .02)); p.linearRampToValueAtTime(v, Math.max(t0 + .07, end)); }
    if (st.energy < .2) return; /* no drums at this energy */
    const id = st.sec.L.id; for (const [s, n, v] of [[10, "snare", .3], [12, "snare", .45], [13, "snare", .4], [14, "snare", .6], [14, "kick", .6], [15, "snare", .75]]) if (s >= st.step) plan.push([s, t => { HIT[n](t, v); emit(t, n, id, 0, v); }]);
  }
  function newKey() { /* at least a whole tone away, and none of the last four */
    keysPast.unshift(st.tonic); keysPast.length = Math.min(4, keysPast.length);
    st.tonic = pick([2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => mod(st.tonic + x, 12)).filter(k => !keysPast.includes(k)));
  }
  /* ends on a fixed value: a glide without an end is worked out for every sample, for ever */
  const glide = (p, v, t = ctx.currentTime, slow = .08) => { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, slow); p.setValueAtTime(v, t + slow * 10); };
  return {
    analyser, queue, state: st, schedule, buses: { drums, keysBus, bassBus, leadBus, ostBus, percBus, vinylBus },
    begin(t = ctx.currentTime + .08) { st.next = t; },
    setInfluences(ids, added) { st.on = ids.slice(); st.force = added || ""; st.stay = 0; st.soon = null; st.solo = false; st.left = []; st.vary = about(); },
    setMelody(bits, tapped) { st.pads = bits.some(x => x) ? bits : null; if (tapped) st.tapped = st.next; },
    setPace(slow) { st.slow = slow; }, /* changes come half as often */
    setDrift(x) { st.drift = x; if (!x) st.soon = null; }, /* swap one influence of the pair now and then, see comingUp */
    changeAt: () => st.next + (st.step ? 16 - st.step : 0) * 15 / st.bpm, /* when the next bar, and so a new tune, begins */
    /* when the influences playing now began and when Drift will change them; without Drift the same for the tune. Null while a change waits for the bar */
    span() {
      if (!st.sec || !st.stay || st.fresh || st.force !== null) return null;
      const bar = 240 / st.bpm; const drift = st.drift && st.on.length, left = drift ? due() - st.stay : 5 - st.tune.k; return { from: drift ? st.since : st.tune.at, to: st.next + (8 - st.bar) * bar - st.step * bar / 16 + Math.max(0, left) * 8 * bar };
    },
    reroll() { if (st.fresh) return; /* a change is already on its way */ st.soon = null; turnOver(); newKey(); st.voicing = null; st.force = ""; if (st.drift) { hear(st.on); st.left = st.on.slice(-2); st.on = newPair(...st.on); st.turn = st.stay = 0; st.vary = about(); } },
    setBpm(b) { st.bpm = b; glide(echo.delayTime, 60 / b * .75); },
    setWarmth(w) { glide(tone.frequency, 15000 * (1000 / 15000) ** w); glide(shelf.gain, w * 5); glide(drive.gain, .3 + w * .4); glide(post.gain, 1.1 - w * .35); },
    setEnergy(x) { st.energy = x; }, /* heard from the next bar */
    /* 0 = dry and close, .5 = a room, 1 = a far-off hall with long echoes */
    setSpace(x) { st.space = x; glide(near.gain, 1 - .5 * x * x); glide(verb.gain, 1.05 * x ** 1.3); glide(far.gain, 1.35 * x ** 3); glide(repeats.gain, .9 * x ** 1.4); glide(fb.gain, tail(st.sec && st.sec.L)); rooms(); },
    setVinyl(x) { glide(vinylBus.gain, x ** 1.3 * 2); glide(wow.gain, x * .0017); glide(flutter.gain, x * .00006); },
    setVolume(x) { st.loud = x; glide(volume.gain, x * x * 1.2); rooms(); },
  };
}
