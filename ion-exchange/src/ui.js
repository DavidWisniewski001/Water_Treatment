const LANGN = { en: "English", tl: "Tagalog", es: "Español", pt: "Português" };
let LANG = "en", t = T.en, U = t.ui;
/* tr("text") looks a sentence up; tr`text ${x}` looks up "text {0}" and fills it in */
function tr(s, ...v) {
  const k2 = typeof s === "string" ? s : s.reduce((a, x, i) => a + "{" + (i - 1) + "}" + x), q = (D[LANG] || {})[k2] ?? k2;
  return v.length ? q.replace(/\{(\d)\}/g, (m, i) => v[+i]) : q;
}
const deep = (o) => typeof o === "string" ? tr(o) : Array.isArray(o) ? o.map(deep) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([q, v]) => [q, q === "set" ? v : deep(v)])) : o;
function setLang(l) { LANG = LANGN[l] ? l : "en"; t = deep(T.en); U = t.ui; document.documentElement.lang = LANG; }
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const num = (v, d) => { if (!isFinite(v)) return "–"; const a = Math.abs(v), k2 = d ?? (a >= 1000 ? -1 : a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3); const r = k2 < 0 ? Math.round(v / 10) * 10 : +v.toFixed(k2); return (Object.is(r, -0) ? 0 : r).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: Math.max(0, k2) }); };
/* model inputs: [min, max, step, book, digits]. "seg" = buttons, "log" = logarithmic slider */
const uu = (u) => u.startsWith("%") ? u : " " + u;
const DEF = {
  bars: { ch: 2, c: { Ca: [0, 160, 1, 80], Mg: [0, 72, 1, 24], Na: [0, 160, 1, 30], K: [0, 80, 1, 27], SO4: [0, 200, 0.4, 14.4], Cl: [0, 160, 0.1, 7.1], P: [0, 300, 5, 70], MO: [0, 500, 5, 375] }, charts: ["bars"] },
  lime: { ch: 2, c: { Q: [0.5, 10, 0.1, 4], CO2: [0, 60, 1, 11], Ca: [10, 160, 1, 80], Mg: [2, 96, 1, 48], alk: [40, 500, 10, 340], polish: ["seg", [0, 1], 1] } },
  pick: { ch: 3, c: { x: ["seg", [0, 1, 2], 1], Ag: [0, 60, 1, 20], Ca: [0, 80, 1, 40], conc: ["log", 50, 200000, 500] }, start: { x: 1 } },
  run: { ch: 3, c: { v: [0, 125, 1, 60], Ca: [10, 160, 1, 57], Mg: [2, 100, 1, 48], Na: [0, 200, 0.5, 26.5], vol: [5, 30, 1, 15], cap: [15, 30, 1, 28], salt: [6, 25, 1, 10], rw: [1, 10, 0.5, 4] }, charts: ["curve", "waste"], start: { v: 60 } },
  bypass: { ch: 3, c: { Q: [0.5, 3, 0.1, 2], TH: [180, 500, 5, 380], goal: [0, 10, 0.1, 1.2], salt: [5, 25, 1, 15], rw: [3, 10, 0.5, 6] }, charts: ["salt"] },
  blend: { ch: 3, c: { by: [0, 60, 0.1, 8.6], na: [0, 100, 0.1, 45.5], h: [0, 100, 0.1, 45.9] }, charts: ["mix"] },
  regen: { ch: 3, c: { tds: [200, 1500, 10, 700], vc: [6, 25, 0.5, 13], va: [6, 25, 0.5, 12], acid: [0.3, 1, 0.01, 0.64], str: [70, 98, 1, 98], base: [0.2, 1, 0.01, 0.51] } },
  lab: { ch: 4, c: { mL: [100, 600, 10, 420], id: [15, 50, 0.5, 26.5], q: [0.25, 4, 0.05, 1], plant: [10, 500, 5, 100], depth: [2, 9, 0.1, 2.5] } },
  plant: { ch: 5, c: { Q: [20, 400, 5, 100], tds: [50, 1000, 10, 500], cc: [10, 30, 0.5, 18], ca: [8, 25, 0.5, 16], rinse: [25, 150, 1, 70], load: [2, 10, 0.5, 5] } },
  vessel: { ch: 5, c: { q: [5, 150, 1, 35], load: [10, 800, 5, 50], cap: [10, 34, 1, 32], depth: [2, 5, 0.1, 2.5], sl: [2, 15, 0.5, 6], exp: [25, 100, 5, 75] } },
  train: { ch: 5, c: { t: ["sel", Object.keys(TRAINS), "sa-sb"], alk: [0, 500, 5, 300], fma: [10, 500, 5, 200], si: [0, 60, 1, 10], gpm: [10, 500, 5, 70] }, charts: ["steps"] },
};
const IDS = Object.keys(DEF), bookOf = (id) => Object.fromEntries(Object.entries(DEF[id].c).map(([q, d]) => [q, d[d.length === 4 || typeof d[0] === "string" ? d.length - 1 : 3]]));
const state = {}, prev = {}, litSet = {}, ans = {}; let goal = "s1", target = "As", heroV = 45;
for (const id of IDS) state[id] = bookOf(id);
const outOf = (id) => { const o = M[id](state[id]); if (id === "run") o.wH = o.wCa + o.wMg; if (id === "pick") { o.yAg *= 100; o.yCa *= 100; o.yNa *= 100; } return o; };
const forFig = (id, o) => id === "pick" ? { ...o, yAg: o.yAg / 100, yCa: o.yCa / 100, yNa: o.yNa / 100 } : o;
const bookOut = {}; for (const id of IDS) bookOut[id] = outOf(id);
const LINK = { bars: { Ca: ["Ca"], Mg: ["Mg"], Na: ["Na"], K: ["K"], SO4: ["SO4"], Cl: ["Cl"], P: ["CO3", "HCO3", "OH"], MO: ["CO3", "HCO3", "OH"] }, pick: { Ag: ["xAg"], Ca: ["xCa"] }, bypass: { goal: ["goal"], TH: ["goal"] }, blend: { by: ["B"], na: ["N"], h: ["H"] } };

