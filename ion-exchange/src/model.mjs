/* Pure model: book inputs in, every output out. No drawing here. All concentrations are mg/L as CaCO3 unless a name says otherwise. */
export const GPG = 17.12;      // mg/L in one grain per gallon (book, p. 44)
export const KGR_LB = 7;       // kilograins in a pound (book, p. 44)
export const LBGAL = 8.34;     // pounds in a gallon of water
export const EW = { Ca: 20, Mg: 12, Na: 23, K: 39, SO4: 48, Cl: 35.5, CO3: 30, HCO3: 61 };
export const asC = (ion, mgL) => mgL * 50 / EW[ion];
const cap0 = (x) => Math.max(0, x);
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);

/* Table 1.1: alkalinity forms from the P and MO titrations */
export function alkalinity(P, MO) {
  P = Math.min(P, MO);
  if (P <= MO / 2) return { OH: 0, CO3: 2 * P, HCO3: MO - 2 * P };
  return { OH: 2 * P - MO, CO3: 2 * (MO - P), HCO3: 0 };
}
/* Pair two ordered lists along one scale: the "hypothetical compounds" */
export function pairs(cat, an) {
  const out = [], C = Object.entries(cat).map((e) => [...e]), A = Object.entries(an).map((e) => [...e]);
  let i = 0, j = 0;
  while (i < C.length && j < A.length) {
    const q = Math.min(C[i][1], A[j][1]);
    if (q > 0.5) out.push([C[i][0], A[j][0], q]);
    C[i][1] -= q; A[j][1] -= q;
    if (C[i][1] <= 1e-9) i++;
    if (j < A.length && A[j][1] <= 1e-9) j++;
  }
  return out;
}

export const M = {};

M.bars = ({ Ca, Mg, Na, K, SO4, Cl, P, MO }) => {
  const cat = { Ca: asC("Ca", Ca), Mg: asC("Mg", Mg), Na: asC("Na", Na), K: asC("K", K) };
  const a = alkalinity(P, MO);
  const an = { OH: a.OH, HCO3: a.HCO3, CO3: a.CO3, SO4: asC("SO4", SO4), Cl: asC("Cl", Cl) };
  const C = sum(cat), A = sum(an), TH = cat.Ca + cat.Mg, alk = Math.max(MO, P);
  return { cat, an, C, A, TH, CH: Math.min(TH, MO), NCH: cap0(TH - MO), alk, gap: C + A ? 100 * (C - A) / ((C + A) / 2) : 0, pairs: pairs(cat, an) };
};

M.lime = ({ Q, CO2, Ca, Mg, alk, polish }) => {
  const ca = asC("Ca", Ca), mg = asC("Mg", Mg);
  const CaCH = Math.min(ca, alk), MgCH = Math.min(mg, alk - CaCH), CaN = ca - CaCH, MgN = mg - MgCH, NaB = cap0(alk - ca - mg);
  const co2 = CO2 * 50 / 22;
  const lime = [co2, CaCH, 2 * MgCH + NaB, MgN, polish ? 50 : 0].map((x) => x * 37 / 50);
  const soda = [CaN + MgN, polish ? 50 : 0, polish ? 47 : 0].map((x) => x * 53 / 50);
  const sl = [co2, 2 * CaCH, 2 * MgCH + NaB, 0.58 * MgCH, 0.58 * MgN, CaN + MgN];
  const L = lime.reduce((a, b) => a + b), A = soda.reduce((a, b) => a + b), S = sl.reduce((a, b) => a + b);
  const day = Q * LBGAL;
  return { ca, mg, CaCH, MgCH, CaN, MgN, NaB, lime, soda, L, A, S, limeDay: L * day, sodaDay: A * day, sludgeDay: S * day, wetTons: S * day / 0.03 / 2000, left: polish ? 24 : 68, TH: ca + mg };
};

/* Table 3.4, Dowex cation resin. Index 0,1,2 = 4%, 8%, 16% DVB */
export const SEL = { H: [1.32, 1.27, 1.47], Na: [1.58, 1.98, 2.37], K: [2.27, 2.9, 4.5], Ag: [4.73, 8.51, 22.9], Mg: [2.95, 3.29, 3.51], Ca: [4.15, 5.16, 7.27], Pb: [6.56, 9.91, 18], Ba: [7.47, 11.5, 20.8] };
export const QR = 2.1;         // resin capacity, eq/L (book, p. 103)
M.pick = ({ x, Ag, Ca, conc }) => {
  const N = conc / 50000;      // eq/L
  const s = Ag + Ca > 100 ? 100 / (Ag + Ca) : 1;
  const xAg = Ag * s / 100, xCa = Ca * s / 100, xNa = cap0(1 - xAg - xCa);
  const kAg = SEL.Ag[x], kCa = SEL.Ca[x], kNa = SEL.Na[x];
  const b = kAg * xAg + kNa * xNa, a = kCa * xCa * QR / N;      // a t^2 + b t = 1
  const t = a < 1e-12 ? 1 / b : (2) / (b + Math.sqrt(b * b + 4 * a));
  return { xAg, xCa, xNa, yAg: kAg * xAg * t, yCa: a * t * t, yNa: kNa * xNa * t, kAg, kCa, kNa, delta: Math.abs(kAg - kCa), a, b, t };
};

