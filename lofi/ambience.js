/* Copyright 2026-2027 Koromaru BV. All rights reserved. Terms of use: LICENSE.txt */
"use strict";
/* Quiet background sound for the scenes. Everything is synthesised, like the music, and nothing loops audibly: beds of noise
   breathe on slow, unrelated waves and single sounds come at random moments. createAmbience(ctx, dest) works on a live or an
   offline context. A scene without an entry in PLACES is silent. */

/* each starts its own beds and moments, and may return beat(time, number, seconds per beat), or { beat, see }; see(pass) hears what V.pass says is going on in the picture (null when nothing or hidden): in City [side from -1 to 1, nearness from 0 to 1] of the train, in Game counts of what the hero did */
const PLACES = {
  /* rain on the window, heard from inside: drops on the glass, near and far, over a dull murmur. Only a dash of hiss and no swell, or it turns into the sea */
  window({ R, rnd, out, bed, tone, burst, often, G, F }) {
    bed("pink", F("highpass", 140, .5, F("lowpass", 850, .4, G(.12, out))));
    bed("white", F("bandpass", 3600, .5, G(.04, out)), .9); /* a dash of hiss, kept perfectly level */
    bed("patter", F("lowpass", 4600, .5, G(.06, out))); bed("patter", F("lowpass", 2200, .5, G(.06, out)), .71); /* two layers at different speeds never line up again */
    often(() => R() < .2 ? rnd(.08, .2) : rnd(.4, 1.6), t => { const x = rnd(-.8, .8), v = rnd(.4, 1) ** 2; burst(t, rnd(.008, .018), .055 * v, "bandpass", rnd(1700, 3400), 2.5, x); tone(t, .035, .075 * v, rnd(380, 560), 290, x, .001); }); /* a fat one: a tick and the pane behind it */
    often(() => rnd(5, 12), t => { const x = rnd(-.5, .5), n = 1 + Math.floor(R() * 3); for (let k = 0; k < n; k++) tone(t + k * rnd(.16, .24), .06, .06 / (k + 1), rnd(700, 860), 520, x, .002); }); /* dripping on the sill */
  },
  /* the train: rolling underneath, and the wheels over a joint on every other beat */
  train({ ctx, R, rnd, out, bed, sway, tone, burst, G, F }) {
    const roll = G(.5, out), rush = G(.42, out);
    bed("brown", F("lowpass", 170, .6, roll)); bed("pink", F("bandpass", 480, .7, rush));
    sway(.19, .1, roll.gain); sway(.083, .12, rush.gain); sway(1.7, .05, roll.gain);
    return (t, n, d) => { if (n % 2) return; const gap = Math.min(.15, d * .16), far = Math.min(.52, d * .5);
      for (const [o, v] of [[0, 1], [gap, .75], [far, .6], [far + gap, .45]]) { const w = v * rnd(.85, 1.1); tone(t + o, .11, .16 * w, 118, 70, 0); burst(t + o, .05, .17 * w, "bandpass", 820, 1.1, 0, .002); burst(t + o, .018, .06 * w, "bandpass", 2300, 1.5, 0); } };
  },
  /* the campfire: a low flutter, crackle in little runs, now and then a pop */
  fire({ ctx, R, rnd, out, bed, sway, burst, tone, often, cricket, G, F }) {
    const roar = G(.22, out), air = G(.17, out);
    bed("brown", F("lowpass", 420, .5, roar)); bed("pink", F("bandpass", 1400, .5, air));
    sway(.31, .07, roar.gain); sway(1.13, .06, roar.gain); sway(2.7, .04, roar.gain); sway(.47, .05, air.gain);
    often(() => R() < .72 ? rnd(.015, .12) : rnd(.3, 1.5), t => burst(t, rnd(.003, .014), .03 + .28 * R() ** 2, "bandpass", rnd(1300, 5200), 1.2, rnd(-.4, .4)));
    often(() => rnd(3, 9), t => { const x = rnd(-.3, .3); burst(t, .05, .2, "bandpass", rnd(500, 900), .9, x); tone(t, .05, .12, 260, 120, x); for (let i = 0; i < 4; i++) burst(t + .04 + R() * .25, .006, .08, "highpass", 2500, .7, x); });
    cricket(4150, .7, .02, () => rnd(.8, 2.4));
  },
  /* the beach: every wave swells, breaks brighter and draws back; the next may begin before it is gone */
  beach({ ctx, R, rnd, out, bed, sway, often, G, F, P }) {
    const sea = G(.12, out); bed("brown", F("lowpass", 300, .5, sea)); sway(.06, .035, sea.gain);
    const lanes = [0, 1].map(k => { const g = G(0, P(k ? .3 : -.3, out)), lp = F("lowpass", 500, .4, g); bed("pink", lp, k ? .93 : 1); return { g: g.gain, f: lp.frequency }; }); let k = 0;
    often(() => rnd(8.5, 13), t => { const { g, f } = lanes[k ^= 1], v = rnd(.28, .52), up = rnd(3.8, 5.2), back = rnd(6.5, 8.5);
      g.setValueAtTime(.0001, t); g.linearRampToValueAtTime(v * .5, t + up * .65); g.linearRampToValueAtTime(v, t + up); g.setTargetAtTime(.0001, t + up + .15, back / 4);
      f.setValueAtTime(420, t); f.linearRampToValueAtTime(750, t + up * .65); f.linearRampToValueAtTime(2100, t + up + .1); f.setTargetAtTime(550, t + up + .2, back / 3.5); }, .3);
  },
  /* the pond: crickets left and right, still water, a frog and a plop now and then */
  pond({ R, rnd, out, bed, sway, tone, burst, often, cricket, G, F, P, O }) {
    const night = G(.13, out); bed("pink", F("bandpass", 600, .5, night)); sway(.09, .04, night.gain);
    cricket(4320, -.7, .085, () => rnd(.55, 1.1)); cricket(3890, .6, .06, () => rnd(.7, 1.9)); cricket(4700, .15, .025, () => rnd(.4, .8));
    often(() => rnd(7, 18), t => { const x = rnd(-.5, .5), f = rnd(95, 125), g = G(1, P(x, out)), n = 1 + (R() < .6); /* a throat closing and opening some 28 times a second */
      for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { const o = O(), e = G(0, F("bandpass", 520 + i * 240 + j * 22, 3, g)), at = t + i * .34 + j * .034; o.type = "sawtooth"; o.frequency.value = f * (1 + j * .012); e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(.8 * Math.sin((j + 1) / 8 * 3.14), at + .008); e.gain.linearRampToValueAtTime(0, at + .03); o.connect(e); o.start(at); o.stop(at + .04); } }, rnd(3, 7));
    often(() => rnd(6, 15), t => { const x = rnd(-.6, .6); tone(t, .11, .2, 330, 900, x); burst(t, .05, .025, "bandpass", 1100, .8, x); if (R() < .5) tone(t + .13, .07, .09, 520, 1250, x); }, rnd(2, 6));
  },
  /* adventure: wind over the grass, and three sheep whose bells knock while they graze */
  adventure({ R, rnd, often, wind, whoosh, bell, note }) {
    const blow = wind("pink", .5, 0, .045, 400);
    often(() => rnd(9, 16), t => blow(t, rnd(.055, .075), rnd(3, 5), rnd(5, 7), rnd(450, 540)), 1); /* nearly level, or it is a wave */
    often(() => rnd(4.5, 10), t => whoosh(t, rnd(.005, .012), rnd(.7, 1.3), rnd(480, 640), rnd(1200, 1700)), 2);
    const flock = [[0, -.6, .05], [7, .5, .036], [2, .1, .024]];
    often(() => rnd(2.5, 7), t => { const [s, x, v] = flock[Math.floor(R() * 3)], n = 1 + Math.floor(R() * 4); let at = t; for (let i = 0; i < n; i++) { bell(at, note(s, 1), v * rnd(.4, 1), .38, x, [[1, 1], [1.51, .5], [2.63, .3]]); at += rnd(.16, .5); } }, 2);
  },
  /* journey: a mild breeze, and a wind chime that answers each breath of it */
  journey({ R, rnd, often, wind, whoosh, bell, note }) {
    const blow = wind("pink", .5, -.1, .042, 340), tubes = [0, 2, 7, 12, 14, 19];
    often(() => rnd(11, 18), t => blow(t, rnd(.05, .065), rnd(3, 5), rnd(5, 7), rnd(390, 470)), 1); /* nearly level, or it is a wave */
    often(() => rnd(7, 13), t => { const up = rnd(1, 1.7); whoosh(t, rnd(.004, .009), up, rnd(420, 560), rnd(950, 1350));
      const n = 3 + Math.floor(R() * 5); let at = t + up * .9; for (let i = 0; i < n; i++) { bell(at, note(tubes[Math.floor(R() * 6)], 1), rnd(.012, .04), 2.6, rnd(.1, .6), [[1, 1], [2.76, .28], [5.4, .07]]); at += rnd(.12, .75); } }, 2);
  },
  /* clouds: no steady air at all (that was a hair dryer) and no swells (that was the sea). Short wisps drift past and vanish, light tones float up in the quiet between them */
  clouds({ R, rnd, often, wisp, tone, note }) {
    const steps = [0, 2, 7, 12, 14, 19]; let last = -1;
    often(() => rnd(3, 6.5), t => { const n = 1 + (R() < .4), x = rnd(-.8, .8); for (let i = 0; i < n; i++) wisp(t + i * rnd(.5, .9), rnd(.7, 1.3), rnd(1, 1.9), rnd(.005, .012), rnd(1200, 1700), rnd(2100, 3000), x, x + rnd(.4, .9) * (x > 0 ? -1 : 1)); }, .6);
    often(() => rnd(2.2, 5), t => { let k; do k = Math.floor(R() * 6); while (k === last); last = k; const f = note(steps[k], 1), x = rnd(-.6, .6), v = rnd(.018, .034), a = rnd(.5, 1); tone(t, 3.6, v, f, f, x, a); tone(t + .08, 3.2, v * .6, f * 1.004, f * 1.004, -x, a); if (R() < .3) tone(t + .5, 2.6, v * .3, f * 2, f * 2, x, a); }, 1.5);
  },
  /* desert: a dry, narrow wind that moans over the dunes, and grains of sand on stone in the gusts */
  desert({ R, rnd, often, wind, whoosh, burst }) {
    wind("brown", .5, 0, .085, 220); const moan = wind("pink", 6, .2, .025, 340);
    often(() => rnd(7, 13), t => { const up = rnd(1.5, 2.4); whoosh(t, rnd(.007, .015), up, rnd(290, 380), rnd(640, 900)); moan(t + up * .4, rnd(.1, .17), up, up * 2, rnd(460, 620));
      const n = 10 + Math.floor(R() * 14), x = rnd(-.5, .5); for (let i = 0; i < n; i++) burst(t + up * .5 + (R() + R()) * up * .8, rnd(.003, .008), rnd(.006, .028), "bandpass", rnd(2600, 4800), 1.5, x + rnd(-.3, .3)); }, 1.5);
  },
  /* snow: hushed and low; now and then snow slides off a branch */
  snow({ rnd, often, wind, whoosh, burst, tone }) {
    const blow = wind("pink", .5, -.2, .06, 240), far = wind("pink", 3, .4, .012, 420);
    often(() => rnd(10, 17), t => { const up = rnd(4, 6), back = rnd(6, 9); blow(t, rnd(.08, .11), up, back, rnd(280, 340)); far(t + 1.5, rnd(.04, .08), up, back, rnd(520, 680)); }, 1); /* hardly swells: a big low swell is a wave */
    often(() => rnd(4, 9.5), t => whoosh(t, rnd(.008, .018), rnd(.9, 1.5), rnd(340, 460), rnd(850, 1250)), 2);
    often(() => rnd(12, 28), t => { const x = rnd(-.6, .6); burst(t, .35, .03, "lowpass", 900, .5, x, .12); tone(t + .42, .12, .09, 105, 62, x, .008); burst(t + .42, .09, .035, "lowpass", 500, .5, x, .008); }, rnd(5, 9));
  },
  /* jungle: two choirs of insects that come and go, leaves stirring, a far bird, a drip off a leaf */
  jungle({ R, rnd, out, bed, sway, tone, burst, often, cricket, G, F, P }) {
    bed("pink", F("bandpass", 420, .5, G(.05, out)));
    for (const [f, buzz, x, slow] of [[4600, 31, -.6, .071], [5600, 43, .65, .053]]) { const swell = G(.022, P(x, out)), wing = G(.5, swell); bed("white", F("bandpass", f, 9, wing)); sway(buzz, .45, wing.gain); sway(slow, .018, swell.gain); }
    cricket(3700, .3, .022, () => rnd(.9, 2.6));
    often(() => rnd(3, 8), t => { const x = rnd(-.7, .7), n = 8 + Math.floor(R() * 14), d = rnd(.5, 1.3); for (let i = 0; i < n; i++) burst(t + (R() + R()) / 2 * d, rnd(.012, .04), rnd(.008, .035), "bandpass", rnd(1300, 2900), 1, x, .006); });
    often(() => rnd(14, 30), t => { const x = rnd(-.8, .8), f = rnd(1250, 1650), n = 2 + Math.floor(R() * 2); for (let i = 0; i < n; i++) tone(t + i * .34, .2, .022, f * (i % 2 ? .84 : 1), f * (i % 2 ? .78 : 1.09), x, .03); }, rnd(5, 9));
    often(() => rnd(2, 6), t => { const x = rnd(-.6, .6); tone(t, .06, .05, 720, 1050, x); });
  },
  /* lanterns: water trickling over stones, and far off a temple bell */
  lanterns({ R, rnd, out, bed, tone, often, bell, note, G, F }) {
    bed("pink", F("bandpass", 700, .6, G(.045, out)));
    often(() => R() < .6 ? rnd(.03, .13) : rnd(.15, .5), t => { const f = rnd(420, 1250); tone(t, rnd(.025, .07), rnd(.01, .05), f, f * rnd(1.15, 1.6), rnd(-.5, .3), .004); });
    often(() => rnd(22, 38), t => { const f = note(0, -1), x = .35; bell(t, f, .05, 6.5, x, [[1, 1], [2, .5], [2.74, .3], [4.1, .12]]); bell(t, f * 1.004, .03, 6.5, x, [[1, 1], [2, .5]]); }, rnd(5, 8));
  },
  /* city: rain falling on the water some way off, a murmur of streets, cars that pass, and the train on the quay, heard only while it crosses the picture */
  city({ ctx, R, rnd, out, bed, sway, tone, burst, often, G, F, P }) {
    const far = G(.1, out); bed("brown", F("lowpass", 240, .5, far)); sway(.07, .025, far.gain);
    /* far off: dull, blurred by three layers at different speeds, hardly ever a drop close by */
    for (const [cut, v, rate] of [[1300, .02, .9], [1000, .024, .67], [800, .028, .48]]) bed("plips", F("lowpass", cut, .4, F("lowpass", cut * 1.2, .4, G(v, out))), rate); bed("pink", F("bandpass", 1000, .4, G(.045, out)));
    often(() => rnd(1.5, 5), t => { const f = rnd(420, 720); tone(t, rnd(.04, .07), rnd(.008, .02), f, f * rnd(1.4, 1.7), rnd(-.8, .8), .008); });
    const lanes = [0, 1].map(k => { const p = P(0, out), g = G(0, p), f = F("lowpass", 300, .5, g); bed("pink", f, k ? .91 : 1); return { p: p.pan, g: g.gain, f: f.frequency }; }); let k = 0;
    often(() => rnd(9, 18), t => { const { p, g, f } = lanes[k ^= 1], side = R() < .5 ? -1 : 1, d = rnd(2, 3), v = rnd(.07, .14);
      g.setTargetAtTime(v, t, d / 3); g.setTargetAtTime(0, t + d, d / 2.2); f.setTargetAtTime(rnd(600, 900), t, d / 3); f.setTargetAtTime(260, t + d, d / 2);
      if (p) { p.setTargetAtTime(-.8 * side, t - .01, .05); p.setTargetAtTime(.8 * side, t + d * .5, d / 2); } }, 4);
    const side = P(0, out), rail = G(0, side); bed("brown", F("bandpass", 170, .6, G(1.5, rail))); bed("pink", F("bandpass", 620, 1.2, G(.5, rail))); let near = 0, x = 0;
    return {
      see(pass) { const [px, n] = pass || [x, 0]; if (n === near && px === x) return; near = n; x = px; rail.gain.setTargetAtTime(.15 * n, ctx.currentTime, .15); side.pan?.setTargetAtTime(.75 * x, ctx.currentTime, .1); },
      beat(t, n, d) { if (near < .15) return; for (const [o, v] of [[0, 1], [Math.min(.13, d * .15), .7]]) { const w = v * near * rnd(.8, 1.1); tone(t + o, .08, .1 * w, 150, 92, .75 * x); burst(t + o, .04, .06 * w, "bandpass", 700, 1.2, .75 * x, .003); } },
    };
  },
  /* drive: an engine purring on the key note, tyres on the road, a seam in the asphalt now and then */
  drive({ rnd, out, bed, sway, tone, burst, often, hum, G, F }) {
    const engine = G(.11, out), box = F("lowpass", 260, .7, engine); hum(0, -2, "sawtooth", G(.5, box)); hum(.09, -2, "triangle", G(.8, box)); hum(7, -2, "sine", G(.3, box)); sway(.11, .025, engine.gain); sway(9.3, .012, engine.gain);
    const road = G(.16, out); bed("pink", F("lowpass", 520, .5, road)); sway(.077, .05, road.gain);
    often(() => rnd(3.5, 9), t => { for (const [o, v] of [[0, 1], [.17, .7]]) { tone(t + o, .08, .09 * v, 98, 62, 0, .004); burst(t + o, .03, .025 * v, "bandpass", 520, 1, 0, .003); } });
  },
  /* study: typing in runs with pauses to think, and a clock that keeps the beat */
  study({ R, rnd, out, bed, tone, burst, often, G, F }) {
    bed("pink", F("lowpass", 420, .5, G(.035, out)));
    const key = (t, big) => { const x = rnd(-.25, .25), v = rnd(.5, 1); burst(t, .012, .05 * v, "bandpass", big ? 1300 : rnd(1900, 2900), 1.6, x); tone(t, .03, .06 * v, big ? 170 : rnd(230, 300), big ? 120 : 180, x, .002); burst(t + rnd(.05, .08), .007, .016 * v, "bandpass", 3200, 1.6, x); };
    often(() => rnd(3.5, 8), t => { const n = 4 + Math.floor(R() * 14); let at = t; for (let i = 0; i < n; i++) { const big = i && R() < .17; key(at, big); at += rnd(.09, .2) + (R() < .1 ? .3 : 0); } }, 1);
    return (t, n) => { const f = n % 2 ? 1750 : 2150; burst(t, .009, .035, "bandpass", f, 4, .55); tone(t, .025, .012, f / 2, f / 2.2, .55, .001); };
  },
  /* records: the needle in the groove, and the cat purring in and out on the warm amplifier */
  bars({ R, rnd, out, bed, sway, burst, often, G, F, P }) {
    bed("brown", F("lowpass", 120, .5, G(.09, out))); bed("pink", F("bandpass", 1800, .5, G(.012, out)));
    often(() => R() < .3 ? rnd(.03, .12) : rnd(.2, 1.1), t => burst(t, rnd(.002, .007), .006 + .04 * R() ** 3, "bandpass", rnd(1100, 2600), 1.2, rnd(-.4, .4)));
    const breath = G(0, P(.3, out)), throat = G(.5, breath); bed("pink", F("lowpass", 380, .8, F("highpass", 70, .5, throat))); sway(24.5, .48, throat.gain); let n = 0;
    often(() => 1.65 + rnd(-.12, .12), t => { const out = n++ % 2, rest = n % 26 > 19; breath.gain.setTargetAtTime(rest ? 0 : out ? .3 : .2, t, .14); breath.gain.setTargetAtTime(.012 * !rest, t + 1.25, .09); }, 1.5);
  },
  /* signal: oppressive. A throaty drone whose vowel shifts, far synth swells that open and close, a rare impact deep below; over that mains hum on the key note, a relay ticking, and bytes in high and low blips that spell something */
  cyber({ R, rnd, out, sway, tone, burst, often, hum, note, G, F, P, O }) {
    const chest = G(.5), throat = G(.2, out); hum(-.05, -2, "sawtooth", chest); hum(.07, -2, "sawtooth", chest); hum(0, -3, "triangle", G(.07, out)); sway(.037, .09, throat.gain);
    for (const [f, q, v, w, d] of [[300, 5, 1, .029, 110], [760, 7, .5, .043, 260]]) { const b = F("bandpass", f, q, G(v, throat)); chest.connect(b); sway(w, d, b.frequency); }
    let turn = 0; often(() => rnd(13, 24), t => { const s = [0, 7, 0, -5][turn++ % 4], d = rnd(7, 10), x = rnd(-.5, .5), g = G(0, P(x, out)), lp = F("lowpass", 110, 2.5, g), f = note(s, -1);
      g.gain.setValueCurveAtTime(Float32Array.from({ length: 65 }, (_, i) => .075 * Math.sin((i / 64) ** .7 * Math.PI) ** 1.5), t, d); lp.frequency.setValueAtTime(110, t); lp.frequency.exponentialRampToValueAtTime(rnd(650, 1100), t + d * .4); lp.frequency.exponentialRampToValueAtTime(110, t + d);
      for (const c of [-9, 1, 10]) { const o = O(); o.type = "sawtooth"; o.detune.value = c; o.frequency.setValueAtTime(f * .97, t); o.frequency.exponentialRampToValueAtTime(f, t + 1.4); o.connect(lp); o.start(t); o.stop(t + d + .05); } }, 4);
    often(() => rnd(24, 45), t => { tone(t, 4.5, .3, 72, 33, 0, .03); tone(t, 1.6, .09, 145, 66, 0, .02); burst(t, 2.6, .05, "lowpass", 240, .6, 0, .04); }, rnd(9, 14));
    const g = G(.075, out), f = F("lowpass", 330, 1.2, g); hum(0, -2, "sawtooth", G(.5, f)); hum(.06, -2, "sawtooth", G(.4, f)); hum(7, -1, "sine", G(.12, f)); sway(.05, 90, f.frequency); sway(.13, .02, g.gain);
    const says = "still here "; let k = 0;
    often(() => rnd(5, 11), t => { const c = says.charCodeAt(k++ % says.length), x = rnd(-.6, .6); for (let i = 0; i < 8; i++) tone(t + i * .085, .045, .016, note(c >> (7 - i) & 1 ? 7 : 0, 2), note(c >> (7 - i) & 1 ? 7 : 0, 2), x, .004); }, 3);
    often(() => rnd(2, 7), t => { const x = rnd(-.5, .5); burst(t, .006, .04, "bandpass", 1900, 2, x); if (R() < .4) burst(t + .09, .005, .025, "bandpass", 1600, 2, x); });
  },
  /* game: an old television left on, and what the hero does: footsteps, a hop, a soft landing, a twinkle for the bubble, the fire while they are near it */
  arcade({ ctx, R, rnd, out, bed, sway, tone, burst, often, hum, bell, note, G, F, P }) {
    const g = G(.045, out), f = F("lowpass", 420, .8, g); hum(0, -2, "square", G(.35, f)); hum(0, -1, "triangle", G(.3, f)); sway(.09, .01, g.gain);
    bed("pink", F("bandpass", 2300, .6, G(.012, out)));
    often(() => rnd(6, 16), t => { const n = 2 + Math.floor(R() * 5), x = rnd(-.3, .3); for (let i = 0; i < n; i++) burst(t + R() * .22, rnd(.002, .006), rnd(.01, .03), "bandpass", rnd(1800, 3800), 1.3, x); });
    const X = -.25, glow = G(0, P(X, out)); bed("brown", F("lowpass", 420, .5, G(.9, glow))); bed("pink", F("bandpass", 1400, .5, G(.5, glow))); let was = null, fire = 0;
    often(() => R() < .7 ? rnd(.02, .13) : rnd(.3, 1.2), t => { if (fire > .1) burst(t, rnd(.003, .014), fire * (.03 + .24 * R() ** 2), "bandpass", rnd(1300, 5000), 1.2, X + rnd(-.15, .15)); });
    return { see(now) {
      const t = ctx.currentTime + .005, near = now ? now.fire : 0; if (Math.abs(near - fire) > .01 || (!near && fire)) { fire = near; glow.gain.setTargetAtTime(.26 * fire, t, .25); }
      if (now && was) {
        if (now.jumps !== was.jumps) tone(t, .17, .075, note(0, 0), note(12, 0), X, .008);
        if (now.bubbles !== was.bubbles) [0, 7, 12, 14, 19, 24].forEach((s, i) => bell(t + i * .075, note(s, 1), .04 - i * .004, .7, X + i * .08, [[1, 1], [2, .2]]));
        if (now.lands !== was.lands) { tone(t, .07, .09, 150, 80, X, .003); burst(t, .03, .04, "bandpass", 700, .9, X, .002); }
        else if (now.steps !== was.steps) { const odd = now.steps % 2; tone(t, .035, .05 * rnd(.8, 1.1), odd ? 190 : 165, 105, X, .002); burst(t, .018, .035 * rnd(.7, 1.1), "bandpass", odd ? 1050 : 880, 1.1, X, .002); }
      }
      was = now;
    } };
  },
  /* underwater: the weight of the sea, and strings of bubbles on their way up */
  sea({ R, rnd, out, bed, sway, tone, often, G, F }) {
    const deep = G(.34, out); bed("brown", F("lowpass", 190, .6, deep)); sway(.053, .1, deep.gain); const mid = F("lowpass", 380, 1, G(.07, out)); bed("pink", mid); sway(.037, 140, mid.frequency);
    often(() => rnd(2.5, 7), t => { const n = 3 + Math.floor(R() * 9), x = rnd(-.6, .6); let at = t, f = rnd(260, 420); for (let i = 0; i < n; i++) { tone(at, rnd(.05, .1), rnd(.05, .15), f, f * rnd(1.5, 2), x + rnd(-.1, .1), .008); f *= rnd(.96, 1.12); at += rnd(.05, .19); } }, 1);
    often(() => rnd(9, 20), t => tone(t, .2, .12, 130, 250, rnd(-.4, .4), .03));
  },
  /* cataclysm: the world breaking. A quiet, uneasy floor; then a quake: a crack, the ground tearing open, a hard trembling rumble, rubble, aftershocks, in step with the picture. Below it a low chord that swells and sinks like the ring turning.
     No fine crackle: that is the campfire's */
  cataclysm({ ctx, R, rnd, out, bed, sway, tone, burst, often, hum, note, G, F }) {
    const deep = G(.24, out); bed("brown", F("lowpass", 130, .7, deep)); sway(.047, .07, deep.gain); sway(.31, .03, deep.gain);
    /* the rumble trembles at three uneven speeds and is driven until it growls, so that small speakers carry it too */
    const quake = G(.07, out), grit = ctx.createWaveShaper(); grit.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 3.2) * .5); grit.connect(F("lowpass", 900, .5, quake));
    const shake = G(.6, grit); bed("brown", F("lowpass", 200, .9, G(2.2, shake))); bed("pink", F("bandpass", 260, .9, G(1.6, shake)), .8); for (const [f, d] of [[5.3, .24], [8.7, .26], [13.1, .2]]) sway(f, d, shake.gain);
    for (const [s, o, v, f] of [[0, -1, .022, .041], [7, -1, .016, .059], [0, 0, .008, .083]]) { const g = G(v, out); hum(s, o, "triangle", g); sway(f, v, g.gain); }
    const rubble = (t, n, v, x) => { let at = t; for (let i = 0; i < n; i++) { const w = v * rnd(.5, 1) * (1 - i / n * .7), f = rnd(170, 420), y = x + rnd(-.4, .4); burst(at, rnd(.05, .1), .12 * w, "bandpass", f * 1.8, .9, y, .003); tone(at, .08, .12 * w, f, f * .65, y, .003); at += rnd(.05, .24); } };
    const crack = (t, v, x) => { burst(t, .16, .2 * v, "bandpass", rnd(700, 1100), .6, x, .001); burst(t, .05, .1 * v, "highpass", 1800, .6, x, .001); tone(t, .3, .3 * v, 170, 42, x, .002);
      let at = t + .05, gap = rnd(.05, .08); for (let i = 0; i < 14; i++) { burst(at, rnd(.02, .05), .1 * v * (1 - i / 18), "bandpass", rnd(420, 1500), 1, x + i * .04 * (x > 0 ? -1 : 1), .001); at += gap * rnd(.6, 1.3); gap *= 1.09; } }; /* tearing: snaps that run off to one side */
    const strike = (t, x) => { crack(t, 1, x); tone(t, 3.2, .3, 66, 30, 0, .02); rubble(t + rnd(.7, 1.1), 12 + Math.floor(R() * 8), 1, x); };
    /* p: beats into the turn of the world on screen, or null when nobody is watching; then a quake comes by itself now and then */
    let p = null, lv = .07; const level = (v, t, tau) => quake.gain.setTargetAtTime(v, t, tau);
    often(() => rnd(14, 26), t => { if (p !== null) return; const hold = rnd(1.8, 3); strike(t, rnd(-.5, .5)); level(1, t, .06); level(.3, t + hold, .5); level(.07, t + hold + 2, .9); }, 2);
    often(() => rnd(4, 9), t => { if (p === null || p < 12 || p > 28) rubble(t, 3 + Math.floor(R() * 4), p > 18 ? .2 : .4, rnd(-.6, .6)); });
    return { see(now) {
      const t = ctx.currentTime + .005, was = p, past = q => was !== null && p !== null && was < q && p >= q && p - was < 3, x = rnd(-.5, .5); p = now;
      const want = p === null || p < 6 || p > 20 ? .07 : p < 12 ? .1 + (p - 6) / 6 * .3 : p < 16 ? 1 : p < 18 ? .45 : .2; if (Math.abs(want - lv) > .015) { lv = want; level(lv, t, p > 12 && p < 13 ? .05 : p > 15 ? .5 : .2); }
      for (const [q, v] of [[6.5, .25], [8.6, .35], [10.4, .5]]) if (past(q)) { crack(t, v, x); rubble(t + .3, 4 + Math.floor(R() * 4), v + .2, x); } /* the cracks spread */
      if (past(12.2)) strike(t, x); /* it breaks */
      for (const [q, v] of [[14.3, .6], [16.6, .4]]) if (past(q)) { crack(t, v, x); rubble(t + .3, 7, v, -x); } /* the pieces part */
      if (past(27.6)) for (const [s, o, v] of [[0, -1, .1], [7, -1, .07], [0, 0, .06], [7, 0, .035], [0, 1, .02]]) tone(t, 5, v, note(s, o), note(s, o), 0, 1.4); /* light: the next world */
    } };
  },
};
/* evens the scenes out: about -20 to -30 dB above 250 Hz at full level */
const TRIM = { adventure: 2.4, journey: 2.4, clouds: 1.8, desert: 2.3, snow: 2, jungle: 2.8, lanterns: 2.4, study: 2.2, bars: 1.2, cyber: .8, arcade: .85, drive: .65, sea: .65, cataclysm: .6 };