/* ---------- page ---------- */
const opt = (id, kind, list) => `<div class="opts" id="${kind}-${id}">${list.map((x, i) => `<button type="button" data-i="${i}">${x}</button>`).join("")}</div><div class="why" id="${kind}w-${id}" aria-live="polite"></div>`;
const ctl = (id, q) => {
  const [sym, name, unit] = t.L[id].c[q], d = DEF[id].c[q], nm = `${name}${sym && sym !== name ? ` <i>${sym}</i>` : ""}`;
  if (d[0] === "seg") return `<fieldset class="ct"><legend>${nm}</legend><div class="seg">${d[1].map((v, i) => `<button type="button" data-l="${id}" data-q="${q}" data-v="${v}" aria-pressed="false">${t.L[id][q][i]}</button>`).join("")}</div></fieldset>`;
  if (d[0] === "sel") return `<label class="ct" for="c-${id}-${q}">${nm}<select id="c-${id}-${q}" data-l="${id}" data-q="${q}">${d[1].map((v) => `<option value="${v}">${t.L[id].t[v]}</option>`).join("")}</select></label>`;
  const log = d[0] === "log", [a, b, s] = log ? [Math.log10(d[1]), Math.log10(d[2]), 0.02] : d;
  return `<label class="ct" for="c-${id}-${q}"><span>${nm}</span><b id="v-${id}-${q}"></b><input type="range" id="c-${id}-${q}" data-l="${id}" data-q="${q}" min="${a}" max="${b}" step="${s}"></label>`;
};
const lesson = (id, i) => {
  const l = t.L[id], d = DEF[id];
  return `<section class="lesson" id="${id}"><div class="in"><header><h3>${l.title}</h3><p class="ref">${l.ref}</p>${l.added ? `<p class="ref added">${l.added}</p>` : ""}</header>
<div class="two"><div><h4>${U.problem}</h4>${l.problem}</div><div><h4>${U.predict}</h4><p class="q">${l.q}</p>${opt(id, "p", l.opts)}</div></div>
<div class="bench"><div class="fig"><div class="iso" id="f-${id}"></div><p class="say" id="s-${id}" aria-live="polite">${U.start}</p></div>
<div class="panel">${id === "blend" ? `<label class="ct" for="goal">${l.goal}<select id="goal">${Object.entries(l.goals).map(([g, x]) => `<option value="${g}">${x}</option>`).join("")}</select></label>` : ""}${Object.keys(d.c).map((q) => ctl(id, q)).join("")}<div class="btns">${id === "blend" ? Object.entries(l.presets).map(([g, x]) => `<button type="button" data-pre="${g}">${x}</button>`).join("") : `<button type="button" data-reset="${id}">${l.added ? U.resetStart : U.reset}</button>`}</div></div></div>
<dl class="read" id="r-${id}"></dl><p class="tiny">${l.added ? U.compareStart : U.compare}</p><p class="warn" id="w-${id}" hidden></p>
<div class="charts">${(d.charts || []).map((c) => `<div class="chart" id="g-${id}-${c}"></div>`).join("")}</div>
<div class="two"><div><h4>${U.theory}</h4>${l.theory}${l.safe ? `<p class="safe">${l.safe}</p>` : ""}</div><div><h4>${U.work}</h4><p class="tiny">${U.workSub}</p><ol class="steps" id="k-${id}"></ol><h4>${U.symbols}</h4><dl class="sym">${l.sym.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl></div></div>
<div class="two chk"><div><h4>${U.check}</h4><p class="q">${l.cq}</p>${opt(id, "q", l.co)}</div>${l.note ? `<div><h4>${id === "train" ? tr("What this model assumes") : U.bookNote}</h4><p>${l.note}</p></div>` : ""}</div></div></section>`;
};
function build() {
$("#h1").textContent = t.hero.h1; $("#hp").textContent = t.hero.p; $("#hs").textContent = t.hero.slider; $("#hf").textContent = t.hero.foot; $("#units").innerHTML = t.units; $("#foot").textContent = t.foot;
$("#nav").innerHTML = Object.entries(t.chapters).map(([c, x]) => `<a href="#ch${c}">${x.nav}</a>`).join("");
$("#main").innerHTML = Object.entries(t.chapters).map(([c, x]) => {
  const ids = IDS.filter((id) => DEF[id].ch == c), nx = { 2: "3", 3: "4", 4: "5" }[c];
  return `<section class="band" id="ch${c}"><div class="in"><h2>${x.title}</h2><p>${x.intro}</p><p class="jump">${ids.map((id) => `<a href="#${id}">${t.L[id].nav}</a>`).join("")}${c == 5 ? `<a href="#targets">${t.targets.nav}</a>` : ""}</p></div></section>${ids.map(lesson).join("")}${c == 5 ? targets() : ""}<section class="recap"><div class="in"><h3>${U.recap}</h3><p>${x.recap}</p>${nx ? `<p><a class="go" href="#ch${nx}">${U.next}: ${t.chapters[nx].title}</a></p>` : ""}</div></section>`;
}).join("");
}
function targets() {
  const g = t.targets;
  return `<section class="lesson" id="targets"><div class="in"><header><h3>${g.title}</h3><p class="ref">${g.ref}</p></header><p>${g.intro}</p><div class="seg wide" id="tg">${Object.entries(g.rows).map(([q, r]) => `<button type="button" data-t="${q}" aria-pressed="false">${r[0]}</button>`).join("")}</div><div id="tgo" class="tgo" aria-live="polite"></div><div class="two chk"><div><h4>${U.check}</h4><p class="q">${g.cq}</p>${opt("targets", "q", g.co)}</div></div></div></section>`;
}

