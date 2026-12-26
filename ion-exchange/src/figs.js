/* Figures. Built on the anatomy isometric kit (k) and its lathe (G). Each one takes inputs s, outputs o and lit(name). */
const W = 760, HH = 430;
const memo = new Map(), once = (key, make) => { if (!memo.has(key)) memo.set(key, make()); return memo.get(key); };
const rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const VB = /*VB*/{"bars": [8, 22, 745, 344], "lime": [85, 26, 591, 395], "pick": [143, 92, 474, 333], "run": [113, 61, 533, 405], "bypass": [91, 8, 579, 415], "blend": [59, 18, 643, 407], "regen": [59, 22, 641, 404], "lab": [114, 31, 532, 435], "plant": [58, -1, 645, 426], "vessel": [114, 46, 533, 399], "train": [67, 25, 626, 401]}/*VB*/;
const n1 = (v) => Math.round(v * 10) / 10;

function stage(id, ext, { az = 60, el = 27, pad = 30, H = HH } = {}) {
  const pts = []; for (const x of ext[0]) for (const y of ext[1]) for (const z of ext[2]) pts.push([x, y, z]);
  const P = k.fitProjection(pts, W, H, { pad, azimuth: az, elevation: el });
  const u = G.scaleOf(P), at = (p) => k.iso(p, P), S = k.solidSvg, L = k.lineSvg, D = k.dotsSvg;
  const labels = [];
  const F = { P, u, at, S, L, D, id, H, labels };
  F.tag = (p, text, cls = "") => { const [x, y] = at(p); const [vx, vy, vw, vh] = VB[id] || [0, 0, W, H]; labels.push([100 * (x - vx) / vw, 100 * (y - vy) / vh, text, cls]); };
  F.tint = (c, body, extra = "") => `<g class="tint" style="--c:var(--${c})"${extra}>${body}</g>`;
  F.cyl = (x, y, r, z, h, o = {}) => h < 0.15 ? "" : S(k.cylinder(x, y, r, z, h, P, o.steps || 44, o.bevel || 0), { tone: "mid", crease: "faint", ...o });
  F.box = (x, y, w, d, z, h, o = {}) => h < 0.05 || w < 0.05 ? "" : S(k.slabOf({ x, y, w, d, r: o.r ?? 1.5 }, z, h, P, 4, o.bevel || 0), { tone: "mid", crease: "faint", ...o });
  F.plate = (x, y, w, d, t = 8) => once(id + "plate" + [x, y, w, d], () => {
    const p = { x, y, w, d, r: 6 }, out = [`<path class="iso-halo" d="${k.haloOf(p, -t - 5, t, P)}"/>`];
    for (const [a, b] of k.corners(p, 14).sort((m, n) => k.depthOf([...m, 0], P) - k.depthOf([...n, 0], P))) out.push(F.cyl(a, b, 6, -t - 5, 1.4, { tone: "lo" }), F.cyl(a, b, 4.6, -t - 3.6, 3.6));
    out.push(S(k.slabOf(p, -t, t, P, 8, 1.2), { tone: "mid" }), L(k.planOutline(k.insetPlan(p, 4), 0, P), { tone: "lo" }));
    const sc = k.corners(p, 8); out.push(L(sc.map(([a, b]) => k.ring(a, b, 1.8, 0, P, 14)).join(""), { tone: "lo" }), D(sc.map(([a, b]) => at([a, b, 0])), { size: 0.7 }));
    const strip = { x: x + 18, y: y + d - 13, w: w - 90, d: 5.5, r: 0.8 }; out.push(F.box(strip.x, strip.y, strip.w, strip.d, 0, 0.6, { tone: "lo", r: 0.8 }));
    const t2 = k.topTicks(strip.x + 3, strip.x + strip.w - 3, 5, 5, strip.y + 0.6, 0.6, [1.8, 3.2], P); out.push(L(t2.minor), L(t2.major, { tone: "mid" }));
    const lp = { x: x + w - 60, y: y + d - 17, w: 42, d: 11, r: 1 }; out.push(F.box(lp.x, lp.y, lp.w, lp.d, 0, 0.8, { tone: "lo", r: 1 }), L(k.planOutline(k.insetPlan(lp, 1.4), 0.8, P), { tone: "faint" }));
    for (const [i, q] of [28, 20, 24].entries()) out.push(L(k.lineOnTop([lp.x + 6, lp.y + 3 + i * 2.5], [lp.x + 6 + q, lp.y + 3 + i * 2.5], 0.8, P), { free: true }));
    return out.join("");
  });
  /* pipe: a filleted centreline stroked in layers, so bends stay smooth */
  F.pipe = (pts, r = 3.2, { c = "water", flow = true, lit = false, off = false } = {}) => {
    const line = G.fillet(pts, r * 2.4, 6), d = k.pathOf(line.map(at)), w = r * 2 * u;
    const st = (cls, ww, x = "") => `<path class="pp ${cls}" d="${d}" style="stroke-width:${n1(ww)}${x}"/>`;
    return st("pe" + (lit ? " lit" : ""), w + (lit ? 3 : 1.3)) + st("pb", w) + (off ? "" : st("pc", w * 0.6, `;stroke:var(--${c})`)) + (flow && !off ? st("pf", w * 0.22) : "") + st("ps", w * 0.14, ";translate:0 " + n1(-w * 0.3) + "px");
  };
  F.flange = (x, y, z, r = 5.4) => F.cyl(x, y, r, z, 1.8, { steps: 24 }) + D([0.6, 1.4, 2.2, 3, 3.8, 4.6, 5.4, 6.2].map((a) => at([x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74, z + 1.8])), { size: 0.55 });
  F.beads = (x, y, r, z, h, seed = 1) => {
    if (h < 2) return ""; const [vx, vy] = k.towardViewer(P), a0 = Math.atan2(vy, vx); let d = "";
    const n = Math.min(230, Math.round(r * h / 11)); for (let i = 0; i < n; i++) { const a = a0 + (rnd(i * 3.7 + seed) - 0.5) * 2.75, p = at([x + r * Math.cos(a), y + r * Math.sin(a), z + 1 + rnd(i * 9.1 + seed) * (h - 2)]); d += `M${n1(p[0])} ${n1(p[1])}h0`; }
    return `<path class="bd" d="${d}"/>`;
  };
  /* glass pressure vessel on legs. layers run bottom to top: [colour, height, beads?] */
  F.vessel = (x, y, r, z, h, layers, { lit = false, dim = false, id: vid = "", nozzle = true } = {}) => {
    const key = id + "v" + [x, y, r, z, h, lit];
    const back = once(key + "b", () => {
      let o = ""; const legs = [0.6, 2.2, 3.8, 5.4].map((a) => [x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78]).sort((a, b) => k.depthOf([...a, 0], P) - k.depthOf([...b, 0], P));
      for (const [a, b] of legs) o += F.cyl(a, b, 3.6, 0, 1.2, { steps: 18 }) + F.cyl(a, b, 1.7, 1.2, z - 1.2, { steps: 14, crease: "none" });
      const fr = G.frameAlong([x, y, z - r * 0.36], [0, 0, 1]);
      o += S(G.solidOf([[0, r * 0.2], [r * 0.03, r * 0.42, 1], [r * 0.12, r * 0.76, 1], [r * 0.24, r * 0.94, 1], [r * 0.36, r, 1]], fr, P, { steps: 40 }), { tone: "mid" });
      return o + F.cyl(x, y, r + 1.8, z, 2.6, { lit });
    });
    let o = back, zz = z + 2.6, ri = r - 0.8;
    for (const [c, hh, bead] of layers) { if (hh > 0.2) o += F.tint(c, F.cyl(x, y, ri, zz, hh, { crease: "lo" }) + (bead ? F.beads(x, y, ri, zz, hh, zz + x) : "")); zz += Math.max(0, hh); }
    const top = z + h, rest = top - zz; if (rest > 0.3) o += `<g opacity=".5">${F.tint("water", F.cyl(x, y, ri, zz, rest, { crease: "none", tone: "faint" }))}</g>`;
    return o + once(key + "f", () => {
      const g = k.cylinder(x, y, r, z + 2.6, h - 2.6, P, 44), [vx, vy] = k.towardViewer(P), a0 = Math.atan2(vy, vx); let q = `<path class="gl" d="${g.outline}"/>`;
      for (const [da, w] of [[0.85, 4], [0.62, 1.4]]) { const a = a0 + da, e = [x + r * 0.98 * Math.cos(a), y + r * 0.98 * Math.sin(a)]; q += `<path class="sh" style="stroke-width:${w}" d="${k.segment([...e, z + 6], [...e, top - 4], P)}"/>`; }
      q += L(k.sideArc(x, y, r, z + h * 0.5, P, 30), { tone: "lo" }) + F.cyl(x, y, r + 1.8, top, 2.6, { lit });
      const bolts = []; for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; bolts.push(at([x + (r + 0.6) * Math.cos(a), y + (r + 0.6) * Math.sin(a), top + 2.6])); } q += D(bolts, { size: 0.6 });
      const fr = G.frameAlong([x, y, top + 2.6], [0, 0, 1]);
      q += S(G.solidOf([[0, r, 1], [r * 0.14, r * 0.93, 1], [r * 0.26, r * 0.74, 1], [r * 0.34, r * 0.42, 1], [r * 0.36, r * 0.14, 1]], fr, P, { steps: 40 }), { tone: "mid" });
      if (nozzle) q += F.cyl(x, y, 3.6, top + 2.6 + r * 0.33, 4, { steps: 20 }) + F.flange(x, y, top + 6.2 + r * 0.33);
      return q;
    });
  };
  F.top = (r, z, h) => z + h + 8 + r * 0.33;
  /* open glass tank with contents */
  F.tank = (x, y, w, d, h, fill, c, { lit = false, extra = "" } = {}) => {
    const g = k.slabOf({ x, y, w, d, r: 3 }, 1, h, P, 5);
    return F.box(x - 3, y - 3, w + 6, d + 6, 0, 1.6, { r: 4 }) + F.tint(c, F.box(x + 1, y + 1, w - 2, d - 2, 1.6, Math.max(0.4, fill), { r: 2.4, crease: "lo", bevel: 0 })) + extra + `<path class="gl" d="${g.outline}"/>` + L(k.planOutline({ x, y, w, d, r: 3 }, h + 1, P, 5) + k.planOutline({ x: x + 1.4, y: y + 1.4, w: w - 2.8, d: d - 2.8, r: 2 }, h + 1, P, 5), { tone: lit ? "lit" : "mid" }) + (lit ? L(g.outline, { tone: "lit" }) : "");
  };
  F.drum = (x, y, r, h, fill, c, { lit = false } = {}) => F.cyl(x, y, r + 1, 0, 2, {}) + F.tint(c, F.cyl(x, y, r - 0.8, 2, Math.max(0.4, fill), { crease: "lo" })) + `<path class="gl" d="${k.cylinder(x, y, r, 2, h, P, 40).outline}"/>` + L([0.33, 0.66].map((q) => k.sideArc(x, y, r, 2 + h * q, P, 26)).join(""), { tone: "lo" }) + L(k.ring(x, y, r, h + 2, P, 44) + k.ring(x, y, r - 1.6, h + 2, P, 44), { tone: lit ? "lit" : "mid" }) + (lit ? L(k.cylinder(x, y, r, 2, h, P, 40).outline, { tone: "lit" }) : "");
  /* upright dial, facing +y. t runs 0..1 */
  F.dial = (x, y, z, r, t, { lit = false, mid = false, c = "ink" } = {}) => {
    const p = (a, q, dy = 0) => at([x + Math.cos(a) * q, y + 5 + dy, z + Math.sin(a) * q]), A = (v) => Math.PI * (1.2 - 1.4 * v);
    const body = once(id + "dial" + [x, y, z, r, lit, mid], () => {
      let o = F.cyl(x, y, 7, 0, 2.4, { steps: 24 }) + F.cyl(x, y, 2, 2.4, z - r - 2.4, { steps: 16, crease: "none" }) + F.cyl(x, y, 3.4, z - r - 5, 5, { steps: 18 });
      o += S(G.disc(-5, 5, r, G.frameAlong([x, y, z], [0, 1, 0]), P), { tone: "hi", lit }) + L(k.pathOf(Array.from({ length: 41 }, (_, i) => p(i * Math.PI / 20, r - 1.8)), true), { tone: "lo" });
      let mi = "", ma = ""; for (let i = 0; i <= 20; i++) { const a = A(i / 20), big = i % 5 === 0; const s = k.pathOf([p(a, r - 1.8), p(a, r - (big ? 6 : 4))]); if (big) ma += s; else mi += s; }
      return o + L(mi, { tone: "lo" }) + L(ma, { tone: "hi" }) + (mid ? `<path class="dl" style="stroke:var(--Ca)" d="${k.pathOf(Array.from({ length: 13 }, (_, i) => p(A(0.55 + i * 0.45 / 12), r - 3.4)))}"/><path class="dl" style="stroke:var(--Na)" d="${k.pathOf(Array.from({ length: 13 }, (_, i) => p(A(i * 0.45 / 12), r - 3.4)))}"/>` : "");
    });
    const a = A(Math.max(0, Math.min(1, t)));
    return body + `<path class="nd" data-free d="${k.pathOf([p(a + Math.PI, 3.4), p(a, r - 4.6)])}"/>` + D([p(0, 0)], { size: 1.8, tone: "hi" });
  };
  F.out = (body, label) => ({ svg: k.figureSvg({ width: W, height: H, label, body }).replace(/viewBox="[^"]*"/, `viewBox="${(VB[id] || [0, 0, W, H]).join(" ")}"`), labels: labels.splice(0) });
  return F;
}

const FIG = {};
const CORD = ["Ca", "Mg", "Na", "K", "H"], AORD = ["OH", "HCO3", "CO3", "SO4", "Cl"];
const nameOf = { Ca: "Ca", Mg: "Mg", Na: "Na", K: "K", H: "H", OH: "OH", HCO3: "HCO₃", CO3: "CO₃", SO4: "SO₄", Cl: "Cl", Ag: "Ag" };

FIG.bars = (s, o, lit) => {
  const F = once("Fbars", () => stage("bars", [[-18, 378], [-34, 74], [-13, 62]], { az: 64, pad: 14, H: 380 }));
  const Lx = 340 / Math.max(420, o.C, o.A), b = [F.plate(-18, -34, 396, 108)];
  b.push(once("barsrail", () => F.box(-6, -22, 364, 3, 0, 5) + F.box(-6, 9, 364, 4, 0, 5) + F.box(-6, 44, 364, 3, 0, 4) + F.box(-10, -24, 5, 74, 0, 46, { r: 1 }) + F.D([[-7.5, -16, 46], [-7.5, 11, 46], [-7.5, 42, 46]].map(F.at), { size: 0.8 })));
  const row = (list, tot, y, d, h) => { let x = -4; for (const [i, v] of list) { const w = v * Lx; if (w > 0.6) { b.push(F.tint(i, F.box(x, y, w - 0.8, d, 2, h, { r: Math.min(1.5, w / 3), bevel: w > 8 ? 0.8 : 0, lit: lit(i) }))); if (w > 16) b.push(F.D([[x + 5, y + 4, h + 2], [x + w - 6, y + 4, h + 2]].map(F.at), { size: 0.8, tone: "hi" })); if (w > 20) F.tag([x + w / 2, y + d / 2, h + 2], nameOf[i], "on"); } x += w; } return x; };
  const gate = (x, y, d, h) => b.push(F.box(x, y - 1, 3.5, d + 2, 0, h, { r: 0.8, lit: lit("gap"), tone: "hi" }), F.cyl(x + 1.8, y + d / 2, 2.6, h, 4, { steps: 20 }), F.L(k.knurl(x + 1.8, y + d / 2, 2.6, h, h + 4, 18, F.P)));
  gate(row(CORD.filter((i) => i in o.cat).map((i) => [i, o.cat[i]]), o.C, -18, 26, 40), -18, 26, 48);
  gate(row(AORD.filter((i) => i in o.an).map((i) => [i, o.an[i]]), o.A, 14, 28, 20), 14, 28, 27);
  F.tag([30, -30, 62], tr("Positive ions")); F.tag([48, 66, -4], tr("Negative ions"), "on");
  return F.out(b, tr("Two rows of blocks on a bench. The back row is the positive ions, the front row the negative ions; each block is as long as its concentration as calcium carbonate, and two gates mark where the rows end."));
};

FIG.lime = (s, o, lit) => {
  const F = once("Flime", () => stage("lime", [[-20, 330], [-50, 80], [-13, 128]], { az: 60, pad: 14 }));
  const b = [F.plate(-20, -50, 350, 130)];
  const hop = (x, y, v, max, c, on) => { const h = 58, f = Math.min(1, v / max) * (h - 2); return once("hop" + x, () => [[-15, -15], [15, -15], [-15, 15], [15, 15]].map(([a, d]) => F.cyl(x + a, y + d, 1.8, 0, 58, { steps: 12, crease: "none" }) + F.cyl(x + a, y + d, 3.4, 0, 1.4, { steps: 16 })).join("") + F.S(G.solidOf([[0, 4], [22, 19]], G.frameAlong([x, y, 34], [0, 0, 1]), F.P), { tone: "mid" })) + F.cyl(x, y, 21, 56, 2.4, { lit: on }) + F.tint(c, F.cyl(x, y, 19, 58.4, f, { crease: "lo" }) + F.beads(x, y, 19, 58.4, f, x)) + `<path class="gl" d="${k.cylinder(x, y, 20, 58.4, h, F.P, 40).outline}"/>` + F.L(k.ring(x, y, 20, 58.4 + h, F.P, 40) + k.ring(x, y, 18.4, 58.4 + h, F.P, 40), { tone: on ? "lit" : "mid" }); };
  b.push(hop(20, -18, o.L, 900, "lime", lit("L")), hop(86, -18, o.A, 520, "soda", lit("A")));
  b.push(F.pipe([[20, -18, 34], [20, -18, 27], [20, 28, 27]], 2.6, { c: "lime" }), F.pipe([[86, -18, 34], [86, -18, 27], [86, 28, 27]], 2.6, { c: "soda" }));
  b.push(F.tank(4, 26, 100, 34, 22, 17, "water"));
  b.push(F.cyl(54, 43, 4, 24, 12, { steps: 24 }), F.L(k.knurl(54, 43, 4, 24, 36, 26, F.P)), F.box(6, 40, 96, 5, 23, 1.6, { r: 0.8 }));
  b.push(F.pipe([[104, 43, 10], [150, 43, 10], [150, 43, 40], [176, 24, 40]], 3.4));
  const cx = 236, cy = 6, r = 60, sl = Math.max(1, Math.min(1, o.S / 1800) * 36);
  b.push(F.cyl(cx, cy, r + 3, 0, 3), F.tint("sludge", F.cyl(cx, cy, r - 1.4, 3, sl, { crease: "lo", lit: lit("S") }) + F.beads(cx, cy, r - 1.4, 3, sl, 5)), `<g opacity=".55">${F.tint("water", F.cyl(cx, cy, r - 1.4, 3 + sl, 52 - sl, { crease: "lo", tone: "faint" }))}</g>`);
  b.push(once("clar", () => `<path class="gl" d="${k.cylinder(cx, cy, r, 3, 56, F.P, 60).outline}"/>` + F.L(k.ring(cx, cy, r, 59, F.P, 60) + k.ring(cx, cy, r - 2.4, 59, F.P, 60), { tone: "hi" }) + F.L(k.sideArc(cx, cy, r, 30, F.P, 40), { tone: "lo" }) + F.box(cx - 64, cy - 5, 128, 10, 60, 2.4) + F.L([-3.4, 3.4].map((q) => k.lineOnTop([cx - 62, cy + q], [cx + 62, cy + q], 62.4, F.P)).join("")) + F.cyl(cx, cy, 8, 62.4, 5) + F.cyl(cx, cy, 5.4, 67.4, 12, { tone: "hi" }) + F.L(k.knurl(cx, cy, 5.4, 67.4, 79.4, 30, F.P)) + F.D([-50, -34, 34, 50].map((q) => F.at([cx + q, cy, 62.4])), { size: 0.8 })));
  b.push(F.pipe([[cx + 40, cy + 46, 46], [cx + 40, cy + 66, 46], [cx + 40, cy + 66, 6]], 3));
  F.tag([20, -18, 136], tr("Lime")); F.tag([86, -18, 136], tr("Soda ash")); F.tag([54, 62, 10], tr("Mixing tank"), "on"); F.tag([cx, cy, 100], tr("Settling tank")); F.tag([cx - 6, cy + 60, 12], tr("Sludge"), "on");
  return F.out(b, tr("Lime and soda ash hoppers feed a mixing tank, which flows to a round settling tank with a sludge layer on the bottom."));
};

FIG.pick = (s, o, lit) => {
  const F = once("Fpick", () => stage("pick", [[-120, 150], [-90, 90], [-13, 92]], { az: 48, el: 40, pad: 12 }));
  const b = [F.plate(-120, -90, 270, 180)], cx = -14, cy = -4, R = 80, z = 26, th = 12;
  b.push(once("yoke", () => [[-60, -40], [40, -48], [-60, 44], [40, 44]].map(([x, y]) => F.cyl(cx + x + 8, cy + y, 6, 0, 2, { steps: 20 }) + F.cyl(cx + x + 8, cy + y, 3.4, 2, z - 2, { steps: 16, crease: "none" })).join("") + F.tint("resin", F.cyl(cx, cy, R, z, th, { steps: 80, bevel: 1.4, crease: "lo" }))));
  const hex = once("hex", () => { const q = [], a = 23.4; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = a * (i + j / 2), y = a * j * 0.866; if (Math.hypot(x, y) < R - 10) q.push([cx + x, cy + y]); } return q; });
  const near = []; const rods = [1, 2, 4][s.x]; hex.forEach((p, i) => hex.forEach((q, j) => { if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 25) near.push([p, q]); }));
  b.push(F.L(near.filter((_, i) => (i * 7) % 4 < rods).map(([p, q]) => k.lineOnTop(p, q, z + th, F.P)).join(""), { tone: "hi", className: "xl" }));
  const n = hex.length, order = once("ord", () => hex.map((_, i) => [rnd(i * 5.3 + 2), i]).sort((a, b2) => a[0] - b2[0]).map((e) => e[1])), kind = [];
  const nAg = Math.round(o.yAg * n), nCa = Math.min(n - nAg, Math.round(o.yCa * n)); order.forEach((i, j) => kind[i] = j < nCa ? "Ca" : j < nCa + nAg ? "Ag" : "Na");
  const c0 = F.at([0, 0, 0]), ball = once("ball", () => F.S(G.sphereOf([0, 0, 0], 7.6, F.P, { steps: 32 }), { tone: "mid" }));
  hex.map((p, i) => [p, i]).sort((a, b2) => k.depthOf([...a[0], 0], F.P) - k.depthOf([...b2[0], 0], F.P)).forEach(([p, i]) => { const q = F.at([p[0], p[1], z + th + 5]); b.push(F.L(k.ring(p[0], p[1], 8.6, z + th, F.P, 24), { tone: "mid" }), F.tint(kind[i], `<g transform="translate(${n1(q[0] - c0[0])} ${n1(q[1] - c0[1])})">${ball}</g>`)); });
  const jx = 122, jy = 34, big = [["Na", o.xNa], ["Ag", o.xAg], ["Ca", o.xCa]]; let jz = 2;
  b.push(F.cyl(jx, jy, 23, 0, 2)); for (const [i, v] of big) { const h = v * 54; b.push(F.tint(i, F.cyl(jx, jy, 20, jz, h, { crease: "lo", lit: lit("x" + i) }))); jz += h; }
  b.push(`<path class="gl" d="${k.cylinder(jx, jy, 21, 2, 60, F.P, 40).outline}"/>`, F.L(k.ring(jx, jy, 21, 62, F.P, 40) + k.ring(jx, jy, 19.4, 62, F.P, 40), { tone: "hi" }));
  F.tag([jx, jy + 24, 4], tr("In the water"), "on"); F.tag([cx, cy + 80, 30], tr("On the resin"), "on");
  return F.out(b, tr`A slice of a resin bead with ${n} exchange sites, each holding a ball colored by the ion it caught, beside a jar banded by the mix of ions in the water.`);
};