function createAmbience(ctx, dest) {
  const sr = ctx.sampleRate, { part, source, sound } = createTidy(ctx) /* see music.js */, R = Math.random, rnd = (a, b) => a + R() * (b - a);
  const G = (v, to) => { const g = part("Gain"); g.gain.value = v; if (to) g.connect(to); return g; };
  const F = (type, f, q, to) => { const b = part("BiquadFilter"); b.type = type; b.frequency.value = f; b.Q.value = q; if (to) b.connect(to); return b; };
  const P = (x, to) => { if (!ctx.createStereoPanner) return G(1, to); const p = part("StereoPanner"); p.pan.value = x; p.connect(to); return p; };
  const O = () => source(ctx.createOscillator()), B = kind => { const s = source(ctx.createBufferSource()); s.buffer = buf(kind); return s; };
  const guard = ctx.createDynamicsCompressor(); guard.threshold.value = -9; guard.ratio.value = 12; guard.attack.value = .002; guard.release.value = .15; guard.knee.value = 4; guard.connect(dest);
  const master = G(0, guard), soften = F("lowpass", 7500, .5, master);

  /* two seconds of fade over the seam keep the slow, low noises from clicking when they come round */
  const patter = function* (wet) { /* some sixteen small drops a second, most of them faint, each a tiny ring of the glass; the end runs on into the start. wet: on water, where each drop is a bubble whose note rises */
    const n = Math.floor(sr * 14), b = ctx.createBuffer(2, n, sr), L = b.getChannelData(0), Q = b.getChannelData(1); let sum = 0;
    for (let k = 0; k < (wet ? 130 : 225); k++) { if (k % 60 === 59) yield;
      const at = Math.floor(R() * n), f = wet ? 550 * 3.4 ** R() : 900 * 3.6 ** R(), d = (wet ? rnd(.004, .012) : rnd(.0008, .0032)) * sr, v = .12 + .6 * R() ** 3, x = R(), m = Math.min(n, Math.floor(d * 7)), w = 2 * Math.PI * f / sr;
      for (let i = 0; i < m; i++) { const y = v * Math.exp(-i / d) * Math.sin(w * i * (wet ? 1 + .35 * i / m : 1)) * Math.min(1, i / (wet ? 30 : 8)), p = (at + i) % n; L[p] += y * Math.sqrt(1 - x); Q[p] += y * Math.sqrt(x); }
    }
    for (let i = 0; i < n; i++) sum += L[i] ** 2 + Q[i] ** 2; const g = .2 / Math.sqrt(sum / n / 2); for (let i = 0; i < n; i++) { L[i] *= g; Q[i] *= g; }
    return b;
  };
  /* made in pieces, resting at each yield: see buf */
  const noise = function* (kind) {
    if (kind === "patter" || kind === "plips") return yield* patter(kind === "plips");
    const n = Math.floor(sr * 8), x = Math.floor(sr * 2), b = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) { if (c) yield;
      const raw = new Float32Array(n + x), d = b.getChannelData(c); let l = 0, p0 = 0, p1 = 0, p2 = 0, sum = 0;
      for (let i = 0; i < n + x; i++) { const w = R() * 2 - 1;
        if (kind === "brown") { l = (l + .02 * w) / 1.02; raw[i] = l; }
        else if (kind === "pink") { p0 = .99765 * p0 + w * .099; p1 = .963 * p1 + w * .2965; p2 = .57 * p2 + w * 1.0527; raw[i] = p0 + p1 + p2 + w * .1848; }
        else raw[i] = w; }
      for (let i = 0; i < n; i++) { const k = i / x; d[i] = i < x ? raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k) : raw[i]; sum += d[i] ** 2; }
      const g = .2 / Math.sqrt(sum / n); for (let i = 0; i < n; i++) d[i] *= g;
    }
    return b;
  };
  const made = {}, busy = {}, more = kind => { const r = (busy[kind] ||= noise(kind)).next(); if (r.done) made[kind] = r.value; return made[kind]; };
  const buf = kind => { while (!made[kind]) more(kind); return made[kind]; };
  /* get them ready a piece at a time, so that the picture does not stall when a scene first needs one */
  if (ctx.startRendering === undefined) { const todo = ["white", "pink", "brown", "patter", "plips"], prep = () => { while (made[todo[0]]) todo.shift(); if (!todo.length) return; more(todo[0]); setTimeout(prep, 250); }; setTimeout(prep, 1500); }

  let key = 0; const note = (s, o) => 261.63 * 2 ** ((key + s) / 12 + o); /* key: semitones above C */

  /* one place that is sounding: its own fader, and everything it started */
  function place(id) {
    const out = G(0, soften), made = [], every = [];
    const bed = (kind, to, rate = 1) => { const s = B(kind); s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start(0, R() * 7); made.push(s); return s; };
    const sway = (f, depth, param) => { const o = O(), g = G(depth); o.frequency.value = f; o.connect(g); g.connect(param); o.start(); made.push(o); };
    /* a puff of noise; v is its level after the filter, however narrow that is */
    const burst = (t, d, lv, type, f, q, pan, a = .001) => { const v = lv / .2 / (type === "bandpass" ? Math.sqrt(Math.min(1, 3.14 * f / q / sr)) : 1), s = B("white"), g = G(0, P(pan, out)); s.connect(F(type, f, q, g)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(v * .001, t + a + d); s.start(t, R() * 7); s.stop(t + a + d + .02); };
    const tone = (t, d, v, f0, f1, pan, a = .003) => { const o = O(), g = G(0, P(pan, out)); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + a + d * .6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(v * .001, t + a + d); o.connect(g); o.start(t); o.stop(t + a + d + .02); };
    /* call f(t) again and again, waiting gap() seconds in between */
    const now = ctx.currentTime, often = (gap, f, first = gap()) => every.push({ t: now + first, gap, f });
    /* a cricket: short trains of pulses, far off to one side */
    const cricket = (f, pan, v, gap) => often(gap, t => { const n = 3 + Math.floor(R() * 2); for (let i = 0; i < n; i++) tone(t + i * .042, .026, v * (.7 + i * .1), f, f * .985, pan, .007); });
    /* wind: always a breath of it (lv, at f0), and blow() for a gust that climbs to level v and pitch f and sinks back */
    const wind = (kind, q, pan, lv, f0) => { const g = G(lv, P(pan, out)), f = F("bandpass", f0, q, g); bed(kind, f, rnd(.85, 1)); return (t, v, up, back, f1) => { g.gain.setTargetAtTime(v, t, up / 2.5); g.gain.setTargetAtTime(lv, t + up, back / 3); f.frequency.setTargetAtTime(f1, t, up / 2); f.frequency.setTargetAtTime(f0, t + up, back / 2.5); }; };
    const bell = (t, f, v, d, pan, parts) => { for (const [k, w] of parts) tone(t, d / Math.sqrt(k), v * w, f * k, f * k, pan, .002); };
    /* a steady tone, s semitones above the key note; it moves along when the key changes */
    const hum = (s, o, type, to) => { const n = O(); n.type = type; n.frequency.value = note(s, o); n.connect(to); n.start(); made.push(n); hums.push([n, s, o]); };
    /* a wisp of air: up seconds to appear, down seconds to vanish, gliding from f0 to f1 and from side x0 to x1 */
    const wisp = (t, up, down, lv, f0, f1, x0, x1) => { const p = P(x0, out), g = G(0, p), f = F("bandpass", f0, 3.6, g), s = B("white"), v = lv / .2 / Math.sqrt(Math.min(1, 3.14 * f0 / 3.6 / sr)), end = t + up + down;
      s.connect(f); g.gain.setValueCurveAtTime(Float32Array.from({ length: 33 }, (_, i) => v * Math.sin(i / 32 * Math.PI) ** 2), t, up + down); f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, end);
      if (p.pan) { p.pan.setValueAtTime(x0, t); p.pan.linearRampToValueAtTime(Math.max(-1, Math.min(1, x1)), end); } s.start(t, R() * 4); s.stop(end + .05); };
    /* a whoosh: the pitch climbs from low to top and falls back while it crosses from one side to the other */
    const whoosh = (t, v, up, low, top) => { const x = R() < .5 ? -.8 : .8; wisp(t, up, up * .9, v, low, top, x, 0); wisp(t + up * .9, up, up * 1.5, v * .9, top, low, x * .1, -x); };
    const hums = [], act = sound(() => PLACES[id]({ ctx, R, rnd, out, bed, sway, burst, tone, often, cricket, wind, bell, hum, wisp, whoosh, note, G, F, P, O }), true) || {}, beat = typeof act === "function" ? act : act.beat;
    return { id, out, beat, see: act.see, every, hums, stop(t) { for (const n of made) try { n.stop(t); } catch {} } };
  }

  let here = null, want = "", loud = 0;
  return {
    master,
    /* move to another place. The old sound leaves with the picture, within a second, or at once after a pause; the new one comes up right behind it */
    scene(id, cut = false) {
      if (id === want) return; want = id; const t = ctx.currentTime, tail = cut ? .02 : .18;
      if (here) { const h = here, g = h.out.gain, v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); g.setTargetAtTime(0, t, tail); h.stop(t + tail * 8); if (ctx.startRendering === undefined) setTimeout(() => h.out.disconnect(), tail * 8000 + 200); }
      here = PLACES[id] ? place(id) : null;
      if (here) { here.out.gain.setValueAtTime(0, t); here.out.gain.linearRampToValueAtTime(TRIM[id] || 1, t + (cut ? .4 : 1.2)); }
    },
    tune(k) { if (k === key) return; key = k; if (here) for (const [n, s, o] of here.hums) n.frequency.setTargetAtTime(note(s, o), ctx.currentTime, .4); }, /* the key of the music */
    see(pass) { if (here && here.see) sound(() => here.see(pass)); }, /* what crosses the picture, see PLACES */
    level(x) { loud = x; master.gain.setTargetAtTime(1.5 * x, ctx.currentTime, .08); },
    /* single sounds up to this moment; at zero nothing is made */
    schedule(until) { if (here) for (const e of here.every) { if (e.t < ctx.currentTime) e.t = ctx.currentTime + R() * .05; while (e.t < until) { if (loud) sound(() => e.f(e.t)); e.t += e.gap(); } } },
    beat(t, n, d) { if (here && here.beat && loud) sound(() => here.beat(t, n, d)); }, /* d: seconds per beat */
  };
}