/* ---------- drawing ---------- */
const paint = (el, r) => { el.innerHTML = r.svg + r.labels.map(([x, y, s, c]) => `<span class="tag ${c}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%">${s}</span>`).join(""); };
const stack = (o, order, tot) => `<div class="row">${order.filter((i) => o[i] > 0.5).map((i) => `<span style="width:${100 * o[i] / tot}%;--c:var(--${i})">${o[i] / tot > 0.07 ? nameOf[i] : ""}</span>`).join("")}</div><p class="vals">${order.filter((i) => o[i] > 0.5).map((i) => `<span><i style="--c:var(--${i})"></i>${nameOf[i]} <b>${num(o[i])}</b></span>`).join("")}</p>`;
const rows = (cat, an, title = "") => { const tot = Math.max(1, Object.values(cat).reduce((a, b) => a + b, 0), Object.values(an).reduce((a, b) => a + b, 0)); return `${title ? `<h4>${title}</h4>` : ""}<p class="lab">${U.cations}</p>${stack(cat, CORD, tot)}<p class="lab">${U.anions}</p>${stack(an, AORD, tot)}`; };
function plot(el, { x: [x0, x1], y: [y0, y1], f, at, yl, xl, xt, yt, dots = [], shade = null }) {
  const w = Math.max(300, el.clientWidth), h = 230, l = 46, r = 14, tp = 30, bt = 44, X = (v) => l + (v - x0) / (x1 - x0) * (w - l - r), Y = (v) => h - bt - (v - y0) / (y1 - y0) * (h - tp - bt);
  let d = ""; for (let i = 0; i <= 160; i++) { const v = x0 + (x1 - x0) * i / 160; d += (i ? "L" : "M") + X(v).toFixed(1) + " " + Y(f(v)).toFixed(1); }
  el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${yl}; ${xl}"><text x="0" y="14" class="ax">${yl}</text>${yt.map((v) => `<path class="gr" d="M${l} ${Y(v)}H${w - r}"/><text x="${l - 8}" y="${Y(v) + 4}" text-anchor="end">${num(v, 0)}</text>`).join("")}${xt.map((v) => `<text x="${X(v)}" y="${h - bt + 18}" text-anchor="middle">${num(v, 0)}</text>`).join("")}<text x="${(l + w - r) / 2}" y="${h - 6}" text-anchor="middle" class="ax">${xl}</text><path class="ln" d="${d}"/>${dots.map(([a, b]) => `<circle class="bk" cx="${X(a)}" cy="${Y(b)}" r="4"/>`).join("")}<circle class="pt" cx="${X(at[0])}" cy="${Y(at[1])}" r="7"/><text class="pv" x="${X(at[0]) + (at[0] > (x0 + x1) / 2 ? -12 : 12)}" y="${Math.max(tp + 6, Y(at[1]) - 12)}" text-anchor="${at[0] > (x0 + x1) / 2 ? "end" : "start"}">${num(at[1])}</text></svg>`;
}
const CH = {
  "bars-bars": (el, s, o) => { el.innerHTML = `<p class="lab">${U.compounds}, ${tr("mg/L as CaCO₃")}</p><p class="vals big">${o.pairs.map(([a, b, v]) => `<span><i style="--c:linear-gradient(var(--${a}) 50%,var(--${b}) 50%)"></i>${CPD(a, b)} <b>${num(v)}</b></span>`).join("")}</p>`; },
  "run-curve": (el, s, o) => { const f = (v) => o.TH / (1 + Math.exp(-(v / 100 - 1.045) / 0.013)); plot(el, { x: [0, 125], y: [0, 850], f, at: [s.v, f(s.v)], yl: t.L.run.curve[0], xl: t.L.run.curve[1], xt: [0, 25, 50, 75, 100, 125], yt: [0, 200, 400, 600, 800] }); },
  "run-waste": (el, s, o) => { el.innerHTML = rows({ Ca: o.wCa, Mg: o.wMg, Na: o.wNa }, { HCO3: o.alk, SO4: o.so4, Cl: o.Cl }, tr("What the waste contains")); },
  "bypass-salt": (el, s, o) => plot(el, { x: [5, 25], y: [0, 40], f: capOf, at: [s.salt, o.cap], yl: t.L.bypass.curve[0], xl: t.L.bypass.curve[1], xt: [5, 10, 15, 20, 25], yt: [0, 10, 20, 30, 40], dots: [[5, 17.8], [15, 29.3], [25, 34]] }),
  "blend-mix": (el, s, o) => { el.innerHTML = rows(o.cat, o.an, tr("What the tank holds")); },
  "train-steps": (el, s, o) => { const l = t.L.train, mx = Math.max(1, ...o.steps.map((q) => q.f + q.c + q.s)), nm = { raw: l.raw, SA: tr("Strong acid"), WB: tr("Weak base"), D: tr("Degassifier"), SB: tr("Strong base") }; el.innerHTML = `<h4>${l.steps[0]}</h4><div class="st">${o.steps.map((q) => `<b>${q.u === "raw" ? nm.raw : tr`After ${nm[q.u].toLowerCase()}`}</b><div class="row">${[["SO4", q.f], ["HCO3", q.c], ["sil", q.s]].filter((z) => z[1] > 0.2).map(([c, v]) => `<span style="width:${100 * v / mx}%;--c:var(--${c})">${v / mx > 0.08 ? num(v, 0) : ""}</span>`).join("")}</div><span class="n">${num(q.f + q.c + q.s, 0)}</span>`).join("")}</div><p class="vals"><span><i style="--c:var(--SO4)"></i>${l.steps[1]}</span><span><i style="--c:var(--HCO3)"></i>${l.steps[2]} ${tr("(as bicarbonate in the raw water)")}</span><span><i style="--c:var(--sil)"></i>${l.steps[3]}</span></p>`; },
};
const CPD = (a, b) => { const two = a === "Ca" || a === "Mg"; const m = { HCO3: two ? "(HCO₃)₂" : "HCO₃", CO3: "CO₃", SO4: "SO₄", Cl: two ? "Cl₂" : "Cl", OH: two ? "(OH)₂" : "OH" }[b]; return a + (!two && (b === "CO3" || b === "SO4") ? "₂" : "") + m; };
const f1 = (v) => num(v), li = (a) => a.map((x) => `<li>${x}</li>`).join("");
const WORK = {
  bars: (s, o) => [`Ca: ${s.Ca} × 50/20 = <b>${f1(o.cat.Ca)}</b>. Mg: ${s.Mg} × 50/12 = <b>${f1(o.cat.Mg)}</b>.`, `Na: ${s.Na} × 50/23 = <b>${f1(o.cat.Na)}</b>. K: ${s.K} × 50/39 = <b>${f1(o.cat.K)}</b>.`, `SO₄: ${num(s.SO4)} × 50/48 = <b>${f1(o.an.SO4)}</b>. Cl: ${num(s.Cl)} × 50/35.5 = <b>${f1(o.an.Cl)}</b>.`, o.an.OH > 0 ? tr`P is more than half of MO, so hydroxide = 2P − MO = <b>${f1(o.an.OH)}</b> and carbonate = 2(MO − P) = <b>${f1(o.an.CO3)}</b>.` : tr`P is no more than half of MO, so carbonate = 2 × ${s.P} = <b>${f1(o.an.CO3)}</b> and bicarbonate = ${s.MO} − ${f1(o.an.CO3)} = <b>${f1(o.an.HCO3)}</b>.`, tr`Rows: ${f1(o.C)} against ${f1(o.A)}. ${Math.abs(o.gap) < 5 ? tr("Close enough to trust.") : tr`They differ by ${num(Math.abs(o.gap), 0)}%. Check the analysis.`}`],
  lime: (s, o) => [tr`As CaCO₃: calcium ${f1(o.ca)}, magnesium ${f1(o.mg)}, alkalinity ${s.alk}.`, tr`Paired with bicarbonate: calcium ${f1(o.CaCH)}, magnesium ${f1(o.MgCH)}. Not paired: ${f1(o.CaN + o.MgN)}.`, tr`Lime: CO₂ ${f1(o.lime[0])} + calcium ${f1(o.lime[1])} + magnesium bicarbonate ${f1(o.lime[2])} + other magnesium ${f1(o.lime[3])}${s.polish ? tr` + excess ${f1(o.lime[4])}` : ""} = <b>${f1(o.L)} mg/L</b>.`, tr`Soda ash: ${f1(o.CaN + o.MgN)} × 53/50${s.polish ? tr(" + 53 + 49.8 for polishing") : ""} = <b>${f1(o.A)} mg/L</b>.`, tr`Per day: ${f1(o.L)} × ${num(s.Q)} × 8.34 = <b>${num(o.limeDay, 0)} lb</b> of lime. Dry sludge ${num(o.sludgeDay, 0)} lb, or ${num(o.wetTons, 0)} tons at 3% solids.`],
  pick: (s, o) => [tr`Shares in the water: silver ${num(o.xAg * 100, 0)}%, calcium ${num(o.xCa * 100, 0)}%, sodium ${num(o.xNa * 100, 0)}%.`, tr`Concentration: ${num(s.conc, 0)} / 50,000 = <b>${num(s.conc / 50000)} eq/L</b>, so Q/C = 2.1 / ${num(s.conc / 50000)} = <b>${num(2.1 * 50000 / s.conc)}</b>.`, tr`The shares must add to 1: ${num(o.a)} t² + ${num(o.b)} t = 1, so t = <b>${num(o.t)}</b>.`, tr`Silver: ${o.kAg} × ${num(o.xAg)} × t = <b>${num(o.yAg, 0)}%</b>. Calcium: ${num(o.a)} × t² = <b>${num(o.yCa, 0)}%</b>.`, tr`Gap between the scores: ${num(o.delta)}. ${o.delta >= 2 ? tr("Above") : tr("Below")} the 2 the book asks for.`],
  run: (s, o) => [tr`Hardness: ${f1(o.ca)} + ${f1(o.mg)} = ${f1(o.TH)} mg/L, over 17.12 = <b>${f1(o.gpg)} gr/gal</b>.`, tr`The bed holds ${s.cap} × ${s.vol} = <b>${f1(o.kgr)} Kgr</b>.`, tr`One run: ${num(o.kgr * 1000, 0)} / ${f1(o.gpg)} = <b>${f1(o.gal)} gal</b>.`, tr`Waste: ${s.rw}% of that = ${f1(o.wGal)} gal. Calcium: ${f1(o.ca)} × ${f1(100 / s.rw)} + ${f1(o.ca)} = <b>${f1(o.wCa)} mg/L</b>.`, tr`Salt: ${s.salt} × ${s.vol} = ${f1(o.lb)} lb, or ${f1(o.lbC)} lb as CaCO₃, gives <b>${f1(o.Cl)} mg/L</b> of chloride. ${num(o.used, 0)}% of the salt did useful work.`],
  bypass: (s, o) => [tr`Raw hardness: ${s.TH} / 17.12 = <b>${f1(o.g)} gr/gal</b>.`, tr`Softened flow: ${num(s.Q)} × (${f1(o.g)} − ${num(s.goal)}) / ${f1(o.g)} = <b>${f1(o.treat)}</b> million gal/day. Bypass: <b>${f1(o.by)}</b>.`, tr`Hardness removed: <b>${f1(o.kgr)} Kgr/day</b>.`, tr`Salt per Kgr: ${s.salt} / ${f1(o.cap)} = <b>${num(o.eff, 2)} lb</b>, so <b>${f1(o.lb)} lb/day</b>.`, tr`By charge alone it would take ${f1(o.usedLb)} lb. The other ${num(100 - o.used, 0)}% leaves in ${num(o.w * 1e6, 0)} gal of waste.`],
  blend: (s, o) => [tr`Hardness: 350 × ${num(o.B, 1)} / 100 = <b>${num(o.TH, 1)}</b>.`, tr`Bicarbonate arriving: 270 × ${num(o.B + o.N + o.H, 1)} / 100 = ${num(2.7 * (o.B + o.N + o.H), 1)}.`, tr`Acid arriving, counted against all of the H cycle water’s bicarbonate too: 500 × ${num(o.H, 1)} / 100 = ${num(5 * o.H, 1)}.`, tr`Alkalinity: ${num(2.7 * (o.B + o.N + o.H), 1)} − ${num(5 * o.H, 1)} = <b>${num(o.alk, 1)}</b>. The balance with 270 and 230 gives the same.`, tr`Sulfate: 110 × ${num(o.B + o.N + o.H, 1)} / 100 = <b>${num(o.SO4, 1)}</b>.`],
  regen: (s, o) => [tr`Water: ${s.tds} × 50/58.5 = ${f1(o.c)} mg/L as CaCO₃ = <b>${f1(o.g)} gr/gal</b>.`, tr`Beds: cation ${f1(o.catK)} Kgr, anion ${f1(o.anK)} Kgr. The ${o.limit === "an" ? tr("anion") : tr("cation")} bed ends the run at <b>${f1(o.gal)} gal</b>.`, tr`Rinse: ${f1(o.rGal)} gal adds ${f1(o.rK)} Kgr to the cation bed.`, tr`Acid: ${f1(o.catUsed)} × ${s.acid} × ${s.str}% = <b>${f1(o.aLb)} lb</b>. Caustic: ${f1(o.run)} × ${s.base} = <b>${f1(o.bLb)} lb</b>.`, tr`Unused: acid ${f1(o.aLeft)} Kgr, caustic ${f1(o.bLeft)} Kgr. Net <b>${num(Math.abs(o.net))} Kgr ${o.net >= 0 ? tr("acid") : tr("alkaline")}</b> in ${f1(o.wGal)} gal, about ${f1(Math.abs(o.mgL))} mg/L as CaCO₃.`],
  lab: (s, o) => [tr`1 gpm/ft³ is 0.134 bed volumes a minute, so ${num(s.q)} gpm/ft³ is ${num(o.bv)}.`, tr`Pump: ${s.mL} mL × ${num(o.bv)} = <b>${f1(o.mLmin)} mL/min</b>.`, tr`Lab bed: ${s.mL} / ${num(o.area)} cm² = <b>${f1(o.cm)} cm</b>, or ${num(o.ft)} ft.`, tr`Plant resin: ${s.plant} / ${num(s.q)} = <b>${f1(o.res)} ft³</b>.`, tr`Area: ${f1(o.res)} / ${num(s.depth)} = ${f1(o.aP)} ft², a circle <b>${num(o.dP)} ft</b> across.`],
  plant: (s, o) => [tr`Salts: ${s.tds} / 17.12 = ${f1(o.g)} gr/gal, times ${num(s.Q * 1000, 0)} gal = <b>${f1(o.kgr)} Kgr/day</b>.`, tr`Anion resin: ${f1(o.kgr)} / ${s.ca} = <b>${f1(o.va)} ft³</b>. Cation resin: ${f1(o.kgr)} / ${s.cc} = ${f1(o.vc0)} ft³.`, tr`Rinse: ${f1(o.va)} × ${s.rinse} = ${f1(o.rGal)} gal, or ${f1(o.xK)} Kgr more. Cation total <b>${f1(o.vc)} ft³</b>.`, tr`Each on-line cation unit: ${num(s.Q * 1000 + o.rGal, 0)} / 2 / 1440 = <b>${f1(o.gpm)} gpm</b>.`, tr`Area ${f1(o.gpm)} / ${s.load} = ${f1(o.need)} ft². The next tank is <b>${o.d} in</b>, ${f1(o.A)} ft², with cation beds <b>${num(o.zc)} ft</b> deep.`],
  vessel: (s, o) => [tr`Load: ${num(o.g)} gr/gal × ${num(s.q * 1440, 0)} gal/day = <b>${f1(o.kgr)} Kgr/day</b>.`, tr`Chemistry: ${f1(o.kgr)} / ${s.cap} = <b>${f1(o.chem)} ft³</b>, or ${f1(o.aChem)} ft² at ${num(s.depth)} ft deep. Speed there: ${f1(o.slChem)} gpm/ft².`, tr`Hydraulics: ${s.q} / ${num(s.sl)} = <b>${f1(o.aHyd)} ft²</b>.`, tr`The larger area needs ${num(o.dMin, 0)} in, so take a <b>${o.d} in</b> vessel holding ${f1(o.vol)} ft³.`, tr`It lasts ${f1(o.vol * s.cap)} / ${f1(o.kgr)} = <b>${num(o.days)} days</b>.`, tr`Salt at 15 lb/ft³: ${f1(o.salt)} lb, or ${f1(o.brine)} gal of 10% brine. Over 30 minutes that is ${f1(o.brineGpm)} gpm.`],
  train: (s, o) => [tr`Leaving the strong acid unit: ${s.fma} of strong acids, ${s.alk} of carbonic acid, ${num(o.steps[0].s)} of silica.`, tr`Weak base removes <b>${num(o.wb, 0)}</b> at 90%. Strong base removes <b>${num(o.sb, 0)}</b> at 25%.`, tr`Water: ${s.gpm} gpm is ${num(s.gpm * 1440 / 1e6)} million gal/day.`, tr`Caustic: (${num(o.wb, 0)} / 0.90 + ${num(o.sb, 0)} / 0.25) × 40/50 × ${num(s.gpm * 1440 / 1e6)} × 8.34 = <b>${f1(o.naoh)} lb/day</b>.`, o.strip === "yes" ? tr("Alkalinity and flow are both high enough for a degassifier to pay, by the book’s rule of thumb.") : o.strip === "no" ? tr("By the book’s rule of thumb this plant is too small, or too low in alkalinity, for a degassifier to be the clear choice. It still cuts caustic.") : tr("Alkalinity is in the 50 to 100 mg/L grey zone for a degassifier.")],
};
const OUTDIG = { bars: { gap: 1 }, plant: { d: 0 }, vessel: { d: 0 }, blend: { TH: 1, alk: 1, SO4: 1, TDS: 0, D: 1, co2: 0 }, pick: { yAg: 0, yCa: 0, yNa: 0, kAg: 2, kCa: 2 } };

