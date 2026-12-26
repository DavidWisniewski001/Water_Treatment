/* ===== Models: plain functions, inputs in, all outputs out. No drawing code here. ===== */
const M = {};

/* 1. Two-speed extraction curve (Bartlett & Bazzanella, p. 8-11) */
M.ORES = { oxide: { fast: 0.5, slow: 0.3 }, sulfide: { fast: 0.1, slow: 0.7 } };
M.extraction = (fast, slow, kf, ks, t) => {
  const a = fast * (1 - Math.pow(1 - kf, t)), b = slow * (1 - Math.pow(1 - ks, t));
  return { fast: a, slow: b, total: a + b, max: fast + slow };
};
M.daysTo = (fast, slow, kf, ks, goal) => {
  if (goal >= fast + slow) return Infinity;
  let lo = 0, hi = 1;
  while (M.extraction(fast, slow, kf, ks, hi).total < goal) { hi *= 2; if (hi > 1e6) return Infinity; }
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; M.extraction(fast, slow, kf, ks, m).total < goal ? lo = m : hi = m; }
  return hi;
};

/* 2. Heap built block by block: 20 rows x 20 blocks x 5 lifts (p. 8-13) */
M.HEAP = { tpd: 10000, grade: 0.01, area: 2080, lift: 6, density: 1.6, maxBlocks: 50, recovery: 0.9, days: 3000 };
M.HEAP.blockT = M.HEAP.area * M.HEAP.lift * M.HEAP.density;
M.phaseOf = (seq, row, lift) => {
  const g = Math.floor(row / 5);
  if (seq === 1) return lift * 4 + g;
  if (seq === 2) return g * 5 + lift;
  return Math.min(19, Math.max(0, [[0,0,0],[0,0,1],[1,1,2],[1,2,3],[2,3,4]][lift][Math.min(row, 2)] + Math.max(0, row - 2)));
};
M.buildOrder = (seq) => {
  const strips = [];
  for (let l = 0; l < 5; l++) for (let r = 0; r < 20; r++) strips.push({ row: r, lift: l, p: M.phaseOf(seq, r, l) });
  strips.sort((a, b) => a.p - b.p || a.lift - b.lift || a.row - b.row);
  return strips;
};
M.heapRun = ({ ore, seq, cycle, irrigation = 0.1667, kf = 0.1, ks = 0.01 }) => {
  const H = M.HEAP, D = H.days, perDay = H.tpd / H.blockT, cu = H.blockT * H.grade;
  const f0 = M.ORES[ore].fast * cu, s0 = M.ORES[ore].slow * cu;
  const order = M.buildOrder(seq), n = 2000;
  const fast = new Float64Array(n), slow = new Float64Array(n), col = new Int16Array(n);
  const cathode = new Float64Array(D + 1), flow = new Float64Array(D + 1), tenor = new Float64Array(D + 1), active = new Int16Array(D + 1);
  const stripLeft = [], colBlocks = Array.from({ length: 400 }, () => []);
  let recycled = 0, placed = 0, cum = 0;
  const cumul = new Float64Array(D + 1);
  for (let d = 1; d <= D; d++) {
    const now = Math.min(n, Math.floor(d * perDay));
    for (; placed < now; placed++) {
      const st = order[Math.floor(placed / 20)];
      col[placed] = st.row * 20 + (placed % 20); fast[placed] = f0; slow[placed] = s0; colBlocks[col[placed]].push(placed);
    }
    const on = Math.min(H.maxBlocks, Math.round(cycle * perDay), placed);
    let out = 0;
    for (let i = placed - on; i < placed; i++) for (const b of colBlocks[col[i]]) {
      const a = fast[b] * kf, c = slow[b] * ks; fast[b] -= a; slow[b] -= c; out += a + c;
    }
    const pls = out + recycled, q = on * H.area * irrigation * 60 * 24 / 1000;
    cathode[d] = pls * H.recovery; recycled = pls - cathode[d];
    flow[d] = q / 24; tenor[d] = q ? pls * 1000 / q : 0; active[d] = on; cum += cathode[d]; cumul[d] = cum;
    if (d % 10 === 0) {
      const s = new Float32Array(100);
      for (let i = 0; i < 100; i++) { let t = 0; if (placed > i * 20) { const m = Math.min(20, placed - i * 20); for (let j = 0; j < m; j++) t += fast[i * 20 + j] + slow[i * 20 + j]; s[i] = t / (m * (f0 + s0)); } else s[i] = -1; }
      stripLeft.push(s);
    }
  }
  const mean = (a, from, to) => { let t = 0; for (let i = from; i <= to; i++) t += a[i]; return t / (to - from + 1); };
  return { order, cathode, flow, tenor, active, cumul, stripLeft, perDay,
    early: mean(cathode, 1, 900), late: mean(cathode, 901, D), all: mean(cathode, 1, D),
    flowMean: mean(flow, 200, D), tenorEarly: mean(tenor, 200, 800), tenorMean: mean(tenor, 200, D) };
};