const softLayers = (o, bed) => { const f = Math.min(1, o.f), h = bed * f, ca = o.TH ? h * o.ca / o.TH : 0; return [["resin", bed - h, 1], ["Mg", h - ca, 1], ["Ca", ca, 1]]; };
FIG.run = (s, o, lit) => {
  const F = once("Frun", () => stage("run", [[-34, 290], [-46, 72], [-13, 176]], { az: 58, pad: 10, H: 470 }));
  const bed = 40 + 32 * Math.min(1, (s.vol - 5) / 25), b = [F.plate(-34, -46, 324, 118)], vx = 100, vy = 4, r = 32, z = 26, h = 118;
  const br = Math.min(1, o.lb / 750) * 40;
  b.push(F.drum(6, -6, 24, 52, 6 + br, "brine", { lit: lit("lb") }), once("brt", () => F.cyl(6, -6, 3, 52, 10, { steps: 16 })));
  b.push(F.pipe([[6, -6, 60], [6, -6, 78], [44, -6, 78], [44, -6, 12], [vx, vy, 12], [vx, vy, z - 10]], 2.4, { c: "brine", flow: false }));
  b.push(F.flange(vx + 62, -36, 0, 7), F.pipe([[vx, vy, F.top(r, z, h)], [vx, vy, F.top(r, z, h) + 14], [vx + 62, -36, F.top(r, z, h) + 14], [vx + 62, -36, 1.8]], 3.4, { c: "hard", flow: o.f < 1.3 }));
  b.push(F.vessel(vx, vy, r, z, h, softLayers(o, bed + 20), { lit: lit("gal") }));
  const hardC = o.left > 0.5 * o.TH ? "hard" : "water";
  b.push(F.pipe([[vx, vy + 8, 14], [vx + 28, vy + 44, 14], [vx + 78, vy + 44, 14], [vx + 78, vy + 44, 24], [vx + 98, vy + 44, 24]], 3, { c: hardC }));
  b.push(F.tank(vx + 90, 10, 48, 48, 30, 5 + 23 * Math.min(1, o.f), hardC, { lit: lit("left") }));
  b.push(F.pipe([[vx + 138, 24, 5], [vx + 156, 24, 5], [vx + 164, -10, 5]], 1.1, { c: hardC, flow: false }));
  b.push(F.dial(vx + 164, -10, 78, 26, o.TH ? o.left / 600 : 0, { lit: lit("left") }));
  F.tag([6, 20, 6], tr("Salt tank"), "on"); F.tag([vx, vy + 34, z + 12], tr("Resin bed"), "on"); F.tag([vx + 164, -10, 114], tr("Hardness out"), "wr"); F.tag([vx + 114, 60, 10], tr("Treated water"), "on"); F.tag([vx + 98, -36, 150], tr("Hard water in"), "on");
  return F.out(b, tr("A glass softener vessel on legs. Calcium and magnesium fill the resin bed from the top down. A salt tank stands on the left, and a dial on the outlet reads the hardness leaving."));
};