function warnOf(id, s, o) {
  const l = t.L[id];
  if (id === "blend") return [o.over ? l.over : "", o.alk < -0.5 ? l.acidic : ""].filter(Boolean).join(" ");
  if (id === "plant") return [o.over ? l.big : "", Math.max(o.zc, o.za) > 9 ? l.warnDeep : Math.min(o.zc, o.za) < 2.5 ? l.warnThin : ""].filter(Boolean).join(" ");
  if (id === "lab") return o.linP < 4 ? l.warn : o.linP > 15 ? l.warnHi : "";
  if (id === "vessel") return l.gov[o.gov];
  if (id === "regen") return Math.abs(o.mgL) < 200 ? l.neutral : o.net > 0 ? l.acidic : l.alkaline;
  return "";
}
function draw(id, say) {
  const s = state[id], o = outOf(id), l = t.L[id], d = DEF[id], set = litSet[id] || new Set();
  if (memo.size > 1500) memo.clear();
  paint($("#f-" + id), FIG[id](s, forFig(id, o), (q) => set.has(q)));
  for (const [q, c] of Object.entries(d.c)) {
    if (c[0] === "seg") $$(`[data-l="${id}"][data-q="${q}"]`).forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.v === s[q])));
    else { const e = $(`#c-${id}-${q}`), v = c[0] === "log" ? Math.log10(s[q]) : s[q]; if (document.activeElement !== e || Math.abs(+e.value - v) > 1e-6) e.value = v; if (c[0] !== "sel") { const u = l.c[q][2]; $(`#v-${id}-${q}`).textContent = `${c[0] === "log" ? num(s[q], s[q] >= 1000 ? -1 : 0) : num(s[q], (String(c[2]).split(".")[1] || "").length)}${uu(u)}`; e.setAttribute("aria-valuetext", `${num(s[q])} ${u}`); } }
  }
  const bk = bookOut[id], dg = OUTDIG[id] || {};
  const g = id === "blend" ? meets(o, GOALS[goal]) : null, gv = id === "blend" ? GOALS[goal] : null;
  $("#r-" + id).innerHTML = Object.entries(l.r).map(([q, [nm, u]]) => { const v = num(o[q], dg[q]), b = num(bk[q], dg[q]), diff = v !== b; const goalTxt = g && q in g && gv[q] != null ? `<span class="${g[q] ? "good" : "miss"}">${g[q] ? l.ok : `${l.off}: ${gv[q]}`}</span>` : `<span>${l.added ? U.start0 : id === "blend" ? U.w1 : U.book} ${b}</span>`; return `<div class="${set.has(q) ? "hot" : ""}"><dt>${nm}</dt><dd>${v}<small>${uu(u)}</small></dd><dd class="bk">${diff && !goalTxt.includes("class") ? (o[q] > bk[q] ? "▲ " : "▼ ") : ""}${goalTxt}</dd></div>`; }).join("");
  const w = warnOf(id, s, o), we = $("#w-" + id); we.hidden = !w; we.textContent = w;
  for (const c of d.charts || []) CH[`${id}-${c}`]($(`#g-${id}-${c}`), s, o);
  $("#k-" + id).innerHTML = li(WORK[id](s, o));
  if (say !== undefined) $("#s-" + id).textContent = say;
  return o;
}
/* say in one line what a change did */
const lc = (x) => /^\p{Lu}\p{Ll}/u.test(x) && !/^(Ca|Mg|Na)\b/.test(x) ? x[0].toLowerCase() + x.slice(1) : x;
function effect(id, from, to, keys) {
  const l = t.L[id], dg = OUTDIG[id] || {}, up = [], dn = [], eq = [], set = new Set();
  for (const [q, [nm]] of Object.entries(l.r)) { const a = num(from.o[q], dg[q]), b = num(to.o[q], dg[q]); if (a === b) eq.push(lc(nm)); else { set.add(q); (to.o[q] > from.o[q] ? up : dn).push(lc(nm)); } }
  for (const q of keys) for (const x of (LINK[id] || {})[q] || []) set.add(x);
  litSet[id] = set;
  const heads = keys.map((q) => { const nm = l.c[q][1], a = from.s[q], b = to.s[q]; if (typeof b === "string" || DEF[id].c[q][0] === "seg") return `${nm}: ${typeof b === "string" ? l.t[b] : l[q][DEF[id].c[q][1].indexOf(b)]}`; return `${nm} ${b > a ? U.up : U.down}`; });
  const j = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(U.list) + U.and + a[a.length - 1];
  const res = [up.length ? `${j(up)} ${U.up}` : "", dn.length ? `${j(dn)} ${U.down}` : ""].filter(Boolean).join("; ");
  if (LANG !== "en") { const m = (h, a) => a.length ? ` ${h}: ${j(a)}.` : ""; return `${keys.map((q, i) => `${typeof to.s[q] === "string" || DEF[id].c[q][0] === "seg" ? heads[i] : `${l.c[q][1]} ${to.s[q] > from.s[q] ? "▲" : "▼"}`}`).join(U.list)}.${m(U.up, up)}${m(U.down, dn)}${up.length + dn.length ? m(U.same, eq.length > 4 ? [...eq.slice(0, 3), tr`${eq.length - 3} more`] : eq) : " " + U.nochange}`; }
  return `${heads.join(U.list)}. ${res ? "So " + res + "." : U.nochange} ${res && eq.length ? `${U.same}: ${j(eq.length > 4 ? [...eq.slice(0, 3), `${eq.length - 3} more`] : eq)}.` : ""}`;
}
let base = {};
const snap = (id) => ({ s: { ...state[id] }, o: outOf(id) });
function change(id, patch, fresh) {
  if (fresh || !base[id]) base[id] = snap(id);
  Object.assign(state[id], patch);
  const now = snap(id), keys = Object.keys(DEF[id].c).filter((q) => now.s[q] !== base[id].s[q]);
  draw(id, keys.length ? effect(id, base[id], now, keys) : (litSet[id] = new Set(), U.start));
}
function glide(id, to) {
  const from = { ...state[id] }; base[id] = snap(id);
  const keys = Object.keys(to).filter((q) => to[q] !== from[q]);
  const last = () => { change(id, to); delete base[id]; };
  if (calm.matches || keys.some((q) => typeof to[q] === "string")) return last();
  const t0 = performance.now(); (function step(now) { const p = Math.min(1, Math.max(0, (now - t0) / 650)), e = 1 - (1 - p) ** 3; if (p >= 1) return last(); const m = {}; for (const q of keys) if (!["seg"].includes(DEF[id].c[q][0])) m[q] = from[q] + (to[q] - from[q]) * e; change(id, m); requestAnimationFrame(step); })(t0);
}