/* 3. Solvent extraction: 2 extraction stages + 1 strip (Spence & Soderstrom, p. 240-251) */
M.SX = { load: 0.5535, k: 4.11, ks: 75.3, pHref: 1.8 };
M.kExt = (pH) => M.SX.k * Math.pow(10, 2 * (pH - M.SX.pHref) * 0.5);
const bisect = (f, lo, hi) => { for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; f(m) > 0 ? lo = m : hi = m; } return (lo + hi) / 2; };
M.stageE = (xin, yin, oa, eff, L, k) => {           // aqueous in, organic in -> outs
  const hiT = Math.min(xin, (L - yin) * oa);
  if (hiT <= 0) return { x: xin, y: yin, xe: xin, ye: yin };
  const g = (T) => { const x = xin - T, y = yin + T / oa; return k * x * (L - y) ** 2 - y; };
  const Te = g(0) <= 0 ? 0 : bisect(g, 0, hiT), T = eff * Te;
  return { x: xin - T, y: yin + T / oa, xe: xin - Te, ye: yin + Te / oa };
};
M.stageS = (yin, cuIn, acid, oa, eff, L) => {       // loaded organic in, spent electrolyte in
  const g = (T) => { const y = yin - T, c = cuIn + T * oa, h = Math.max(1, acid - 1.54 * T * oa); return y / (L - y) ** 2 - M.SX.ks * c / (h * h); };
  const Te = g(0) <= 0 ? 0 : bisect(g, 0, yin), T = eff * Te;
  return { y: yin - T, cu: cuIn + T * oa, acid: acid - 1.54 * T * oa, ye: yin - Te };
};
M.sx = ({ pls = 2.5, oa = 1, vo = 10, pH = 1.8, se = 0.9, spent = 30, acid = 180, oas = 6.55, ses = 0.95, sp = false, flow = 500 }) => {
  const L = M.SX.load * vo, k = M.kExt(pH);
  let so = 1.5 * vo / 10, x1 = 1, r = {};
  const pass = (so) => {
    let y0 = so, ps = null;
    if (sp) { ps = M.stageE(pls, so, oa, se, L, k); y0 = ps.y; }
    const h = (x) => M.stageE(pls, M.stageE(x, y0, oa, se, L, k).y, oa, se, L, k).x - x;
    const xi = bisect(h, 0, pls), e2 = M.stageE(xi, y0, oa, se, L, k), e1 = M.stageE(pls, e2.y, oa, se, L, k);
    return { ps, xi, e2, e1, s: M.stageS(e1.y, spent, acid, oas, ses, L) };
  };
  so = bisect((s) => pass(s).s.y - s, 0, L * 0.999); r = pass(so);
  const org = flow * oa, cu = flow * (pls - r.e2.x) + (sp ? flow * (pls - r.ps.x) : 0);
  return { L, k, stripped: so, inter: r.xi, mid: r.e2.y, loaded: r.e1.y, raff: r.e2.x, raffP: sp ? r.ps.x : null, psOrg: sp ? r.ps.y : so,
    advance: r.s.cu, spentAcid: r.s.acid, org, elec: org / oas, cu, recovery: cu / (flow * pls * (sp ? 2 : 1)),
    acidOut: 1.54 * cu, transfer: r.e1.y - so, e1: r.e1, e2: r.e2, ps: r.ps };
};