FIG.bypass = (s, o, lit) => {
  const F = once("Fbyp", () => stage("byp", [[-34, 296], [-50, 76], [-13, 128]], { az: 60, pad: 12 }));
  const b = [F.plate(-34, -50, 330, 126)], vx = 70, vy = -4, r = 27, z = 22, h = 74, t = F.top(r, z, h), wr = (q) => 1.2 + 3.4 * Math.sqrt(q / 3);
  b.push(F.flange(-20, -34, 0, 7), F.pipe([[-20, -34, 1.8], [-20, -34, t + 12], [vx, vy, t + 12], [vx, vy, t]], wr(o.treat), { c: "hard", lit: lit("treat") }));
  b.push(F.vessel(vx, vy, r, z, h, [["resin", 24, 1], ["Mg", 10, 1], ["Ca", 16, 1]]));
  b.push(F.pipe([[vx, vy + 6, 12], [vx + 44, vy + 6, 12], [vx + 44, vy + 6, 34], [vx + 74, 14, 34]], wr(o.treat), { c: "water", lit: lit("treat") }));
  b.push(F.pipe([[-20, -31, 14], [-20, 48, 14], [vx + 74, 48, 14], [vx + 74, 48, 34], [vx + 86, 30, 34]], wr(o.by), { c: "hard", lit: lit("by"), off: o.by < 0.002 }));
  b.push(once("valve", () => F.cyl(20, 48, 7, 8, 13, { steps: 30, tone: "hi" }) + F.cyl(20, 48, 2, 21, 7, { steps: 12 }) + F.cyl(20, 48, 9, 28, 2.4, { steps: 34, tone: "hi" }) + F.L([0, 1, 2].map((i) => k.lineOnTop([20 - 9 * Math.cos(i * 1.05), 48 - 9 * Math.sin(i * 1.05)], [20 + 9 * Math.cos(i * 1.05), 48 + 9 * Math.sin(i * 1.05)], 30.4, F.P)).join(""), { tone: "mid" })));
  b.push(F.tank(vx + 72, -2, 50, 48, 28, 24, "mix", { lit: lit("goal") }));
  const bx = 246, by = 4, H = 92, a = Math.min(1, o.usedLb / 66000) * H, w = Math.min(1, (o.lb - o.usedLb) / 66000) * H;
  b.push(F.cyl(bx, by, 27, 0, 3), F.tint("Na", F.cyl(bx, by, 24, 3, a, { crease: "lo", lit: lit("lb") }) + F.beads(bx, by, 24, 3, a, 3)), F.tint("waste", F.cyl(bx, by, 24, 3 + a, w, { crease: "lo", lit: lit("lb") }) + F.beads(bx, by, 24, 3 + a, w, 9)));
  b.push(once("bin", () => `<path class="gl" d="${k.cylinder(bx, by, 25, 3, H + 4, F.P, 44).outline}"/>` + F.L(k.ring(bx, by, 25, H + 7, F.P, 44) + k.ring(bx, by, 23.2, H + 7, F.P, 44), { tone: "hi" }) + F.L([0.25, 0.5, 0.75].map((q) => k.sideArc(bx, by, 25, 3 + q * H, F.P, 28)).join(""), { tone: "lo" })));
  F.tag([vx, vy + 28, z + 10], tr("Softener"), "on"); F.tag([20, 62, -4], tr("Bypass valve"), "on"); F.tag([vx + 98, 50, 8], tr("Blend"), "on"); F.tag([bx, by, H + 24], tr("Salt per day")); if (w > 12) F.tag([bx, by + 24, 3 + a + w / 2], tr("wasted"), "on"); if (a > 10 && (w <= 12 || a + w > 62)) F.tag([bx, by + 24, 3 + a / 2], tr("used"), "on");
  return F.out(b, tr("Raw water splits between a softener and a bypass pipe with a valve, then joins again in a tank. A bin shows the salt used each day, split into the part that did the work and the part that was wasted."));
};