M.run = ({ Ca, Mg, Na, vol, cap, salt, rw, v }) => {
  const ca = asC("Ca", Ca), mg = asC("Mg", Mg), na = asC("Na", Na), TH = ca + mg, gpg = TH / GPG, tot = TH + na;
  const alk = Math.min(240, tot), so4 = cap0(tot - alk);
  const kgr = cap * vol, gal = kgr * 1000 / gpg, w = rw / 100, wGal = gal * w, lb = salt * vol, lbC = lb * 50 / 58.5;
  const Cl = lbC / (LBGAL * wGal / 1e6);
  const wCa = ca / w + ca, wMg = mg / w + mg, wNa = Cl - TH / w + na;
  const f = v / 100, c = TH / (1 + Math.exp(-(f - 1.045) / 0.013));
  return { ca, mg, na, TH, gpg, tot, alk, so4, kgr, gal, w, wGal, lb, lbC, Cl, wCa, wMg, wNa, wTot: wCa + wMg + wNa, through: gal * f, left: c, f, used: 100 * kgr / (lbC * KGR_LB) };
};

/* Table 3.8, sodium cycle: capacity for 5, 15, 25 lb NaCl/ft3. Exact at those three points, a smooth curve between. */
export const capOf = (d) => { const u = (d - 5) / 10; return 17.8 + 11.5 * u - 3.4 * u * (u - 1); };
M.bypass = ({ Q, TH, goal, salt, rw }) => {
  const g = TH / GPG, t = cap0(1 - goal / g), treat = Q * t, by = Q - treat, cap = capOf(salt), eff = salt / cap;
  const kgr = treat * 1000 * g, lb = kgr * eff, w = rw / 100 * Q, hardLb = treat * TH * LBGAL, lbC = lb * 50 / 58.45;
  const wH = hardLb / (w * LBGAL) + TH, wCl = lbC / (w * LBGAL) + 60, wNa = (lbC - hardLb) / (w * LBGAL) + 50;
  const usedLb = kgr / KGR_LB * 58.45 / 50;
  return { g, treat, by, cap, eff, kgr, lb, w, hardLb, lbC, wH, wCl, wNa, used: lb ? 100 * usedLb / lb : 0, usedLb, resin: kgr / cap };
};

/* Problem 8: 100 thousand gal/day split over four paths into an open tank */
export const RAW8 = { Ca: 200, Mg: 150, Na: 100, K: 50, HCO3: 270, SO4: 110, Cl: 120 };
M.blend = ({ by, na, h }) => {
  const s = by + na + h > 100 ? 100 / (by + na + h) : 1;
  const B = by * s / 100, N = na * s / 100, H = h * s / 100, D = cap0(1 - B - N - H), R = RAW8;
  const cat = { Ca: R.Ca * B, Mg: R.Mg * B, Na: R.Na * B + (R.Na + R.Ca + R.Mg) * N, K: R.K * (B + N) };
  const acid = 500 * H, hco3 = R.HCO3 * (B + N + H), alk = hco3 - acid;
  const an = { HCO3: cap0(alk), SO4: R.SO4 * (B + N + H), Cl: R.Cl * (B + N + H) };
  if (alk < 0) cat.H = -alk;
  return { B: B * 100, N: N * 100, H: H * 100, D: D * 100, over: s < 1, cat, an, TH: cat.Ca + cat.Mg, alk, SO4: an.SO4, TDS: sum(an), co2: Math.min(hco3, acid) };
};
export const GOALS = {
  s1: { TH: 30, alk: 40 },
  s2: { TH: 0, alk: 70, SO4: 60 },
};
export const meets = (o, g) => ({ TH: Math.abs(o.TH - g.TH) <= 2, alk: Math.abs(o.alk - g.alk) <= 2, SO4: g.SO4 == null || Math.abs(o.SO4 - g.SO4) <= 2 });

M.regen = ({ tds, vc, va, acid, base, str }) => {
  const c = tds * 50 / 58.5, g = c / GPG, catK = vc * 16, anK = va * 14, rGal = 60 * va, rK = rGal * g / 1000;
  const run = Math.min(anK, cap0(catK - rK)), gal = run * 1000 / g, catUsed = run + rK;
  const aLb = catUsed * acid * str / 100, bLb = run * base;
  const aK = aLb * 50 / 49 * KGR_LB, bK = bLb * 50 / 40 * KGR_LB;
  const aLeft = aK - catUsed, bLeft = bK - run - rK, net = aLeft - bLeft;
  const wGal = aLb / (0.08 * LBGAL) + bLb / (0.04 * LBGAL) + rGal;
  return { c, g, catK, anK, rGal, rK, run, gal, catUsed, aLb, bLb, aMin: catUsed / KGR_LB * 49 / 50, bMin: run / KGR_LB * 40 / 50, aK, bK, aLeft, bLeft, net, wGal, mgL: net * 1000 / wGal * GPG, limit: anK <= catK - rK ? "an" : "cat" };
};
export const theory7 = () => ({ acid: 18 * 12 * 98 / 100 / 7, base: 17 * 10 * 80 / 100 / 7 });