/* ---------- events ---------- */
document.addEventListener("pointerdown", () => { base = {}; }, true);
document.addEventListener("focusin", (e) => { if (e.target.dataset?.l) delete base[e.target.dataset.l]; });
document.addEventListener("input", (e) => {
  const { l, q } = e.target.dataset || {};
  if (e.target.id === "hv") { heroV = +e.target.value; tour = false; return hero(); }
  if (e.target.id === "goal") { goal = e.target.value; return draw("blend"); }
  if (!l) return; const c = DEF[l].c[q];
  change(l, { [q]: c[0] === "sel" ? e.target.value : c[0] === "log" ? +(10 ** +e.target.value).toPrecision(3) : +e.target.value });
});
const PRE = { a: ["s1", { by: 8.6, na: 45.5, h: 45.9 }], b: ["s1", { by: 8.6, na: 6.3, h: 0 }], c: ["s2", { by: 0, na: 39.1, h: 15.4 }] };
document.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (D.l) return change(D.l, { [D.q]: +D.v }, true);
  if (D.reset) return glide(D.reset, bookOf(D.reset));
  if (D.pre) { goal = PRE[D.pre][0]; $("#goal").value = goal; return glide("blend", PRE[D.pre][1]); }
  if (D.see) { $("#f-" + D.see).scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" }); state[D.see] = { ...bookOf(D.see), ...(t.L[D.see].from || {}) }; return glide(D.see, t.L[D.see].set); }
  if (D.t) { target = D.t; return pickTarget(); }
  if (D.i != null) { const [kind, id] = b.parentNode.id.split("-"); ans[kind + id] = +D.i; mark(kind, id); }
});
function mark(kind, id) {
  const src = id === "targets" ? { cw: t.targets.cw, ca: t.targets.ca } : t.L[id], a = kind === "p" ? src.a : src.ca, v = ans[kind + id], ok = v === a;
  $$(`#${kind}-${id} button`).forEach((x, i) => { x.classList.toggle("yes", i === a); x.classList.toggle("no", i === v && !ok); x.setAttribute("aria-pressed", String(i === v)); });
  $(`#${kind}w-${id}`).innerHTML = `<p><b class="${ok ? "good" : "miss"}">${ok ? U.right : U.wrong}</b> ${kind === "p" ? src.why : src.cw}</p>${kind === "p" ? `<button type="button" class="go" data-see="${id}">${U.tryit}</button>` : ""}`;
}
function pickTarget() { const g = t.targets, r = g.rows[target]; $$("#tg button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.t === target))); $("#tgo").innerHTML = `<h4>${r[0]}</h4><dl>${g.head.map((h, i) => `<div><dt>${h}</dt><dd>${r[i + 1]}</dd></div>`).join("")}</dl>`; }

/* ---------- hero ---------- */
let tour = !calm.matches, seen = true, lastT = 0;
const HS = bookOf("run");
function hero() {
  const s = { ...HS, v: heroV }, o = M.run(s); if (!FIG.hero) FIG.hero = FIG.run;
  paint($("#hero"), FIG.run(s, o, () => false)); $("#hv").value = heroV;
  $("#ho").innerHTML = `<div><dt>${t.hero.out}</dt><dd>${num(o.left, 0)}<small> ${t.hero.outUnit}</small></dd></div><div><dt>${t.hero.treated}</dt><dd>${num(o.through, -1)}<small> ${t.hero.treatedUnit}</small></dd></div>`;
  const m = o.left > 20 ? t.hero.hard : t.hero.soft; if ($("#hm").textContent !== m) $("#hm").textContent = m;
}
new IntersectionObserver((en) => { seen = en[en.length - 1].isIntersecting; }).observe($("#hero"));
let hold = 0;
setInterval(() => { if (!tour || !seen || document.hidden) return; if (heroV >= 116) { if (++hold > 14) { hold = 0; heroV = 0; } return; } heroV += 1; hero(); }, 110);

/* ---------- start ---------- */
function boot(d) {
  if (d && d.state) { for (const id of IDS) if (d.state[id]) Object.assign(state[id], d.state[id]); Object.assign(ans, d.ans || {}); goal = d.goal || goal; target = d.target || target; }
  if (d && d.lang) setLang(d.lang); else { let l = ""; try { l = localStorage.getItem("ix-lang"); } catch {} setLang(l); }
  show();
}
function show() { build(); $("#lang").value = LANG; $("#goal").value = goal; hero(); pickTarget(); for (const id of IDS) draw(id); for (const q in ans) mark(q[0], q.slice(1)); }
$("#lang").innerHTML = Object.entries(LANGN).map(([q, n]) => `<option value="${q}">${n}</option>`).join("");
$("#lang").addEventListener("change", (e) => {
  const at = $$("section[id]").filter((x) => x.getBoundingClientRect().top < 120).pop(), y = at?.getBoundingClientRect().top;
  setLang(e.target.value); try { localStorage.setItem("ix-lang", LANG); } catch {}
  show(); const again = at && document.getElementById(at.id); if (again) scrollBy({ top: again.getBoundingClientRect().top - y, behavior: "instant" });
});
const hot = self.claude?.hot; self.LAB = { FIG, M, DEF, IDS, state, draw, outOf, forFig, bookOf, VB, memo }; hot?.snapshot?.(() => ({ state, ans, goal, target, lang: LANG }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
let rw; new ResizeObserver(() => { clearTimeout(rw); rw = setTimeout(() => { for (const id of ["run", "bypass"]) draw(id); }, 120); }).observe($("#main"));
