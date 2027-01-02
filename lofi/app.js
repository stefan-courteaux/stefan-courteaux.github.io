/* Copyright 2026-2027 Koromaru BV. All rights reserved. Terms of use: LICENSE.txt */
"use strict";
{
  /* The heart's menu. TIP_URL: your Stripe Payment Link. ANDROID_URL: the app's page on Google Play. While empty (""), Tip says "Coming soon" and the Android button is hidden.
     PAGE_URL: the address that Share passes on while the app runs inside Claude or on this computer; on a site of its own it shares that site's address. */
  const TIP_URL = "https://buy.stripe.com/bJeeV652C1zw84r9wG9fW00", ANDROID_URL = "", PAGE_URL = "https://claude.ai/artifact/57vTiT4U4c99PP4rBEmGDW";

  const $ = id => document.getElementById(id), KEY = "lofi-drift-1";
  const S = { on: ["asian"], bpm: 60, warmth: 55, vinyl: 35, energy: 50, space: 50, volume: 75, ambience: 40, mix: "both", scene: "journey", scenes: [], auto: false, drift: false, slow: true, melody: "00000000", color: "auto", pin: "", back: null, tab: "inf-pick", seen: false, toured: false, shown: [], heard: [], keys: true }; /* keys: listen to media keys, headphones and the lock screen */ /* shown: scenes in the order they were last on screen, most recent last; heard: the same for influences that played; both kept between visits */ /* color: a PALS id, or auto to follow the leading influence; pin: the colours showing when everything was pinned, or ""; back: what was chosen before Drift, to return to; tab: the panel last opened; seen: a panel has been opened, so the settings button need not beckon */ /* scenes: the chosen ones; scene: the one showing; auto: scenes are chosen to suit the influences; drift: influences come and go by themselves, two at a time; slow: the pace of Drift, one wave on its button or two; melody: the pads that are on, none = Auto; mix: what is heard, both, music or ambience */
  try { const o = JSON.parse(localStorage.getItem(KEY)) || {}; for (const k in S) if (typeof o[k] === typeof S[k]) S[k] = o[k]; } catch {}
  S.on = [...new Set((Array.isArray(S.on) ? S.on : []).map(id => ({ renaissance: "classical", bossa: "cuban" })[id] || id))].filter(id => INFLUENCES.some(i => i.id === id));
  if (!PALS[S.pin]) S.pin = "";
  if (!PALS[S.color]) S.color = "auto";
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

  const vis = createVisuals($("view")), V = vis.V;
  const moved = id => ({ space: "adventure", kaleido: "drive", planets: "study" })[id] || id; /* scenes that were replaced */
  S.shown = Array.isArray(S.shown) ? S.shown.filter((id, i, a) => vis.SCENES[id] && a.indexOf(id) === i) : [];
  S.heard = hear(Array.isArray(S.heard) ? S.heard.filter(id => INFLUENCES.some(i => i.id === id)) : []);
  S.scene = moved(S.scene); if (Array.isArray(S.scenes)) S.scenes = S.scenes.map(moved);
  if (!vis.SCENES[S.scene]) S.scene = "journey";
  S.scenes = (Array.isArray(S.scenes) ? S.scenes : []).filter(id => vis.SCENES[id]);
  if (!S.scenes.includes(S.scene)) S.scenes.push(S.scene);
  let ctx = null, eng = null, amb = null, spec = null, playing = false, timer = 0, off = 0;

  /* ---------- controls ---------- */
  const svg = id => { const i = vis.ICONS[id], col = { a: i[0], l: i[1], m: i[2], d: i[3], D: i[3] }; let r = ""; i[4].split("|").forEach((row, y) => [...row].forEach((c, x) => { if (c !== ".") r += `<rect x="${x}" y="${y}" width="1.03" height="1.03" fill="${col[c]}"/>`; })); return `<svg viewBox="0 0 10 10" aria-hidden="true" shape-rendering="crispEdges">${r}</svg>`; };
  const byName = (a, b) => a.name.localeCompare(b.name);
  const sceneList = Object.entries(vis.SCENES).map(([id, s]) => ({ id, name: s.name })).sort(byName);
  $("infs").innerHTML = [...INFLUENCES].sort(byName).map(i => `<button type="button" id="inf-${i.id}" data-id="${i.id}" title="${i.detail}">${svg(i.id)}<span><b>${i.name}</b><small>${i.detail}</small></span></button>`).join("");
  $("scenes").innerHTML = sceneList.map(({ id, name }) => `<button type="button" id="scene-${id}" data-id="${id}">${name}</button>`).join("");

  const COLORS = [["african", "Savanna"], ["anime", "Bubblegum"], ["asian", "Blossom"], ["balkan", "Folklore"], ["base", "Twilight"], ["blues", "Midnight"], ["bossa", "Lagoon"], ["celtic", "Meadow"], ["chip", "Neon"], ["classical", "Candle"], ["cuban", "Havana"], ["indian", "Marigold"], ["jazz", "Nightclub"], ["mideast", "Bazaar"], ["native", "Canyon"], ["reggae", "Sunsplash"], ["renaissance", "Fresco"], ["synthwave", "Laser"]].map(([id, name]) => ({ id, name })).sort(byName);
  const strip = cs => `<i style="background:linear-gradient(90deg,${cs.map((c, i) => `${c} ${i / cs.length * 100}% ${(i + 1) / cs.length * 100}%`).join()})"></i>`;
  $("colors").innerHTML = COLORS.map(({ id, name }) => `<button type="button" id="color-${id}" data-id="${id}">${strip([0, 3, 2, 1, 5, 6].map(k => PALS[id][k]))}${name}</button>`).join("");

  /* scenes that suit each influence, best first; Auto picks from these */
  const FITS = {
    base: ["journey", "window", "bars"], african: ["jungle", "journey", "desert", "beach"], anime: ["clouds", "study", "lanterns", "snow"], asian: ["lanterns", "pond", "journey", "window"],
    balkan: ["train", "snow", "fire", "journey"], blues: ["fire", "window", "train", "drive"], celtic: ["adventure", "pond", "fire", "clouds"], chip: ["arcade", "city", "cyber", "study"],
    classical: ["snow", "train", "window", "sea", "cataclysm"], cuban: ["beach", "city", "bars"], indian: ["lanterns", "jungle", "pond", "journey"], jazz: ["city", "bars", "window", "train"],
    mideast: ["desert", "journey", "cataclysm"], native: ["fire", "adventure", "pond", "clouds"], reggae: ["beach", "sea", "bars", "jungle"], synthwave: ["drive", "cyber", "city", "arcade"],
  };
  const fits = id => FITS[id] || FITS.base;
  const suit = () => { if (S.auto) S.scenes = [...new Set((S.on.length ? S.on : ["base"]).flatMap(fits))]; };
  suit();

  const shown = id => { S.shown = [...S.shown.filter(x => x !== id), id]; };
  const drifting = () => S.drift && S.auto && S.color === "auto" && !S.pin;
  const slowly = () => drifting() && S.slow; /* only the whole of Drift has a slow pace */
  const snap = () => { const { on, drift, scenes, scene, auto, color } = S; return { on: [...on], drift, scenes: [...scenes], scene, auto, color }; };
  const keep = () => { if (!S.pin && !drifting()) S.back = snap(); }; /* call before Drift or Pin takes over */
  const mark = (...keys) => { if (S.pin && S.back) { const m = snap(); for (const k of keys) S.back[k] = m[k]; save(); } }; /* a choice made while pinned is the listener's own too */
  /* a scene for this influence that was not among the last five: one that suits everything playing if possible, else the one unseen for longest */
  const sceneFor = id => {
    const other = fits(id).filter(x => x !== S.scene), sounds = S.mix === "ambience" ? other.filter(x => PLACES[x]) : other, any = Object.keys(PLACES).filter(x => x !== S.scene); /* with the music off, a scene that has a sound */
    const all = sounds.length ? sounds : any, unseen = all.filter(x => !S.shown.slice(-5).includes(x)), both = unseen.filter(x => S.on.every(i => fits(i).includes(x)));
    return (both.length ? both : unseen.length ? unseen : all).sort((a, b) => S.shown.indexOf(a) - S.shown.indexOf(b))[0];
  };
  /* every visit opens in Drift: from Asian and Journey until something has been heard, after that from an influence not heard lately and a scene to suit it. A pinned mix stays pinned. The listener's own settings wait in S.back */
  let opening = !S.pin; /* the opening scene stays for the whole first section */
  if (opening) { if (!drifting() || !S.back) S.back = drifting() ? { on: ["asian"], drift: false, scenes: ["journey"], scene: "journey", auto: false, color: "auto" } : snap(); const first = !S.heard.length; S.on = [first ? "asian" : newFirst()]; S.drift = S.auto = true; S.color = "auto"; S.scene = first ? "journey" : sceneFor(S.on[0]); suit(); if (!S.scenes.includes(S.scene)) S.scenes.push(S.scene); shown(S.scene); save(); }
  let tell = () => {}; /* keeps what the system shows up to date, see the media controls */
  const paint = () => {
    tell();
    for (const b of $("infs").children) b.setAttribute("aria-pressed", S.on.includes(b.dataset.id));
    for (const b of $("scenes").children) { b.setAttribute("aria-pressed", S.scenes.includes(b.dataset.id)); b.classList.toggle("live", S.scenes.length > 1 && S.scene === b.dataset.id); }
    const n = S.scenes.length; 
    for (const b of $("colors").children) b.setAttribute("aria-pressed", S.color === b.dataset.id);
    $("color-auto").setAttribute("aria-pressed", S.color === "auto");
    $("color-hint").textContent = S.color !== "auto" ? "Pick Auto to follow the music" : S.pin ? "Pinned: won't follow the music" : "Auto follows the leading influence";
    for (const [k, on] of [["inf-pick", S.drift], ["scene-pick", S.auto], ["color-pick", S.color === "auto"], ["settings", drifting()]]) $(k).classList.toggle("auto", on && !S.pin);
    $("pin").setAttribute("aria-pressed", !!S.pin); $("pin").title = S.pin ? "Pinned to this mix. Tap to go back to your own settings" : "Pin: stay with this mix";
    $("drift").setAttribute("aria-pressed", drifting()); $("drift").dataset.fast = drifting() && !S.slow; $("drift").title = !drifting() ? "Drift: put everything on Auto, slowly" : S.slow ? "Drifting slowly. Tap to drift faster" : "Drifting fast. Tap to go back to your own settings"; $("drift").setAttribute("aria-label", !drifting() ? "Drift" : S.slow ? "Drift, slow" : "Drift, fast");
    eng?.setPace(slowly());
    $("scene-auto").setAttribute("aria-pressed", S.auto);
    $("scene-hint").textContent = S.auto ? S.pin ? "Pinned: won't follow the music" : "Auto picks scenes to suit the music" : S.pin && n > 1 ? "Pinned: won't change by itself" : n > 1 ? "Changes every 8 bars. Hold to solo" : "Pick more than one to cycle through them";
    $("inf-auto").setAttribute("aria-pressed", S.drift);
    $("none").textContent = S.drift ? S.pin ? "Pinned: won't swap influences" : `Auto swaps one about every ${slowly() ? 4 : 2} minutes` : S.on.length > 1 ? "Hold one to keep only that" : S.on.length ? "Pick more than one to blend them" : "None picked: plain lo-fi with electric piano";
    V.infs = S.on; V.bpm = S.bpm; V.warmth = S.warmth / 100; V.vinyl = S.vinyl / 100;
  };
  const theme = id => { V.leader = id; V.scheme = S.color !== "auto" ? S.color : S.pin || id; const p = PALS[V.scheme], r = document.documentElement.style; r.setProperty("--ground", p[4]); r.setProperty("--soft", p[3]); r.setProperty("--accent", p[5]); r.setProperty("--ink", p[6]); };

  /* one tap toggles a choice; holding it or double-clicking keeps only that one */
  const choices = (el, toggle, only) => {
    let timer = 0, held = false, last = "", at = 0;
    const idOf = e => e.target.closest("button")?.dataset.id;
    el.onpointerdown = e => { clearTimeout(timer); held = false; const id = idOf(e); if (id && e.button === 0) timer = setTimeout(() => { held = true; last = ""; only(id); }, 500); };
    for (const n of ["pointerup", "pointercancel", "pointerleave"]) el.addEventListener(n, () => clearTimeout(timer));
    el.oncontextmenu = e => e.preventDefault(); /* touch screens open a menu on hold */
    el.onclick = e => {
      const id = idOf(e); if (held && e.detail) { held = false; return; } /* the click that ends a hold */
      if (!id) return; const twice = e.detail && last === id && e.timeStamp - at < 400;
      last = twice ? "" : id; at = e.timeStamp; (twice ? only : toggle)(id);
    };
  };

  const setInfs = (on, lead, drift = false) => { S.on = on; S.drift = drift; suit(); if (eng) { eng.setInfluences(on, lead); eng.setDrift(drift && !S.pin); } if (!playing) { theme(lead || on[0] || "base"); if (S.auto && !S.pin && !fits(V.leader).includes(S.scene)) autoScene(V.leader); } paint(); save(); };
  const myInfs = (on, lead) => { setInfs(on, lead); mark("on", "drift"); };
  choices($("infs"), id => S.on.includes(id) ? myInfs(S.on.filter(x => x !== id), "") : myInfs([...S.on, id], id),
    id => { if (S.on.length !== 1 || S.on[0] !== id) myInfs([id], id); });

  const driftInfs = () => { const on = S.on.length > 1 ? S.on.slice(-2) : S.on.length ? [S.on[0], partner(S.on[0])] : newPair(); setInfs(on, on.includes(V.leader) ? V.leader : on[0], true); };
  $("inf-auto").onclick = () => { if (S.drift) return; keep(); driftInfs(); mark("on", "drift"); };

  const suits = (...ids) => S.mix === "ambience" ? !!PLACES[S.scene] : ids.some(i => fits(i).includes(S.scene)); /* may the scene stay? */
  let held = 0; /* sections this scene has stayed */
  const setScene = id => { held = 0; shown(id); S.scene = vis.scene = id; paint(); save(); };
  const nextScene = () => { const all = sceneList.map(s => s.id), i = all.indexOf(S.scene); for (let k = 1; k <= all.length; k++) { const id = all[(i + k) % all.length]; if (S.scenes.includes(id)) return setScene(id); } };
  const autoScene = id => setScene(sceneFor(id));
  const driftScenes = () => { S.auto = true; suit(); if (fits(V.leader).includes(S.scene)) { paint(); save(); } else autoScene(V.leader); };
  $("scene-auto").onclick = () => { if (S.auto) return; keep(); driftScenes(); mark("scenes", "scene", "auto"); };
  const myScene = id => { setScene(id); mark("scenes", "scene", "auto"); };
  choices($("scenes"), id => {
    S.auto = false; /* picking by hand carries on from what Auto had chosen */
    if (!S.scenes.includes(id)) { S.scenes.push(id); return myScene(id); } /* a newly picked scene shows at once */
    if (S.scenes.length > 1) { S.scenes = S.scenes.filter(x => x !== id); if (S.scene === id) nextScene(); } /* always keep one */
    myScene(S.scene);
  }, id => { S.auto = false; S.scenes = [id]; myScene(id); });
  const setPin = p => { S.pin = p; eng?.setDrift(S.drift && !p); theme(V.leader); paint(); save(); }; /* the influences stay too */
  /* switching Drift or Pin off always goes back to the listener's own settings (S.back), never to the other one */
  const release = () => {
    const b = S.back || snap(), known = (a, ok) => (Array.isArray(a) ? a : []).filter(ok); S.back = null; S.pin = ""; reel.freeze(false);
    const on = known(b.on, id => INFLUENCES.some(i => i.id === id)), scenes = known(b.scenes, id => vis.SCENES[id]);
    S.color = PALS[b.color] ? b.color : "auto"; S.auto = false; S.scenes = scenes.length ? scenes : [S.scene]; const scene = S.scenes.includes(b.scene) ? b.scene : S.scenes[0]; S.auto = !!b.auto;
    const drift = !!b.drift && on.length > 0 && !(S.auto && S.color === "auto"); /* all three on Auto would be Drift again */
    if (S.scene !== scene) setScene(scene);
    if (on.join() !== S.on.join()) setInfs(on, on.includes(V.leader) ? V.leader : on[0], drift); else { S.drift = drift; eng?.setDrift(drift); }
    theme(V.leader); paint(); save();
  };
  $("pin").onclick = () => { if (S.pin) return release(); keep(); setPin(V.scheme); reel.freeze(true); };
  /* Drift is Pin's opposite: all three on Auto, nothing held */
  $("drift").onclick = () => {
    if (slowly()) { S.slow = false; paint(); save(); return; }
    if (!(S.pin && S.drift && S.auto && S.color === "auto")) S.slow = true; /* a pinned Drift goes on at the pace it had */
    if (drifting()) return release(); /* off, slow, fast, off; the next visit opens at the pace Drift was left at, or slow */
    keep(); S.color = "auto"; setPin(""); if (!S.drift) driftInfs(); if (!S.auto) driftScenes(); reel.nod(["inf", "scene", "color"], true);
  };
  const setColor = id => {
    S.color = id; if (S.pin) S.pin = id === "auto" ? V.leader : id; /* a new pick while pinned becomes the pinned one */
    theme(V.leader); paint(); mark("color"); save();
  };
  $("colors").onclick = e => { const id = e.target.closest("button")?.dataset.id; if (id) setColor(id); };
  $("color-auto").onclick = () => { if (S.color !== "auto") keep(); setColor("auto"); };

  /* panels: one open at a time; a click elsewhere or Escape closes it */
  const picks = [...document.querySelectorAll("#look [aria-controls]")];
  const small = () => getComputedStyle($("settings")).display !== "none"; /* small screens: one button opens the panels, with the choosers as tabs */
  /* small screens: the gear sits in a reel. It beckons: the four tab icons roll past in time with the beat, at most three times, until a panel has been opened.
     It also flips to an icon when Auto has changed that thing. Wide screens show every button, so there the icons themselves hop */
  const reel = (() => {
    const ALL = ["inf", "scene", "color", "sound"], icon = k => $(k + "-pick").querySelector("svg"), gear = $("settings").querySelector(".gear"), box = document.createElement("span"), strip = document.createElement("span");
    gear.classList.remove("open"); box.className = "reel open"; gear.replaceWith(box); box.append(strip);
    const cell = (svg, wide) => { const i = document.createElement("i"); i.append(svg); if (wide) svg.classList.add("wide"); return i; }, first = cell(gear);
    let at = 0, end = 0, next = 0, rolls = 0, last = 0, angle = 0, timer = 0; /* timer: a flip is under way */
    const load = keys => { const copy = gear.cloneNode(true); copy.style.transform = ""; strip.replaceChildren(first, ...keys.map(k => cell(icon(k).cloneNode(true), k === "scene")), cell(copy)); end = keys.length + 1; };
    const put = (n, move) => { at = n; box.classList.toggle("roll", move); strip.style.setProperty("--at", n); if (move) strip.getBoundingClientRect(); };
    const rest = () => { clearTimeout(timer); timer = 0; put(0, false); $("settings").classList.remove("hop"); };
    const flip = hold => { put(at + 1, true); timer = setTimeout(() => at === end ? rest() : flip(hold), at === end ? 300 : hold); };
    load(ALL);
    for (const k of ALL) icon(k).addEventListener("animationend", e => e.currentTarget.classList.remove("nod", "freeze"));
    gear.addEventListener("animationend", () => gear.classList.remove("freeze"));
    return {
      rest, wait() { next ||= performance.now() + 8000; }, /* let the music settle first */
      beat() {
        const t = performance.now(); if (timer || t - last < 150) return; last = t;
        if (at && at === end) rest();
        if (!at) { if (S.seen || V.calm || rolls > 2 || !next || t < next || !small()) return; load(ALL); strip.getBoundingClientRect(); }
        put(at + 1, true); if (at === end) { rolls++; next = t + 60000; $("settings").classList.add("hop"); }
      },
      turn() { if (S.seen && !S.pin && !V.calm && !timer) { angle += 90; gear.style.transform = `rotate(${angle}deg)`; } }, /* a quarter turn as each section starts */
      freeze(on) {
        const all = ["color", "scene", "inf"].map(icon); for (const v of [gear, ...all]) v.classList.remove("freeze", "nod"); if (!on || V.calm) return;
        rest(); (small() && !$("player").classList.contains("menu") ? [gear] : all).forEach((v, i) => { v.getBoundingClientRect(); v.style.animationDelay = i * .1 + .1 + "s"; v.classList.add("freeze"); });
      },
      /* keys: what changed, biggest first; all: show every one, as when Drift takes over */
      nod(keys, all) {
        if (V.calm || !keys.length) return;
        if (small() && !$("player").classList.contains("menu")) { if (at && !timer && !all) return; rest(); load(all ? keys : keys.slice(0, 1)); strip.getBoundingClientRect(); flip(all ? 210 : 1000); }
        else keys.forEach((k, i) => { const v = icon(k); v.classList.remove("nod"); v.getBoundingClientRect(); v.style.animationDelay = (all ? keys.length - 1 - i : i) * .12 + "s"; v.classList.add("nod"); });
      },
    };
  })();
  /* the heart's menu: tip, share, bookmark, Android app */
  const say = (id, t) => { $(id).querySelector("small").textContent = t; }, touch = matchMedia("(pointer: coarse)").matches;
  const heart = open => { $("support").setAttribute("aria-expanded", open); $("support-panel").hidden = !open; if (open) { say("share", touch ? "Send it to a friend" : "Copy the link"); say("bookmark", "Keep it within reach"); } };
  for (const [id, url, text] of [["tip", TIP_URL, "Leave a small thank you"], ["android", ANDROID_URL, "Get it on Google Play"]]) { say(id, url ? text : "Coming soon"); if (url) $(id).href = url; else { $(id).setAttribute("role", "link"); $(id).setAttribute("aria-disabled", "true"); } }
  $("android").hidden = !ANDROID_URL;
  $("support").onclick = () => { const open = $("support-panel").hidden; show(null); heart(open); };
  $("share").onclick = async () => {
    const own = window.top === window && /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname), url = own ? location.origin + location.pathname : PAGE_URL;
    if (touch && navigator.share) try { await navigator.share({ title: "Lo-fi Drift", url }); return; } catch (e) { if (e.name === "AbortError") return; } /* Claude's frame refuses the share sheet: copy instead */
    let ok = false; try { await navigator.clipboard.writeText(url); ok = true; } catch { const t = document.createElement("textarea"); t.value = url; t.style.cssText = "position:fixed;opacity:0"; $("player").append(t); t.select(); try { ok = document.execCommand("copy"); } catch {} t.remove(); $("share").focus(); }
    say("share", ok ? "Link copied" : url); $("share").classList.toggle("url", !ok);
  };
  /* no browser lets a page add its own bookmark, so say how */
  $("bookmark").onclick = () => say("bookmark", touch ? "Open your browser's menu, then choose Bookmark or Add to Home Screen" : `Press ${/Mac/.test(navigator.platform) ? "\u2318" : "Ctrl+"}D in your browser`);
  const show = pick => { heart(false); reel.rest(); if (pick && !S.seen) { S.seen = true; save(); } $("player").classList.toggle("menu", !!pick); $("settings").setAttribute("aria-expanded", !!pick); $("settings").setAttribute("aria-label", pick ? "Close settings" : "Settings"); $("settings").title = pick ? "Close" : "Influences, scenes, colours and sound"; if (pick && S.tab !== pick.id) { S.tab = pick.id; save(); } for (const p of picks) { p.setAttribute("aria-expanded", p === pick); $(p.getAttribute("aria-controls")).hidden = p !== pick; } };
  for (const p of picks) p.onclick = () => show(p.getAttribute("aria-expanded") === "true" && !small() ? null : p);
  $("settings").onclick = () => show($("settings").getAttribute("aria-expanded") === "true" ? null : picks.find(p => p.id === S.tab) || picks[0]);
  document.addEventListener("pointerdown", e => { if (!e.target.closest(".panel,.ctl")) show(null); else if (!e.target.closest("#support-panel,#support")) heart(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("support-panel").hidden) { heart(false); $("support").focus(); return; } const p = e.key === "Escape" && picks.find(q => q.getAttribute("aria-expanded") === "true"); if (p) { show(null); (small() ? $("settings") : p).focus(); } });

  /* the tour: lights up the real buttons one by one. It never presses anything itself; the lit button works, a tap elsewhere goes on */
  const tour = (() => {
    const STEPS = [ /* what to light up, the pixel edge it has left and right, title, text */
      [() => ["play", "reroll"], 0, 4, "Play and new tune", "The music is made up while you listen. The arrow writes a new tune."],
      [() => ["mix"], 4, 0, "What you hear", "The music, the sound of the scene, or both."],
      [() => ["drift"], 0, 0, "Drift", "Sit back: music, scenes and colours change by themselves. Two waves is faster."],
      [() => ["pin"], 0, 4, "Pin", "Like what you see and hear? Pin holds on to it."],
      [() => [small() ? "settings" : "look"], 4, 0, "Make it yours", `${$("infs").children.length} musical influences, ${$("scenes").children.length} scenes, colours and sound: mix them any way you like.`]];
    const dim = $("dim"), card = $("card"), dots = card.querySelector("div"), next = $("tour-next"); let at = -1;
    dots.prepend(...STEPS.map(() => document.createElement("i")));
    const lit = () => STEPS[at][0]().map($);
    const place = () => { if (at < 0) return; const box = $("player").getBoundingClientRect(), r = lit().map(e => e.getBoundingClientRect()), [, a, b] = STEPS[at];
      const l = Math.min(...r.map(q => q.left)) - box.left - a, t = Math.min(...r.map(q => q.top)) - box.top - 4, x = Math.max(...r.map(q => q.right)) - box.left + b, y = Math.max(...r.map(q => q.bottom)) - box.top + 4;
      dim.style.clipPath = `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${l}px ${t}px,${x}px ${t}px,${x}px ${y}px,${l}px ${y}px,${l}px ${t}px)`;
      const gut = $("transport").offsetParent.clientWidth - $("transport").offsetLeft - $("transport").offsetWidth - 4, mid = (l + x) / 2, left = Math.max(gut, Math.min(box.width - gut - card.offsetWidth, mid - card.offsetWidth / 2)); card.style.left = left + "px"; card.style.bottom = box.height - t + 20 + "px"; card.style.setProperty("--at", mid - left - 4 + "px"); };
    const go = n => { at = n; const on = at >= 0 && at < STEPS.length; if (!on) at = -1; dim.hidden = card.hidden = !on; $("info").setAttribute("aria-expanded", on); if (!on) return;
      const p = card.querySelector("p"), b = document.createElement("b"); b.textContent = STEPS[at][3]; p.replaceChildren(b, STEPS[at][4]); [...dots.querySelectorAll("i")].forEach((d, i) => d.classList.toggle("on", i === at)); next.textContent = at === STEPS.length - 1 ? "Done" : "Next"; $("tour-end").hidden = at === STEPS.length - 1; place(); next.focus({ focusVisible: false }); };
    const end = () => { if (at < 0) return; go(-1); $("info").focus({ focusVisible: false }); };
    next.onclick = dim.onclick = () => at === STEPS.length - 1 ? end() : go(at + 1); $("tour-end").onclick = end;
    $("info").onclick = () => { if (at >= 0) return end(); show(null); S.toured = true; save(); go(0); };
    addEventListener("resize", place);
    document.addEventListener("keydown", e => { if (at < 0) return; if (e.key === "Escape") { e.stopImmediatePropagation(); end(); } else if (e.key === "ArrowRight") next.click(); else if (e.key === "ArrowLeft" && at) go(at - 1); }, true);
    document.addEventListener("focusin", e => { if (at >= 0 && !card.contains(e.target) && !lit().some(b => b.contains(e.target)) && e.target.id !== "info") go(-1); }); /* tabbed away */
    for (const id of ["settings", "sound-pick", "inf-pick", "scene-pick", "color-pick"]) $(id).addEventListener("click", () => go(-1)); /* off exploring */
    /* a new listener sees the button hop a few times */
    let hops = 0; const hint = setInterval(() => { if (S.toured || hops++ > 3) return clearInterval(hint); if (!V.calm && !document.hidden) { $("info").classList.remove("hop"); $("info").getBoundingClientRect(); $("info").classList.add("hop"); } }, 9000);
    return { stop: () => go(-1) };
  })();

  /* presentation: U leaves only the picture and the name; U again or any other key brings the buttons back and does nothing else.
     Space still plays and pauses. Modifiers, shortcuts and volume keys don't count, so that a screenshot can be taken */
  let focused = null;
  addEventListener("keydown", e => {
    const bare = $("player").classList.contains("bare"), u = e.key.toLowerCase() === "u";
    if (e.metaKey || e.ctrlKey || e.altKey || /^(Shift|Control|Alt|AltGraph|Meta|Fn|CapsLock|Dead|Unidentified|PrintScreen|Audio.*|Media.*|Brightness.*)$/.test(e.key) || (bare ? e.code === "Space" : !u)) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; /* a key held down switches once */
    if (!bare) { tour.stop(); show(null); focused = document.activeElement; focused?.blur(); }
    $("player").classList.toggle("bare", !bare);
    if (bare) focused?.focus({ focusVisible: false });
  }, true);

  const levels = () => { if (!eng) return; eng.setVolume(playing && S.mix !== "ambience" ? S.volume / 100 : 0); amb.level(playing && S.mix !== "music" ? S.ambience / 100 : 0); };
  const SL = {
    bpm: v => { $("bpm-v").textContent = v; eng?.setBpm(v); },
    warmth: v => { $("warmth-v").textContent = v + "%"; eng?.setWarmth(v / 100); },
    energy: v => { $("energy-v").textContent = v + "%"; eng?.setEnergy(v / 100); },
    space: v => { $("space-v").textContent = v + "%"; eng?.setSpace(v / 100); },
    vinyl: v => { $("vinyl-v").textContent = v + "%"; eng?.setVinyl(v / 100); },
    volume: v => { $("volume-v").textContent = v + "%"; levels(); },
    ambience: v => { $("ambience-v").textContent = v + "%"; levels(); }, /* the sound of the scene, silent while paused */
  };
  for (const k in SL) {
    const el = $(k); el.value = S[k]; S[k] = +el.value;
    const run = () => { S[k] = +el.value; el.style.setProperty("--p", (el.value - el.min) / (el.max - el.min) * 100 + "%"); SL[k](S[k]); paint(); };
    el.oninput = () => { run(); if (S.mix === { volume: "ambience", ambience: "music" }[k]) setMix("both"); save(); }; /* moving the slider of what is muted brings it back */ run();
  }
  /* the pads: when the leading instrument plays, in half-beats of one bar. With none on, the app writes the melody */
  if (!/^[01]{8}$/.test(S.melody)) S.melody = "00000000";
  $("pads").innerHTML = [1, 2, 3, 4].flatMap(n => [`Beat ${n}`, `After beat ${n}`]).map(l => `<button type="button" aria-label="${l}" title="${l}"></button>`).join("");
  const pads = [...$("pads").children], setMelody = (m, tapped) => {
    S.melody = m; pads.forEach((b, i) => b.setAttribute("aria-pressed", m[i] === "1")); $("melody-auto").hidden = !+m; $("melody-v").hidden = !!+m; /* the button is there only when there is something to clear */
    eng?.setMelody([...m].map(c => c === "1"), tapped); if (tapped) save();
  };
  let padLit = -1; const lightPad = i => { if (i === padLit) return; pads[padLit]?.classList.remove("now"); pads[padLit = i]?.classList.add("now"); };
  $("pads").onclick = e => { const i = pads.indexOf(e.target); if (i >= 0) setMelody([...S.melody].map((c, k) => k === i ? 1 - c : c).join(""), true); };
  $("melody-auto").onclick = () => { setMelody("00000000", true); pads[0].focus({ focusVisible: false }); };
  setMelody(S.melody);
  const RESET = { bpm: 60, warmth: 75, volume: 80, energy: 50, space: 50, vinyl: 50, ambience: 40 }; /* slow and warm */
  $("reset").onclick = () => { for (const k in RESET) { $(k).value = RESET[k]; $(k).oninput(); } setMelody("00000000", true); };

  /* ---------- transport ---------- */
  const pump = () => { if (!eng || !playing) return; if (document.hidden) follow(heard()); const until = ctx.currentTime + (document.hidden ? 2.4 : .18); amb.tune(eng.state.tonic); amb.scene(S.scene); amb.see(document.hidden ? null : V.pass); eng.schedule(until); amb.schedule(until); };
  /* Phones interrupt the sound (a lock, a call, another app) and do not always give it back. The sound clock tells: when it stands still while we play, ask for the sound again, then show Play; the next tap builds the sound anew */
  let clock = 0, ticked = 0, asked = 0, broken = false;
  const fresh = () => { clock = ctx ? ctx.currentTime : 0; ticked = performance.now(); asked = 0; };
  const stuck = () => performance.now() - ticked;
  const wake = () => { try { ctx.resume().catch(() => {}); } catch {} };
  const watch = () => {
    if (!playing || document.hidden) return ticked = performance.now();
    if (ctx.currentTime !== clock) return fresh();
    if (stuck() < 1200) return; if (!asked) { asked = 1; ticked = performance.now(); return wake(); }
    broken = true; toggle();
  };
  function build() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    if (ctx) { ctx.onstatechange = null; ctx.close().catch(() => {}); turnFrom = bar = null; if (filled) $("reroll").style.setProperty("--fill", (filled = 0) + "px"); for (const b of $("infs").children) b.classList.remove("wait"); waits.clear(); sounding = S.on; broken = false; }
    ctx = new AC({ latencyHint: "playback" }); eng = createEngine(ctx, ctx.destination); amb = createAmbience(ctx, ctx.destination); eng.state.onBeat = amb.beat; spec = new Uint8Array(eng.analyser.frequencyBinCount);
    eng.setInfluences(S.on, V.leader === "base" ? "" : V.leader); for (const k in SL) SL[k](S[k]); eng.setDrift(S.drift && !S.pin); eng.setPace(slowly()); setMelody(S.melody); eng.begin(); window.lofi = { eng, amb, ctx, vis, loop };
    ctx.onstatechange = () => { if (playing && ctx.state !== "running" && !document.hidden) wake(); }; return true;
  }
  function toggle() {
    if (playing && !broken && !document.hidden && stuck() > 400 && ctx.currentTime === clock) { build(); wake(); levels(); fresh(); return pump(); } /* a tap while it hangs asks for sound, not for a pause */
    /* a music player to the phone: heard with the silent switch on, and with the volume keys of music (Safari 16.4 and up). With Media keys off it mixes with other players instead */
    if (!playing) try { if (navigator.audioSession) navigator.audioSession.type = S.keys ? "playback" : "ambient"; } catch {}
    if (!playing && (!ctx || broken || !["running", "suspended"].includes(ctx.state)) && !build()) { $("oops").hidden = false; return; }
    $("oops").hidden = true;
    clearTimeout(off); playing = !playing; V.playing = playing;
    $("play").dataset.on = playing; $("play").title = playing ? "Pause" : "Play"; $("play").setAttribute("aria-label", $("play").title);
    if (playing) {
      wake(); fresh();
      reel.wait(); amb.scene(S.scene, true); /* the scene may have changed during the pause */ levels(); pump(); clearInterval(timer); timer = setInterval(() => { watch(); pump(); progress(); }, 40);
    } else { reel.rest(); clearInterval(timer); levels(); off = setTimeout(() => ctx.suspend().catch(() => {}), 350); }
    control();
  }
  $("play").onclick = toggle;

  /* ---------- media keys, headphones, lock screen ---------- */
  /* The system's play, pause and next do what the buttons do, whatever Mix says, from the first Play on, unless Media keys in the Sound panel is off. The silent loop is there because several browsers pass the controls only to pages with a media element, of at least 5 seconds */
  const session = navigator.mediaSession, loop = new Audio(); let told = "", telling = 0, silence = "";
  loop.loop = true;
  const quiet = () => { /* ten seconds of nothing, as a WAV file */
    const n = 160000, v = new DataView(new ArrayBuffer(44 + n)), text = (at, t) => [...t].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
    text(0, "RIFF"); v.setUint32(4, 36 + n, true); text(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); text(36, "data"); v.setUint32(40, n, true);
    return URL.createObjectURL(new Blob([v], { type: "audio/wav" }));
  };
  const ACTIONS = { play: () => { if (!playing) toggle(); }, pause: () => { if (playing) toggle(); }, stop: () => { if (playing) toggle(); }, nexttrack: () => $("reroll").click() };
  /* the system stopped or restarted the loop itself: a call, another player, headphones pulled out. Our own changes find playing already right */
  loop.onpause = () => { if (S.keys && playing && loop.paused) toggle(); };
  loop.onplay = () => { if (S.keys && !playing && !loop.paused) toggle(); };
  const present = () => {
    const key = S.on.join() + S.scene; if (!S.keys || key === told) return; told = key;
    const c = document.createElement("canvas"), g = c.getContext("2d"), v = $("view"), n = Math.min(v.width, v.height); c.width = c.height = 512; g.imageSmoothingEnabled = false; g.drawImage(v, (v.width - n) / 2, (v.height - n) / 2, n, n, 0, 0, 512, 512);
    try { session.metadata = new MediaMetadata({ title: S.on.map(id => INFLUENCES.find(i => i.id === id).name).join(" + ") || vis.SCENES[S.scene].name, artist: "Lo-fi Drift", album: vis.SCENES[S.scene].name, artwork: [{ src: c.toDataURL(), sizes: "512x512", type: "image/png" }] }); } catch {}
  };
  tell = () => { if (!S.keys || !loop.src) return; clearTimeout(telling); telling = setTimeout(present, 1000); }; /* by then the new scene is on screen */
  /* the system's progress bar runs until Drift changes the influences, or without Drift until the next tune: Safari and Firefox refuse a bar without an end. Set again only when that moment shifts, as the system counts on by itself */
  let bar = null;
  const progress = anew => {
    if (!session?.setPositionState || !S.keys || !loop.src || !eng) return;
    const at = heard(), s = eng.span(), next = s && (s.from <= at || !bar) ? s : bar; if (!next) return; /* a change on its way is not heard yet */
    if (!anew && bar && Math.abs(next.to - bar.to) < .5 && Math.abs(next.from - bar.from) < .5) return; bar = next;
    const duration = Math.max(1, next.to - next.from); try { session.setPositionState({ duration, position: Math.min(Math.max(0, at - next.from), duration), playbackRate: 1 }); } catch {}
  };
  function control() { /* after every play and pause */
    if (!session || !S.keys) return;
    if (!playing) { loop.pause(); progress(true); session.playbackState = "paused"; return; }
    if (!loop.src) loop.src = silence ||= quiet();
    if (loop.paused) loop.play().catch(() => {});
    for (const k in ACTIONS) try { session.setActionHandler(k, ACTIONS[k]); } catch {} /* iOS may forget those set before the sound */
    session.playbackState = "playing"; present(); progress(true);
  }
  const keys = $("keys"), label = () => { keys.setAttribute("aria-checked", S.keys); keys.textContent = S.keys ? "On" : "Off"; keys.title = S.keys ? "Play, pause and next on your keyboard, headphones and lock screen work here" : "Lo-fi Drift leaves those keys to other players"; };
  $("keys-line").hidden = !session; label();
  keys.onclick = () => {
    S.keys = !S.keys; label(); save();
    if (!S.keys && loop.src) { /* let go of everything */
      for (const k in ACTIONS) try { session.setActionHandler(k, null); } catch {}
      loop.pause(); loop.removeAttribute("src"); loop.load(); told = ""; session.metadata = null; session.playbackState = "none"; try { session.setPositionState(); } catch {}
    }
    if (playing) { try { if (navigator.audioSession) navigator.audioSession.type = S.keys ? "playback" : "ambient"; } catch {} control(); }
  };
  /* what is heard: both, music only, the sound of the scene only. The volumes keep their values; the music plays on unheard, so the picture keeps moving */
  const MIX = { both: "Music and scene", music: "Music only", ambience: "Scene only" }, mixes = Object.keys(MIX);
  function setMix(m) {
    S.mix = MIX[m] ? m : "both"; $("mix").dataset.mix = S.mix; const next = mixes[(mixes.indexOf(S.mix) + 1) % 3];
    $("mix").title = `${MIX[S.mix]}. Tap for ${MIX[next].toLowerCase()}`; $("mix").setAttribute("aria-label", "Sound: " + MIX[S.mix].toLowerCase());
    levels(); if (S.mix === "ambience" && playing && S.auto && !S.pin && !PLACES[S.scene]) autoScene(V.leader); if (playing) save();
  }
  $("mix").onclick = () => setMix(mixes[(mixes.indexOf(S.mix) + 1) % 3]); setMix(S.mix);
  $("reroll").onclick = () => { if (S.mix === "ambience") setMix("both"); /* a new tune is there to be heard */ if (!playing) { opening = false; toggle(); } if (!eng) return; if (!eng.state.fresh && turnFrom === null) turnFrom = heard(); eng.reroll(); };
  /* New tune waits for the end of the bar: its button fills from left to right until the new tune is heard */
  let turnFrom = null, filled = 0;
  const heard = () => ctx.currentTime - (ctx.outputLatency || 0);
  function fillTurn(at) {
    if (turnFrom === null) return;
    const end = eng.state.fresh ? eng.changeAt() : eng.queue.find(e => e.kind === "section" && e.t > at)?.t, b = $("reroll"); /* once scheduled, it waits in the queue */
    const px = end === undefined ? 0 : Math.round((b.clientWidth + 4) * Math.min(1, Math.max(0, (at - turnFrom) / Math.max(.05, end - turnFrom))) / 4) * 4;
    if (end === undefined) turnFrom = null;
    if (px !== filled) b.style.setProperty("--fill", (filled = px) + "px");
  }
  /* influences also change at the end of the bar: a card fills until its influence joins, and drains until it stops. Drift's own swaps show one bar ahead */
  let sounding = S.on; const waits = new Map(); /* id -> { on, from, px } */
  function fillInfs(at) {
    const goal = eng.state.soon || eng.state.on, cast = eng.queue.find(e => e.kind === "cast" && e.t > at && e.vel.join() === goal.join()), end = cast ? cast.t : eng.changeAt();
    if (!playing) { sounding = sounding.filter(id => goal.includes(id) || waits.has(id)); for (const id of goal) if (!sounding.includes(id) && !waits.has(id)) sounding = [...sounding, id]; } /* chosen while paused: nothing to wait for */
    for (const b of $("infs").children) {
      const id = b.dataset.id, on = goal.includes(id); let w = waits.get(id);
      if (on === sounding.includes(id)) { if (w) { waits.delete(id); b.classList.remove("wait"); } continue; }
      if (!w || w.on !== on) { waits.set(id, w = { on, from: at }); b.classList.add("wait"); }
      const p = Math.min(1, Math.max(0, (at - w.from) / Math.max(.05, end - w.from))), px = Math.max(on ? 8 : 0, Math.round((b.clientWidth + 8) * (on ? p : 1 - p) / 4) * 4);
      if (px !== w.px) b.style.setProperty("--fill", (w.px = px) + "px");
    }
  }
  document.addEventListener("visibilitychange", () => { if (playing && !document.hidden) { fresh(); if (ctx.state !== "running") wake(); } pump(); });
  /* Space plays and pauses, also after a click has left the focus on a button. Only for someone going round with Tab, and in the tour, does it press the button itself */
  let tabbed = false; addEventListener("pointerdown", () => { tabbed = false; }, true); addEventListener("keydown", e => { if (e.key === "Tab") tabbed = true; }, true);
  const plays = e => e.code === "Space" && !e.target.closest(tabbed ? "button,a" : "#card");
  document.addEventListener("keydown", e => { if (plays(e)) { e.preventDefault(); if (!e.repeat) toggle(); } });
  document.addEventListener("keyup", e => { if (plays(e)) e.preventDefault(); }); /* Firefox presses a button on the way up */
  const stage = $("stage");
  $("full").hidden = !document.fullscreenEnabled;
  $("full").onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : $("player").requestFullscreen()).catch(() => { $("full").hidden = true; }); };
  document.addEventListener("fullscreenchange", () => {
    const on = !!document.fullscreenElement; $("player").classList.toggle("full", on);
    $("full").title = on ? "Exit full screen" : "Full screen"; $("full").setAttribute("aria-label", $("full").title);
  });

  /* ---------- picture ---------- */
  const calm = matchMedia("(prefers-reduced-motion: reduce)"); V.calm = calm.matches; calm.onchange = () => V.calm = calm.matches;
  const fit = new ResizeObserver(() => {
    if (!stage.clientWidth) return; vis.resize(stage.clientWidth, stage.clientHeight);
    const t = $("transport");
    const b = $("modes"); V.left = (b.offsetLeft + b.offsetWidth) / stage.clientWidth;
    V.clear = Math.min(.7, 1 - t.offsetLeft / stage.clientWidth); V.foot = stage.clientHeight - Math.min(b.offsetTop, t.offsetTop) + 4;
  }); fit.observe(stage); fit.observe($("transport"));
  vis.resize(stage.clientWidth || 720, stage.clientHeight || 400);
  /* specks from the lit Drift or Pin button float over the settings it looks after (the gear on small screens), passing behind the icons.
     Drift's ride a slow wave until they fade; Pin's slide out, come to rest and fade there */
  const motes = (() => {
    const cv = $("motes"), g = cv.getContext("2d"), P = 2, TARGETS = ["inf-pick", "scene-pick", "color-pick"].map($); let list = [], mode = "", wait = 0, due = 0;
    return dt => {
      if ((due += dt) < .06) return; const slow = slowly(); dt = due * S.bpm / 60 * (slow ? .55 : 1); due = 0; /* about 15 steps a second; their pace follows the tempo */
      const now = V.calm ? "" : drifting() ? "drift" : S.pin ? "pin" : "", tiny = now && small();
      if (now !== mode) { list = []; wait = .35; mode = now; } /* let the shade spread first */
      if (!now || (tiny && $("player").classList.contains("menu"))) { if (!cv.hidden) { cv.hidden = true; list = []; } return; }
      const o = stage.getBoundingClientRect(), box = e => e.getBoundingClientRect(), a = box(tiny ? $("settings") : TARGETS[0]), end = box($(now)).left, w = Math.round((end - a.left) / P), h = Math.round((a.height + 8) / P);
      const open = TARGETS.find(b => b.getAttribute("aria-expanded") === "true"), holes = (tiny ? [$("settings"), $("drift")] : [...TARGETS, $("drift")]).filter(b => box(b).left < end - 1).map(b => { const r = b === open ? box(b) : box(b.querySelector("svg:not(.close)")), k = b === open ? 4 : 1; return [(r.left - a.left) / P, (r.top - k - a.top + 4) / P, (r.right - a.left) / P, (r.bottom + k - a.top + 4) / P]; });
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = w * P + "px"; cv.style.height = h * P + "px"; list = []; }
      cv.style.left = a.left - o.left + "px"; cv.style.top = a.top - o.top - 4 + "px"; cv.hidden = false;
      if ((wait -= dt) <= 0) { wait = (tiny ? 1.2 : .8) * (slow ? 1.5 : 1) * (.6 + Math.random() * .8); list.push({ t: 0, y: 3 + Math.random() * (h - 7), far: w * (tiny ? .55 + Math.random() * .4 : .4 + Math.random() * .58), v: (6 + Math.random() * 3) * (tiny ? .65 : 1), ph: Math.random() * 6.3, s: Math.random() < .4 ? 2 : 1 }); }
      g.clearRect(0, 0, w, h); g.fillStyle = PALS[V.scheme][5];
      list = list.filter(m => {
        m.t += dt; const pin = now === "pin", life = pin ? 6.5 : m.far / m.v, k = m.t / life; if (k >= 1) return false;
        const x = Math.round(w - (pin ? m.far * (1 - Math.exp(-m.t * .8)) : m.t * m.v)) - m.s, y = Math.round(m.y + (pin ? 0 : Math.sin(m.t * .7 + m.ph) * 2));
        if (x < 0 || holes.some(q => x + m.s > q[0] && x < q[2] && y + m.s > q[1] && y < q[3])) return true; /* behind an icon */
        g.globalAlpha = k < .5 ? .6 : k < .78 ? .4 : .2; g.fillRect(x, y, m.s, m.s); return true;
      });
    };
  })();
  let last = performance.now(), due = false; /* due: a new section has begun, so Auto may change the scene */
  /* what the engine has played up to now, passed on to the picture and to Auto. A hidden page draws nothing, but its scenes and their sound move on: then pump calls this, without the notes */
  function follow(at) {
    const q = eng.queue, later = []; let began = false;
    for (const e of q) {
      if (e.t > at) { later.push(e); continue; } if ((document.hidden || at - e.t > .5) && !["cast", "chord", "beat", "section", "mood"].includes(e.kind)) continue;
      if (e.kind === "chord") { if (V.leader !== e.inf) theme(e.inf); if (S.auto && !S.pin && !opening && (due && (held >= spell(slowly() ? 4 : 1, S.bpm) || eng.state.sec.fresh) || !(slowly() ? suits(...S.on) : suits(e.inf)))) autoScene(e.inf); due = false; }
      else if (e.kind === "step") lightPad(e.midi); else if (e.kind === "cast") { sounding = e.vel; if (S.mix !== "ambience") { S.heard = hear(e.vel); save(); } if (S.drift && e.vel.join() !== S.on.join()) { S.on = e.vel; suit(); paint(); save(); } } /* the engine moved on to another pair */
      else if (e.kind === "section") { opening = false; due = began = true; held++; if (S.scenes.length > 1 && !S.pin && !S.auto) nextScene(); } else { if (e.kind === "beat" && playing && !document.hidden) reel.beat(); vis.event(e); }
    }
    q.length = 0; q.push(...later); return began;
  }
  function frame(t) {
    requestAnimationFrame(frame); if (t - last < 30) return; /* about 30 fps suits the pixels */
    const dt = Math.min(.1, (t - last) / 1000); last = t;
    if (eng) {
      const at = heard(), was = [S.on.join(), S.scene, V.scheme], began = follow(at);
      const news = [S.drift && was[0] !== S.on.join() && "inf", S.auto && was[1] !== S.scene && "scene", S.color === "auto" && was[2] !== V.scheme && "color"].filter(Boolean); /* what Auto just changed */
      if (news.length) reel.nod(news); if (began && !(news.length && small())) reel.turn();
      fillTurn(at); fillInfs(at); if (!playing) lightPad(-1); if (playing) eng.analyser.getByteFrequencyData(spec);
    }
    vis.frame(dt, spec); motes(dt);
  }
  vis.scene = S.scene; theme(S.on[0] || "base"); paint(); requestAnimationFrame(frame);
}