export const BVMIN = 1 / 7.4805;      // 1 gpm/ft3 in bed volumes per minute
M.lab = ({ mL, id, q, plant, depth }) => {
  const area = Math.PI * (id / 10) ** 2 / 4, cm = mL / area, ft = cm / 30.48, bv = q * BVMIN;
  const res = plant / q, aP = res / depth, dP = Math.sqrt(4 * aP / Math.PI);
  return { area, cm, ft, bv, mLmin: mL * bv, ebct: 1 / bv, lin: q * ft, res, aP, dP, linP: q * depth };
};

export const SIZES = [18, 24, 30, 36, 42, 48, 54, 60, 66, 72, 84, 96, 108, 120, 132, 144, 168, 192];
export const areaIn = (d) => Math.PI * (d / 12) ** 2 / 4;
export const tankFor = (a) => SIZES.find((d) => areaIn(d) >= a - 1e-9) || SIZES[SIZES.length - 1];
M.plant = ({ Q, tds, cc, ca, rinse, load }) => {
  const gal = Q * 1000, g = tds / GPG, kgr = g * gal / 1000, va = kgr / ca, vc0 = kgr / cc, rGal = va * rinse, xK = rGal * g / 1000, vx = xK / cc, vc = vc0 + vx;
  const gpm = (gal + rGal) / 2 / 1440, need = gpm / load, d = tankFor(need), A = areaIn(d);
  return { g, kgr, va, vc0, rGal, xK, vx, vc, gpm, need, d, A, zc: vc / 3 / A, za: va / 3 / A, over: need > areaIn(192), actual: gpm / A };
};

M.vessel = ({ q, load, cap, depth, sl, exp }) => {
  const g = load / GPG, kgr = g * q * 1440 / 1000, chem = kgr / cap, aChem = chem / depth, slChem = q / aChem;
  const aHyd = q / sl, need = Math.max(aHyd, aChem), dMin = Math.sqrt(4 * need / Math.PI) * 12, d = Math.max(12, Math.ceil(dMin / 6 - 1e-9) * 6), A = areaIn(d);
  const vol = depth * A, sv = q / vol, slA = q / A, ht = depth * (1 + exp / 100) + 0.5, days = vol * cap / kgr, salt = 15 * vol, brine = salt / 0.897;
  return { g, kgr, chem, aChem, slChem, dChem: Math.sqrt(4 * aChem / Math.PI), aHyd, need, dMin, d, A, vol, sv, sl: slA, ht, days, salt, brine, brineGpm: brine / 30, gov: aHyd >= aChem ? "hyd" : "chem" };
};

/* Demineralizer trains. Efficiencies are mid-range of the book's: strong acid 25-45% (p. 31), strong base 18-33% (p. 34), weak base about 90% (p. 35). */
export const EFF = { SA: 0.35, SB: 0.25, WB: 0.9 };
export const TRAINS = { "sa-wb": ["SA", "WB"], "sa-wb-d": ["SA", "WB", "D"], "sa-sb": ["SA", "SB"], "sa-d-sb": ["SA", "D", "SB"], "sa-wb-d-sb": ["SA", "WB", "D", "SB"] };
export const CO2LEFT = 5;      // mg/L as CO2 after a degassifier: an assumption, not a book value
M.train = ({ t, alk, fma, si, gpm }) => {
  const seq = TRAINS[t], tds = alk + fma, day = gpm * 1440 / 1e6 * LBGAL;
  let f = fma, c = alk, s = si * 50 / 60, wb = 0, sb = 0; const steps = [{ u: "raw", f, c, s, h: 0 }];
  for (const u of seq) {
    if (u === "WB") { wb += f; f = 0; }
    if (u === "D") c = Math.min(c, CO2LEFT * 50 / 44);
    if (u === "SB") { sb += f + c + s; f = 0; c = 0; s = 0; }
    steps.push({ u, f, c, s });
  }
  const acid = tds * 49 / 50 / EFF.SA * day, nWB = wb * 40 / 50 / EFF.WB * day, nSB = sb * 40 / 50 / EFF.SB * day;
  return { seq, tds, steps, wb, sb, acid, nWB, nSB, naoh: nWB + nSB, co2: c * 44 / 50, sio2: s * 60 / 50, strip: alk > 100 && gpm > 100 ? "yes" : alk < 50 || gpm <= 100 ? "no" : "maybe" };
};

/* Added check for the p. 106-107 blend */
export const acidBlend = (acidity) => 10000 * (260 - acidity) / 500;