FIG.blend = (s, o, lit) => {
  const F = once("Fbl", () => stage("bl", [[-30, 330], [-64, 96], [-13, 116]], { az: 62, pad: 10 }));
  const b = [F.plate(-30, -64, 360, 160)], r = 21, z = 18, h = 56, T = F.top(r, z, h), hy = -44, head = T + 14, wr = (q) => 1.1 + 3 * Math.sqrt(q / 100), X = [6, 70, 134, 206, 268];
  b.push(F.flange(-24, hy, 0, 8), F.pipe([[-24, hy, 1.8], [-24, hy, head], [X[3] + 3, hy, head]], 4, { c: "hard" }));
  const down = (x, q, c, on) => F.pipe([[x, hy, head], [x, -8, head], [x, -8, T]], wr(q), { c, lit: on, off: q < 0.05 }), dump = (x, q, c, on) => F.pipe([[x, -2, 9], [x, 40, 9], [x, 40, 26], [x, 58, 26]], wr(q), { c, lit: on, off: q < 0.05 });
  const lay = (c) => [["resin", 14, 1], [c, 20, 1]];
  b.push(F.pipe([[X[0], hy, head], [X[0], -8, head], [X[0], -8, 9], [X[0], 40, 9], [X[0], 40, 26], [X[0], 58, 26]], wr(o.B), { c: "hard", lit: lit("B"), off: o.B < 0.05 }));
  b.push(down(X[1], o.N, "hard", lit("N")), F.vessel(X[1], -8, r, z, h, lay("Na")), dump(X[1], o.N, "water", lit("N")));
  b.push(down(X[2], o.H, "hard", lit("H")), F.vessel(X[2], -8, r, z, h, lay("H")), dump(X[2], o.H, "H", lit("H")));
  b.push(down(X[3], o.D, "hard", lit("D")), F.vessel(X[3], -8, r, z, h, lay("H")), F.pipe([[X[3], -2, 9], [X[3] + 31, 14, 9], [X[3] + 31, 14, T + 8], [X[4], -8, T + 8], [X[4], -8, T]], wr(o.D), { c: "H", lit: lit("D"), off: o.D < 0.05 }), F.vessel(X[4], -8, r, z, h, lay("OH")), dump(X[4], o.D, "pure", lit("D")));
  b.push(F.tank(-14, 52, 306, 32, 20, 15, "mix"));
  F.tag([X[0], -8, 52], tr("Bypass"), "on"); F.tag([X[1], 14, 38], "Na", "on"); F.tag([X[2], 14, 38], "H", "on"); F.tag([X[3], 14, 38], "H", "on"); F.tag([X[4], 14, 38], tr("then OH"), "on"); F.tag([140, 84, 6], tr("Open tank"), "on");
  return F.out(b, tr("One header feeds four paths: a bypass, a sodium cycle vessel, a hydrogen cycle vessel, and a hydrogen vessel followed by a hydroxide vessel. All four empty into one long open tank. Pipe width follows flow."));
};