/* 4. Limiting current and current efficiency (Hiskey, p. 173-174) */
M.F = 96485; M.CUM = 63.546;
M.Dcu = 450 * 3e-4 / (2 * 96485 * (45 / 63.546 * 1000));   // from the book's own 450 A/m2 at 45 g/L, 0.03 cm
M.plate = ({ cu = 45, film = 0.03, i = 300, fe = 2, days = 7 }) => {
  const ilim = 2 * M.F * M.Dcu * (cu / M.CUM * 1000) / (film / 100);
  const ife = 60 * (fe / 10) * (0.03 / film);
  const net = i - ife, cap = Math.min(net, ilim), ce = i > 0 ? cap / i : 0;
  const rate = cap * 86400 / (2 * M.F) * M.CUM / 1000;       // kg/m2/day
  return { ilim, ife, net, ce, rate, mass: rate * days, mm: rate * days / 8.96, ratio: i / ilim };
};

/* 5. Cell voltage and energy (Hiskey, p. 174, 180-182) */
const lerpT = (t, x) => { for (let j = 1; j < t.length; j++) if (x <= t[j][0]) { const [a, b] = [t[j - 1], t[j]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return t[t.length - 1][1]; };
M.ANODE = { lead: [[0, .60], [100, .675], [200, .70], [300, .71], [400, .70], [600, .72], [800, .73]], dsa: [[0, .20], [100, .30], [200, .34], [300, .35], [400, .35], [600, .36], [800, .375]] };
M.KAH = 63.546 / (2 * 96485) * 3600;                        // kg Cu per kAh
M.cell = ({ anode = "lead", i = 300, ce = 0.9, co = 100, price = 5 }) => {
  const rev = 0.91, over = lerpT(M.ANODE[anode], i) - (anode === "lead" ? 0.046 * Math.log10(co / 100) : 0), rest = 0.38 * i / 300;
  const V = rev + over + rest, kwh = V / (M.KAH * ce);
  return { rev, over, rest, V, kwh, kwht: kwh * 1000, cents: kwh * price };
};

/* 6. Bacteria in the heap (Brierley and Brierley, p. 17-26). Shapes between the book's points are interpolated. */
M.BUG = { meso: [[0, .02], [10, .2], [20, .6], [28, 1], [36, 1], [42, .3], [46, 0], [80, 0]], thermo: [[0, 0], [34, 0], [42, .7], [50, 1], [58, .9], [65, .15], [69, 0], [80, 0]],
  pH: [[0.6, 0], [0.9, .2], [1.3, 1], [2.3, 1], [2.7, .35], [3.2, 0]], salt: [[0, 1], [1.5, 1], [2.5, .75], [6, 0], [12, 0]], wet: [[0.03, .45], [0.09, 1], [0.15, 1], [0.2, .6], [0.3, .12]] };
M.bugs = ({ T = 30, pH = 1.8, salt = 0, u = 0.12, air = 0.4, alt = 0, lift = 6 }) => {
  const meso = lerpT(M.BUG.meso, T), thermo = lerpT(M.BUG.thermo, T), dens = Math.exp(-alt / 8000);
  const cu = lift * 1600 * 0.01 * 0.82, o2 = cu * 1.25 * 32 / 63.546 / 0.10, need = o2 / (0.21 * 1.31 * dens) / 4800;   // m3 air per h per m2 over 200 days
  const fT = Math.max(meso, thermo), fP = lerpT(M.BUG.pH, pH), fS = lerpT(M.BUG.salt, salt), fW = lerpT(M.BUG.wet, u), fO = Math.min(1, air / need);
  const act = fT * fP * fS * fW * fO;
  return { meso, thermo, fT, fP, fS, fW, fO, act, need, cu, o2, days: act > 0.02 ? 200 / act : Infinity, dens, weak: [["T", fT], ["pH", fP], ["salt", fS], ["u", fW], ["air", fO]].sort((x, y) => x[1] - y[1])[0] };
};

/* 7. Pressure oxidation (McElroy and Young, p. 32-38) */
M.pox = ({ s = 1, py = 0, price = 33 }) => {
  const q = s <= 0.2 ? 0.54 : 0.54 + 0.46 * (s - 0.2) / 0.8;                 // share of pyrite that reacts
  const mol = 1.25 + 3 * s + py * q * (0.75 + 3 * s), kg = mol * 32 / 63.546;
  const pct = 63.546 / (183.53 + py * 119.98), acid = (2 * s - 1 + py * q * 2 * s) * 98.08 / 63.546, sulfur = (2 * (1 - s) + py * q * 2 * (1 - s)) * 32.06 / 63.546;
  return { q, mol, kg, pct, acid, sulfur, lb: kg * price / 2204.6, conc: kg * pct * price };
};

/* 8. Settler (Spence and Soderstrom, p. 254-256; Chino data, p. 57-59) */
M.settle = ({ qo = 1250, qa = 1360, L = 24.4, W = 24.4, ho = 0.279, ha = 0.483, pdt = 51, aq = true }) => {
  const vo = qo / 60 / (W * ho), va = qa / 60 / (W * ha), t = pdt * (aq ? 1 : 1.25), vm = (qo + qa) / 60 / (W * (ho + ha));
  return { vo, va, to: L / vo, ta: L / va, t, reach: vm * t / 60 / L, vm, rate: (qo + qa) / (L * W) };
};

/* 9. Chloride ledger (Aroca, p. 286-289) */
M.K_AN = 17600 / 39;
M.wash = ({ ent = 1.062, pls = 50, eff = 64.6, bleed = 30, anode = 100 }) => {
  const inn = ent * pls * 1000, out = inn * eff / 100, left = inn - out, k = M.K_AN * anode / 100, c = left / (k + bleed);
  return { inn, out, left, gas: k * c, drain: bleed * c, c, ral: out / 130, org: inn / 8400, ppm: ent * 1.25 * 1e6 / 8400, sGas: k * c / inn, sBleed: bleed * c / inn };
};

/* 10. Payback (McElroy and Young, p. 38-39; Wallis and Chlumsky, p. 90-91) */
M.money = ({ price = 0.8, cost = 0.625, capex = 2480, size = 100, rate = 6 }) => {
  const m = price - cost, cap = capex * size / 1000, yr = m * 2204.6 * size / 1000, i = rate / 100;
  const simple = yr > 0 ? cap / yr : Infinity, n = yr <= cap * i ? Infinity : i === 0 ? simple : -Math.log(1 - cap * i / yr) / Math.log(1 + i);
  const need10 = i === 0 ? cap / 10 : cap * i / (1 - Math.pow(1 + i, -10));
  return { m, cap, yr, simple, n, be: cost + need10 / (2204.6 * size / 1000) };
};

/* 11. Whole plant (added): chains the models, with optional upsets for the shift game */
M.plant = ({ ore = "oxide", cycle = 100, vo = 10, oa = 1, i = 300, fe = 1.5, anode = "lead", up = {} }) => {
  const H = M.HEAP, e = M.extraction(M.ORES[ore].fast, M.ORES[ore].slow, .1, .01, cycle).total, g = H.grade * (up.grade || 1);
  const blocks = Math.min(H.maxBlocks, cycle * H.tpd / H.blockT), q = blocks * H.area * .1667 * 60 / 1000 + (up.rain || 0), leached = H.tpd * g * e;
  const add = leached * 1000 / (q * 24), se = up.se || 0.9, pH = up.pH || 1.8, v2 = vo * (up.vo || 1), base = { vo: v2, oa, se, pH, flow: q };
  let oas = 6.55;
  let pls = add; for (let j = 0; j < 40; j++) { const p2 = add + M.sx({ ...base, pls }).raff; if (Math.abs(p2 - pls) < 1e-4) { pls = p2; break; } pls = Math.min(p2, add + 12); }
  let s = M.sx({ ...base, pls }); for (let j = 0; j < 5; j++) { oas = Math.min(20, Math.max(1.5, 15 / s.transfer)); s = M.sx({ ...base, pls, oas }); }
  const f2 = fe + (up.fe || 0), p = M.plate({ cu: 45, i, fe: f2 }), c = M.cell({ anode, i, ce: Math.max(0.05, p.ce) }), cath = leached;
  return { e, q, pls, leached, raff: s.raff, rec: s.recovery, cath, area: cath * 1000 / Math.max(0.01, p.rate), ce: p.ce, ratio: p.ratio, V: c.V, kwht: c.kwht, MWh: c.kwht * cath / 1000, acid: cath * 1.54, sx: s, fe: f2 };
};
/* 12. Leak through a pad liner (pp. 140-142): Darcy flow through layers in series. kc: clay k = 10^-kc cm/s */
M.liner = ({ kc = 6, tc = 30, head = 0.6, mem = 0 }) => {
  const k = 10 ** -kc / 100, t = tc / 100, tm = mem ? 0.001 : 0, km = 2e-13, rc = t / k, rm = tm / km, v = (head + t + tm) / (rc + rm);
  const leak = v * 1e4 * 86400 * 1000; return { k, v, leak, rc, rm, cu: leak * 2.5 * 365 / 1000, eq: (rc + rm) * k, clay: (head + t) / rc * 8.64e11 };
};
/* 13. Site water balance (pp. 135-136, 150-152). 50 ha of pad, 1,040 m3/h applied, 300,000 m3 pond */
M.WET = (m) => 1 + 0.9 * Math.cos(2 * Math.PI * (m - 7) / 12);
M.water = ({ rain = 2000, cov = 0, tpd = 10000, moist = 2, drip = 0 }) => {
  const day = rain / 1000 * 5e5 * (1 - cov / 100) / 365, soak = tpd * (10 - moist) / 100, evap = 24960 * (drip ? 0.02 : 0.055), cap = 3e5, lv = [1e5]; let spill = 0, make = 0;
  for (let m = 1; m <= 12; m++) { let x = lv[m - 1] + (day * M.WET(m) - soak - evap) * 365 / 12; if (x > cap) { spill += x - cap; x = cap; } if (x < 0) { make -= x; x = 0; } lv.push(x); }
  return { day, soak, evap, net: day - soak - evap, spill, make, lv, cap, peak: Math.max(...lv) };
};
/* 14. Acid balance per tonne of ore (pp. 128-129, 138) */
M.acid = ({ grade = 1, rec = 80, gang = 20, bleed = 0.25, py = 0, min = 0, tpd = 10000 }) => {
  const cu = grade / 100 * rec / 100 * 1000, f = 98.08 / 63.546, mine = cu * f * (min ? 0.5 : 1), ew = cu * 1.54, bl = cu * bleed, pyr = py * 2 * 98.08 / 119.98, need = mine + gang, credit = ew + bl + pyr, buy = need - credit;
  return { cu, mine, gang, need, ew, bl, pyr, credit, buy, day: buy * tpd / 1000, per: buy / cu };
};
/* 15. Cyprus Miami sized from its data sheet (pp. 192-194) */
M.miami = ({ flow = 17500, pls = 2.77, raff = 0.15, cells = 220, amps = 50, ce = 90, ent = 60 }) => {
  const q = flow * 0.2271247, d = Math.max(0, pls - raff), kgh = q * d, t = kgh * 8.76, cap = cells * amps * 1.18576 * 8.76 * ce / 100;
  return { q, d, kgh, t, mm: t * 2204.62 / 1e6, cap, load: t / cap, eff: d / pls, need: t / (cells * 1.18576 * 8.76 * ce / 100), dens: amps * 1000 / (180 * 1.0606 * 1.0922), org: q * ent * 8760 / 1e6 };
};
/* 16. Electrorefining (pp. 171-172, 177-178). 0.3 V split 80% electrolyte, 5% contacts, 15% electrodes, taken at 240 A/m2 and 35 mm */
M.refine = ({ i = 240, gap = 35, ce = 95, days = 7, pcr = 0, ratio = 20 }) => {
  const ir = 0.24 * i / 240 * gap / 35, ct = 0.015 * i / 240, el = 0.045 * i / 240, V = ir + ct + el, f = pcr ? (ratio - 1) / (ratio + 1) : 1, c = ce / 100 * f;
  const rate = i * 1.18576 * 24 / 1000 * c, face = rate / 8.96, left = Math.max(0, 1 - 2 * face * days / 50);
  return { ir, ct, el, V, f, c, rate, face, kwht: V / (1.18576 * c) * 1000, left, life: 25 / face, mm: Math.min(face * days, 25), ew: 2 / (1.18576 * 0.9) * 1000 };
};
if (typeof module !== "undefined") module.exports = M;