FIG.regen = (s, o, lit) => {
  const F = once("Freg", () => stage("reg", [[-30, 352], [-50, 84], [-13, 122]], { az: 60, pad: 10 }));
  const b = [F.plate(-30, -50, 382, 134)], r = 25, z = 20, h = 72, T = F.top(r, z, h);
  const ac = Math.min(1, o.aLb / 300) * 46, bc = Math.min(1, o.bLb / 260) * 46, bed = (v) => 16 + v * 1.6;
  b.push(F.pipe([[12, -20, 40], [12, -20, T + 12], [78, -8, T + 12], [78, -8, T]], 2.4, { c: "acid", flow: true }), F.pipe([[222, -20, 40], [222, -20, T + 12], [156, -8, T + 12], [156, -8, T]], 2.4, { c: "caustic" }));
  b.push(F.drum(12, -20, 21, 50, ac + 1, "acid", { lit: lit("aLb") }), F.vessel(78, -8, r, z, h, [["resin", bed(s.vc), 1]], { lit: lit("run") }), F.vessel(156, -8, r, z, h, [["OH", bed(s.va), 1]], { lit: lit("run") }), F.drum(222, -20, 21, 50, bc + 1, "caustic", { lit: lit("bLb") }));
  b.push(F.pipe([[78, 0, 9], [78, 34, 9], [94, 48, 9]], 3, { c: "acid" }), F.pipe([[156, 0, 9], [156, 34, 9], [140, 48, 9]], 3, { c: "caustic" }));
  b.push(F.tank(66, 40, 104, 34, 22, 16, Math.abs(o.mgL) < 200 ? "water" : o.net > 0 ? "acid" : "caustic", { lit: lit("net") }));
  b.push(F.dial(312, -6, 70, 28, 0.5 + o.mgL / 8000, { lit: lit("net"), mid: true }));
  F.tag([0, 12, -4], tr("Acid"), "on"); F.tag([84, 18, 40], tr("Cation"), "on"); F.tag([156, 18, 40], tr("Anion"), "on"); F.tag([222, 2, 8], tr("Caustic"), "on"); F.tag([118, 74, 8], tr("Mixed waste"), "on"); F.tag([312, -6, 112], tr("Alkaline | Acid"));
  return F.out(b, tr("An acid drum and a caustic drum regenerate a cation bed and an anion bed. Both wastes run to one tank, and a center-zero dial shows whether the mix is acid or alkaline."));
};

FIG.lab = (s, o, lit) => {
  const F = once("Flab", () => stage("lab", [[-40, 270], [-56, 76], [-13, 170]], { az: 58, pad: 10, H: 470 }));
  const b = [F.plate(-40, -56, 310, 132)], x = 22, y = 0;
  b.push(once("stand", () => F.box(-22, -26, 74, 52, 0, 4, { r: 3, bevel: 0.8 }) + F.cyl(-10, -10, 2, 4, 158, { steps: 14, crease: "none" }) + F.cyl(-10, -10, 2.8, 162, 2, { steps: 14 }) + F.box(-12, -12, 34, 4, 122, 4, { r: 1 }) + F.box(-12, -12, 34, 4, 50, 4, { r: 1 })));
  const rr = 3 + s.id / 7, hh = Math.min(88, 8 + o.cm * 0.62);
  b.push(F.cyl(x, y, 16, 4, 1.2, {}), F.tint("water", F.cyl(x, y, 13, 5.2, 8 + 10 * Math.min(1, o.mLmin / 200), { crease: "lo", lit: lit("mLmin") })), `<path class="gl" d="${k.cylinder(x, y, 14, 5.2, 22, F.P, 30).outline}"/>`, F.L(k.ring(x, y, 14, 27.2, F.P, 30), { tone: "mid" }));
  b.push(F.cyl(x, y, 1.6, 24, 14, { steps: 12 }), F.cyl(x, y, rr + 1, 36, 5, { steps: 24 }), F.tint("resin", F.cyl(x, y, rr, 41, hh, { crease: "lo", lit: lit("cm") }) + F.beads(x, y, rr, 41, hh, 4)), `<g opacity=".5">${F.tint("water", F.cyl(x, y, rr, 41 + hh, Math.max(1, 96 - hh), { crease: "none" }))}</g>`, `<path class="gl" d="${k.cylinder(x, y, rr + 0.8, 41, 98, F.P, 30).outline}"/>`, F.cyl(x, y, rr + 1.6, 139, 4, { steps: 24 }), F.cyl(x, y, 1.6, 143, 7, { steps: 12 }));
  b.push(F.box(x - 17, y - 12, 4, 24, 122, 5, { r: 1 }), F.S(G.solidOf([[0, 2], [10, 14], [22, 15]], G.frameAlong([x, y, 149], [0, 0, 1]), F.P), { tone: "mid" }), F.tint("water", F.cyl(x, y, 13, 170.6, 0.4, {})));
  const R = Math.max(12, Math.min(50, o.dP * 5.6)), bz = Math.min(82, o ? s.depth * 9 : 0), vx = 172, vy = 6;
  b.push(F.vessel(vx, vy, n1(R), 22, 92, [["resin", bz, 1]], { lit: lit("res") }));
  F.tag([x + 46, y + 6, 96], tr("Lab column")); F.tag([x + 38, y, 172], tr("Test water")); F.tag([vx, vy + 40, 44], tr("Plant vessel"), "on"); F.tag([140, 60, -14], tr("Not to the same scale"), "on");
  return F.out(b, tr("A glass burette column on a lab stand, fed from a funnel above and draining to a beaker, beside the full-scale vessel it predicts."));
};

FIG.plant = (s, o, lit) => {
  const F = once("Fpl", () => stage("pl", [[-34, 312], [-74, 94], [-13, 104]], { az: 60, pad: 10 }));
  const b = [F.plate(-34, -74, 346, 168)], R = n1(Math.max(11, Math.min(33, 11 + (o.d - 18) * 0.2))), z = 20, h = 62, X = [10, 100, 190], T = F.top(R, z, h), dep = (v) => Math.min(h - 6, v * 5.2);
  const row = (y, c, v, key) => { b.push(F.flange(-24, y - 22, 0, 6), F.pipe([[-24, y - 22, 1.8], [-24, y - 22, T + 9], [X[2] + 2, y - 22, T + 9]], 3, { c: c === "resin" ? "hard" : "H" })); X.forEach((x, i) => { const on = i < 2; b.push(F.pipe([[x, y - 22, T + 9], [x, y, T + 9], [x, y, T]], 2.6, { c: c === "resin" ? "hard" : "H", off: !on, lit: on && lit("gpm") }), F.vessel(x, y, R, z, h, [[on ? c : "spent", dep(v), 1]], { lit: lit(key) })); }); };
  row(-30, "resin", o.zc, "vc"); row(48, "OH", o.za, "va");
  b.push(once("skid", () => F.box(240, -44, 40, 28, 0, 40, { r: 3, bevel: 1 }) + F.L(k.sideSeam({ x: 240, y: -44, w: 40, d: 28, r: 3 }, 28, F.P, 4), { tone: "lo" }) + F.D([0, 1, 2, 3].map((i) => F.at([246 + i * 6, -16, 33])), { size: 1.4 }) + F.cyl(260, 50, 13, 0, 30, { bevel: 0.8 }) + F.L(k.knurl(260, 50, 13, 0, 30, 50, F.P)) + F.cyl(260, 50, 5, 30, 8)));
  F.tag([X[0], -14, 40], tr("Cation"), "on"); F.tag([X[1], -14, 40], tr("Cation"), "on"); F.tag([X[0], 66, 40], tr("Anion"), "on"); F.tag([X[1], 66, 40], tr("Anion"), "on"); F.tag([X[2], -14, 40], tr("Resetting"), "on"); F.tag([X[2], 66, 40], tr("Resetting"), "on");
  return F.out(b, tr("Three cation vessels in a back row and three anion vessels in front. Two of each are on line while the third, marked resetting, regenerates. Resin depth and tank width follow the design."));
};

FIG.vessel = (s, o, lit) => {
  const F = once("Fve", () => stage("ve", [[-30, 270], [-56, 76], [-13, 150]], { az: 58, pad: 10, H: 450 }));
  const b = [F.plate(-30, -56, 300, 132)], sc = 13, rs = (d) => n1(Math.max(7, Math.min(48, d / 24 * sc))), bed = s.depth * sc, ex = bed * (1 + s.exp / 100);
  const mk = (x, y, d, on, lbl) => { const r = rs(d), hh = n1(Math.min(116, ex + 10)); b.push(F.vessel(x, y, r, 18, hh, [["steel", 0.5 * sc * 0.4, 0], ["resin", Math.min(bed, hh - 8), 1]], { lit: on })); const top = 18 + 2.6 + 2.6 + Math.min(ex, hh - 6); b.push(F.L(k.sideArc(x, y, r, top, F.P, 30), { tone: "lit", className: "xp", dashed: true })); return top; };
  const t1 = mk(26, 0, Math.sqrt(o.aChem * 4 / Math.PI) * 12, lit("chem"), 0), t2 = mk(142, 0, o.d, lit("vol"), 1);
  b.push(F.dial(238, 26, 58, 24, o.sl / 20, { lit: lit("sl") }));
  F.tag([26, 34, 4], tr("For chemistry only"), "on"); F.tag([142, 56, 4], tr("For both tests"), "on"); F.tag([238, 26, 92], tr("gpm/ft², 0 to 20"));
  return F.out(b, tr("Two vessels with the same bed depth. The narrow one holds just enough resin for one day of ions. The wide one also keeps the water slow enough. A dashed ring shows how high the bed rises in backwash."));
};

FIG.train = (s, o, lit) => {
  const F = once("Ftr", () => stage("tr", [[-30, 330], [-46, 72], [-13, 128]], { az: 62, pad: 10 }));
  const b = [F.plate(-30, -46, 360, 118)], n = o.seq.length, r = 24, z = 20, h = 62, T = F.top(r, z, h), gap = 74, x0 = 24;
  const col = { SA: "resin", WB: "WB", SB: "OH" }, nm = { SA: tr("Strong acid"), WB: tr("Weak base"), SB: tr("Strong base"), D: tr("Degassifier") };
  b.push(F.flange(-26, -30, 0, 6), F.pipe([[-26, -30, 1.8], [-26, -30, T + 12], [x0, 0, T + 12], [x0, 0, T]], 3, { c: "hard" }));
  o.seq.forEach((u, i) => {
    const x = x0 + i * gap;
    if (u === "D") { b.push(once("deg" + i, () => F.cyl(x, 0, 20, 0, 4) + F.tint("water", F.cyl(x, 0, 17, 4, 12, { crease: "lo" })) + F.cyl(x, 0, 17, 16, 74, { tone: "hi" }) + F.L([26, 36, 46, 56, 66, 76].map((q) => k.sideArc(x, 0, 17, q, F.P, 26)).join("")) + F.L(G.ribsOf(G.frameAlong([x, 0, 26], [0, 0, 1]), 0, 50, 17, 26, F.P), { tone: "faint" }) + F.cyl(x, 0, 19, 90, 4) + F.cyl(x, 0, 7, 94, 14, { tone: "hi" }) + F.cyl(x, 0, 9.4, 108, 2.4))); }
    else b.push(F.vessel(x, 0, r, z, h, [[col[u], 38, 1]], { lit: (u === "SB" && lit("nSB")) || (u === "WB" && lit("nWB")) || (u === "SA" && lit("acid")) }));
    const last = i === n - 1, zz = 9, xn = x + gap, inZ = o.seq[i + 1] === "D" ? 84 : T;
    if (!last) b.push(F.pipe([[x, 6, zz], [x + 37, 10, zz], [x + 37, 10, inZ + 12], [xn, 0, inZ + 12], [xn, 0, inZ + (o.seq[i + 1] === "D" ? 10 : 0)]], 2.8, { c: u === "SA" ? "H" : "water" }));
    else b.push(F.pipe([[x, 6, zz], [x, 58, zz], [300, 58, zz]], 2.8, { c: "water" }));
    F.tag([x, u === "D" ? 18 : 25, u === "D" ? 68 : 40], (u === "D" ? tr("Degas-<br>sifier") : nm[u].replace(" ", "<br>")), "on");
  });
  const lev = Math.min(1, o.naoh / Math.max(1, s.gpm * 26)) * 50; b.push(F.drum(306, -14, 20, 54, lev, "caustic", { lit: lit("naoh") })); F.tag([306, 8, 8], tr("Caustic"), "on");
  return F.out(b, tr("A demineralizer train: ") + o.seq.map((u) => nm[u].toLowerCase()).join(", ") + ". " + tr("A drum on the right shows the caustic it needs."));
};
