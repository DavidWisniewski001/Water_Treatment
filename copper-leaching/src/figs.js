/* ===== Figures. Each takes a state and returns the solids, painted back to front. ===== */
const F = {};
const mixc = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return `color-mix(in oklab, var(${b}) ${(t * 100).toFixed(0)}%, var(${a}))`; };
const aqC = (g, max = 6) => mixc("--aq0", "--aq1", Math.pow(Math.min(1, g / max), 0.7));
const orgC = (share) => mixc("--org0", "--org1", share);
const oreC = (left) => mixc("--ore0", "--ore1", left);
const kit = (P, ox = 0, oy = 0, oz = 0, s = 1) => {
  const o = [];
  const pl = (x, y, w, d, r) => ({ x: ox + x * s, y: oy + y * s, w: w * s, d: d * s, r: r * s });
  const wrap = (svg, c, op) => c || op ? `<g${c ? ` class="fl" style="--c:${c}${op ? `;opacity:${op}` : ""}"` : ` opacity="${op}"`}>${svg}</g>` : svg;
  const A = {
    o, P, s,
    add: (x) => (o.push(x), A),
    i: (id) => (o.push(`</g><g data-i="${id}">`), A),
    join: (B) => (o.push(`<g>${B.o.join("")}</g>`), A),
    grab: (x, y, z, key, dx = 0, dy = 0) => { const p = A.pt(x, y, z); o.push(`<g class="grab" data-grab="${key}" transform="translate(${(p[0] + dx).toFixed(1)} ${(p[1] + dy).toFixed(1)})"><circle class="hit" r="24"/><g><circle r="11"/><path d="M-3.6 -2.4L0 -6L3.6 -2.4M-3.6 2.4L0 6L3.6 2.4"/></g></g>`); return A; },
    pt: (x, y, z) => k.iso([ox + x * s, oy + y * s, oz + z * s], P),
    box: (x, y, w, d, z, h, { r = 1, t = "mid", c, op, b = 0.4, lit, crease } = {}) => { if (h > 0.001 && w > 0.001) o.push(wrap(k.solidSvg(k.slabOf(pl(x, y, w, d, r), oz + z * s, h * s, P, r > 3 ? 7 : 3, b * s), { tone: t, lit, crease: crease || "faint" }), c, op)); return A; },
    cyl: (x, y, r, z, h, { t = "mid", c, op, n = 28, b = 0, lit, crease } = {}) => { if (h > 0.001) o.push(wrap(k.solidSvg(k.cylinder(ox + x * s, oy + y * s, r * s, oz + z * s, h * s, P, n, b * s), { tone: t, lit, crease: crease || "faint" }), c, op)); return A; },
    line: (a, b, t = "lo", extra = "") => { const p = A.pt(...a), q = A.pt(...b); o.push(`<path class="iso-line" data-tone="${t}" d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}" ${extra}/>`); return A; },
    poly: (pts, attr) => { o.push(`<path d="M${pts.map((p) => A.pt(...p).map((v) => v.toFixed(1)).join(" ")).join("L")}" ${attr}/>`); return A; },
    ring: (x, y, r, z, t = "lo") => { o.push(k.lineSvg(k.ring(ox + x * s, oy + y * s, r * s, oz + z * s, P, 28), { tone: t })); return A; },
    plan: (x, y, w, d, z, r = 1, t = "faint") => { o.push(k.lineSvg(k.planOutline(pl(x, y, w, d, r), oz + z * s, P, 4), { tone: t })); return A; },
    dots: (pts, size = 0.5, t = "mid") => { o.push(k.dotsSvg(pts.map((p) => A.pt(...p)), { size, tone: t })); return A; },
    knurl: (x, y, r, z0, z1, n) => { o.push(k.lineSvg(k.knurl(ox + x * s, oy + y * s, r * s, oz + z0 * s, oz + z1 * s, n, P), { tone: "lo" })); return A; },
    arc: (x, y, r, z, t = "faint") => { o.push(k.lineSvg(k.sideArc(ox + x * s, oy + y * s, r * s, oz + z * s, P, 20), { tone: t })); return A; },
    seam: (x, y, w, d, z, r = 1, t = "faint") => { o.push(k.lineSvg(k.sideSeam(pl(x, y, w, d, r), oz + z * s, P, r > 3 ? 7 : 3), { tone: t })); return A; },
    tag: (x, y, z, text, { anchor = "middle", dx = 0, dy = 0, cls = "" } = {}) => { const p = A.pt(x, y, z); o.push(`<text class="tag ${cls}" x="${(p[0] + dx).toFixed(1)}" y="${(p[1] + dy).toFixed(1)}" text-anchor="${anchor}">${text}</text>`); return A; },
    flow: (pts, c, w = 1.6) => A.poly(pts, `class="flowline" style="stroke:${c};stroke-width:${w}"`),
  };
  return A;
};
const bench = (A, x, y, w, d, { ruler = true } = {}) => {
  A.add(`<path class="iso-halo" d="${k.haloOf({ x, y, w, d, r: 8 }, -17, 12, A.P)}"/>`);
  for (const [fx, fy] of [[x + 20, y + 16], [x + w - 20, y + 16], [x + 20, y + d - 16], [x + w - 20, y + d - 16]]) A.cyl(fx, fy, 7, -17, 1.6, { t: "lo" }).cyl(fx, fy, 5.4, -15.4, 3.4);
  A.box(x, y, w, d, -12, 12, { r: 8, b: 1.4 }).seam(x, y, w, d, -4, 8).plan(x + 5, y + 5, w - 10, d - 10, 0, 5, "faint");
  for (const [sx, sy] of [[x + 10, y + 10], [x + w - 10, y + 10], [x + 10, y + d - 10], [x + w - 10, y + d - 10]]) A.ring(sx, sy, 2.2, 0).dots([[sx, sy, 0]]);
  if (ruler) {
    A.box(x + 22, y + d - 13, w - 44, 6, 0, 0.6, { t: "lo" });
    const t = k.topTicks(x + 26, x + w - 26, 5, 5, y + d - 12.4, 0.6, [1.8, 3.4], A.P); A.add(k.lineSvg(t.minor, { tone: "lo" }) + k.lineSvg(t.major, { tone: "mid" }));
  }
};
/* a gauge that faces up: needle share 0..1 over 270 degrees */
const gauge = (A, x, y, r, z, share, ghost) => {
  A.cyl(x, y, r, z, 4, { t: "hi", n: 48, b: 0.6 }).knurl(x, y, r, z, z + 2.2, 46).arc(x, y, r, z + 2.2).ring(x, y, r - 1.8, z + 4);
  const t = k.radialTicks(x, y, r - 2.4, 28, 7, z + 4, [1.3, 2.8], A.P, -Math.PI * 0.75, Math.PI * 1.5); A.add(k.lineSvg(t.minor, { tone: "lo" }) + k.lineSvg(t.major, { tone: "mid" }));
  const nd = (q, cls) => { const a = (-0.75 + 1.5 * Math.max(0, Math.min(1, q))) * Math.PI; A.poly([[x - Math.sin(a) * 2.5, y + Math.cos(a) * 2.5, z + 4.2], [x + Math.sin(a) * (r - 4), y - Math.cos(a) * (r - 4), z + 4.2]], `class="${cls}"`); };
  if (ghost != null) nd(ghost, "ghostline"); nd(share, "needle"); A.ring(x, y, 1.5, z + 4, "mid").dots([[x, y, z + 4]], 0.7, "hi");
};
const svgOf = (A, w, h, label) => `<svg class="iso-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><g>${A.o.join("")}</g></svg>`;
const fit = (pts, w, h, az, el = 30, pad = 26) => k.fitProjection(pts, w, h, { pad, azimuth: az, elevation: el });
const cornersOf = (x, y, w, d, z0, z1) => k.boxCorners({ x, y, w, d }, z0, z1);

/* ---------- 1. leach column with three sight tubes ---------- */
const P1 = fit([...cornersOf(-130, -62, 260, 124, -17, 0), [-78, -8, 176], [60, -20, 100]], 640, 470, 60);
F.column = (st, out, book, L) => {
  const A = kit(P1), left = 1 - out.total;
  bench(A, -130, -62, 260, 124);
  A.i("column");
  A.box(-116, -48, 66, 66, 0, 5, { r: 4, b: 0.8 }).dots([[-111, -43, 5], [-55, -43, 5], [-111, 13, 5], [-55, 13, 5]]);
  A.cyl(-108, -40, 2.6, 5, 158, { crease: "faint" }).cyl(-108, -40, 4.4, 5, 5);
  for (const z of [50, 118]) A.cyl(-108, -40, 5, z, 8).box(-106, -39, 14, 5, z + 1.5, 5).dots([[-108, -40, z + 8]]);
  A.cyl(-108, -40, 3.4, 163, 2);
  A.i("jar");
  const jar = 4 + 24 * out.total;
  A.cyl(-83, -15, 15, 5, 2, { t: "lo" }).cyl(-83, -15, 13, 7, jar, { c: aqC(1 + 9 * out.total, 9), t: "hi" }).cyl(-83, -15, 13, 7 + jar, 30 - jar, { op: 0.35 });
  A.arc(-83, -15, 13, 17, "lo").arc(-83, -15, 13, 27, "lo");
  // drip
  for (let i = 0; i < 3; i++) A.add(`<circle class="drip" style="animation-delay:-${i * 0.4}s;fill:${aqC(3)}" cx="${A.pt(-83, -15, 41)[0]}" cy="${A.pt(-83, -15, 41)[1]}" r="1.7"/>`);
  A.cyl(-83, -15, 3.5, 40, 5).cyl(-83, -15, 17, 45, 4, { t: "mid" }).knurl(-83, -15, 17, 45, 49, 40);
  A.i("ore");
  for (let i = 0; i < 12; i++) { A.cyl(-83, -15, 14, 49 + i * 7, 7, { c: oreC(left), crease: "none" }); if (i % 3 === 2 && i < 11) A.cyl(-83, -15, 15.2, 54.4 + i * 7, 1.6, { t: "mid" }); }
  for (let i = 0; i < 34; i++) { const a = -0.9 + (i * 2.399) % 2.6, z = 52 + (i * 29) % 78; A.dots([[-83 + 14 * Math.cos(a), -15 + 14 * Math.sin(a), z]], i % 3 ? 0.9 : 1.4, i % 2 ? "mid" : "hi"); }
  A.i("drip");
  A.cyl(-83, -15, 17, 133, 3).cyl(-83, -15, 9, 136, 10, { b: 0.6 }).knurl(-83, -15, 9, 138, 144, 22).cyl(-83, -15, 3, 146, 14).cyl(-83, -15, 5, 160, 3, { t: "mid" });
  A.i("tubes");
  const tubes = [["fast", st.fast, st.fast - out.fast, 0], ["slow", st.slow, st.slow - out.slow, 1], ["inert", 1 - st.fast - st.slow, 1 - st.fast - st.slow, 2]];
  A.box(-26, -46, 96, 40, 0, 6, { r: 3, b: 0.8 }).dots([[-22, -42, 6], [66, -42, 6], [-22, -10, 6], [66, -10, 6]]);
  A.box(-26, -46, 96, 5, 6, 96, { r: 1.5 });
  for (let i = 0; i <= 8; i++) A.line([-24, -41, 16 + i * 10], [i % 4 ? -20 : -15, -41, 16 + i * 10], i % 4 ? "lo" : "mid").line([68, -41, 16 + i * 10], [i % 4 ? 64 : 59, -41, 16 + i * 10], i % 4 ? "lo" : "mid");
  tubes.forEach(([id, full, now, i]) => {
    const x = -8 + i * 30, hF = 80 * full / 0.8, hN = 80 * now / 0.8;
    A.cyl(x, -25, 11.5, 6, 6, { t: "mid" }).knurl(x, -25, 11.5, 6, 12, 28);
    A.cyl(x, -25, 9.5, 12, 4);
    A.cyl(x, -25, 8.5, 16, hN, { c: id === "inert" ? "var(--inert)" : id === "fast" ? "var(--cu)" : "var(--cu2)", t: "hi" });
    A.cyl(x, -25, 8.5, 16 + hN, 84 - hN, { op: 0.28 });
    if (hF - hN > 1) A.arc(x, -25, 8.5, 16 + hF, "hi");
    A.cyl(x, -25, 10, 100, 4, { b: 0.4 });
    A.tag(x, -25, 104, L[id], { dy: -12, anchor: ["end", "middle", "start"][i], dx: [10, 0, -10][i] });
  });
  A.i("clock");
  A.cyl(96, 22, 21, 0, 8, { t: "mid", n: 48 }); gauge(A, 96, 22, 19, 8, st.t / 100); A.tag(96, 44, 0, L.days(st.t), { dy: 10 });
  A.i("bars");
  const bars = Math.round(out.total * 40);
  A.box(-30, 20, 92, 20, 0, 3, { r: 2 });
  for (let i = 0; i < bars; i++) { const c = i % 10, l = Math.floor(i / 10); A.box(-26 + c * 8.6, 23, 7.4, 14, 3 + l * 5, 4.4, { c: "var(--cu)", r: 0.6, t: "mid" }); }
  A.tag(16, 42, 0, L.got, { dy: 13 });
  A.i("").grab(96, 22, 12, "t", 34, -14).grab(52, -25, 6, "ks", 0, 34).grab(-83, -15, 150, "kf", 40, 0);
  return svgOf(A, 640, 470, L.alt);
};

/* ---------- 2. heap, 20 rows by 5 lifts ---------- */
const P2 = fit([...cornersOf(-160, -78, 320, 170, -17, 0), [0, -60, 92]], 700, 450, 62);
F.heap = (st, run, L) => {
  const A = kit(P2), day = Math.max(10, Math.min(3000, Math.round(st.day / 10) * 10)), left = run.stripLeft[day / 10 - 1];
  const placed = Math.min(2000, Math.floor(day * run.perDay)), on = run.active[day];
  bench(A, -160, -78, 320, 170);
  A.i("pad").box(-138, -66, 262, 96, 0, 2.4, { r: 4, t: "lo", b: 0.6 }).seam(-138, -66, 262, 96, 1.2, 4);
  const W = 11.6, H = 13, X0 = -124, D = 76, Y0 = -58;
  A.i("heap");
  const cell = {}; run.order.forEach((s, i) => { cell[s.lift + "_" + s.row] = i; });
  for (let l = 0; l < 5; l++) for (let r = 0; r < 20; r++) {
    const i = cell[l + "_" + r]; if (left[i] < 0) continue;
    const share = Math.min(1, (placed - i * 20) / 20), inset = l * 2.4;
    const x = X0 + r * W, d = (D - inset * 2) * share, live = placed - on < (i + 1) * 20;
    A.box(x, Y0 + inset, W, d, 2.4 + l * H, H, { r: 0.3, b: 0, c: oreC((left[i] - 0.2) / 0.8), t: "lo" });
    if (live) {
      for (const q of [0.3, 0.7]) A.poly([[x + W * q, Y0 + inset + 2, 2.4 + (l + 1) * H + 0.4], [x + W * q, Y0 + inset + d - 2, 2.4 + (l + 1) * H + 0.4]], 'class="dripline"');
    }
  }
  A.i("stacker");
  const cur = Math.min(99, Math.floor((placed - 1) / 20)), s = run.order[cur], fx = X0 + s.row * W + W / 2, fz = 2.4 + (s.lift + 1) * H;
  if (placed < 2000) {
    const y1 = 44;
    for (const q of [-4, 4]) A.cyl(fx + q, y1, 2.6, 0, 3, { t: "mid", n: 16 });
    A.box(fx - 5, y1 - 5, 10, 14, 3, 5, { r: 1 }).box(fx - 1.6, y1 - 2, 3.2, 4, 8, fz + 6);
    A.poly([[fx - 2, y1 + 8, 6], [fx - 2, 14, fz + 16], [fx + 2, 14, fz + 16], [fx + 2, y1 + 8, 6], [fx - 2, y1 + 8, 6]], 'class="belt"');
    for (let j = 1; j < 7; j++) { const t = j / 7; A.line([fx - 2, y1 + 8 - (y1 - 6) * t, 6 + (fz + 10) * t], [fx + 2, y1 + 8 - (y1 - 6) * t, 6 + (fz + 10) * t], "mid"); }
  }
  A.i("ponds");
  const pond = (x, w, c, tag) => { A.box(x, 50, w, 26, 0, 5, { r: 4, b: 0.5 }).box(x + 3, 53, w - 6, 20, 5, 0.5, { r: 3, c, t: "hi", crease: "none" }).plan(x + 9, 58, w - 18, 10, 5.6, 3).tag(x + w / 2, 78, 0, tag, { dy: 9 }); };
  A.flow([[-60, 31, 1.5], [-60, 50, 5.6]], aqC(run.tenor[day], 6), 3);
  pond(-100, 78, aqC(run.tenor[day], 6), L.pls); pond(-8, 56, aqC(run.tenor[day] * 0.1, 6), L.raff);
  A.i("cathode");
  const n = Math.round(run.cumul[day] / 5000);
  A.box(66, 48, 74, 28, 0, 3, { r: 2 });
  for (let j = 0; j < n; j++) { const c = j % 6, l = Math.floor(j / 6); A.box(69 + c * 11.6, 51, 10.4, 22, 3 + l * 3, 2.6, { r: 0.4, c: "var(--cu)", t: "mid", b: 0 }); }
  A.tag(103, 78, 0, L.cath, { dy: 9 }).i("");
  if (placed < 2000) A.grab(fx, Y0, fz, "day", 0, -22);
  A.grab(-138, 30, 2, "cycle", -8, 8);
  return svgOf(A, 700, 450, L.alt);
};

/* ---------- 3. mixer-settlers ---------- */
const settler = (A, x, y, { name, aq, org, orgIn, share = 0.45, t, mirror }) => {
  A.i(name === "S1" ? "strip" : name === "W" ? "washer" : "extract");
  const W = 86, D = 46, H = 30, mx = mirror ? x + W + 3 : x - 25;
  const mixer = () => {
    A.box(mx, y + 8, 22, 28, 0, 2, { r: 2 }).box(mx + 1, y + 9, 20, 26, 2, 30, { c: `color-mix(in oklab, ${aq} 50%, ${org})`, r: 1.5, t: "mid" }).seam(mx + 1, y + 9, 20, 26, 12, 1.5, "lo").seam(mx + 1, y + 9, 20, 26, 22, 1.5, "lo");
    A.box(mx, y + 8, 22, 28, 32, 2.4, { r: 2 }).dots([[mx + 3, y + 11, 34.4], [mx + 19, y + 11, 34.4], [mx + 3, y + 33, 34.4], [mx + 19, y + 33, 34.4]]);
    A.cyl(mx + 11, y + 22, 5, 34.4, 3).cyl(mx + 11, y + 22, 1.6, 37, 7, { t: "hi" }).cyl(mx + 11, y + 22, 6, 43, 12, { b: 0.5 }).knurl(mx + 11, y + 22, 6, 45, 53, 20).cyl(mx + 11, y + 22, 3, 55, 2);
    const a = t * 7; A.poly([[mx + 11 - 3.6 * Math.cos(a), y + 22 - 3.6 * Math.sin(a), 37.6], [mx + 11 + 3.6 * Math.cos(a), y + 22 + 3.6 * Math.sin(a), 37.6]], 'class="needle"');
  };
  if (!mirror) mixer();
  A.box(x, y, W, D, 0, 3, { r: 2, b: 0.5 });
  const ha = (H - 6) * (1 - share), ho = (H - 6) * share;
  A.box(x + 2, y + 2, W - 4, D - 4, 3, ha, { c: aq, t: "lo", r: 0.8, b: 0, crease: "none" }).box(x + 2, y + 2, W - 4, D - 4, 3 + ha, ho, { c: org, t: "lo", r: 0.8, b: 0 });
  for (const q of [0.33, 0.66]) A.line([x + 2 + (W - 4) * q, y + D - 2, 3], [x + 2 + (W - 4) * q, y + D - 2, 3 + ha + ho], "mid");
  A.plan(x + 14, y + 6, W - 24, D - 12, 3 + ha + ho, 2, "mid").line([x + 14, y + 12, 3 + ha + ho], [x + W - 10, y + 12, 3 + ha + ho], "lo");
  for (const [px, py] of [[x, y], [x + W - 3, y], [x, y + D - 3], [x + W - 3, y + D - 3]]) A.box(px, py, 3, 3, 3, H - 1, { r: 0.4, b: 0 });
  A.i(name === "S1" ? "strip" : name === "W" ? "washer" : "extract").box(x, y + D - 3, W, 3, H - 1, 2.6, { r: 0.6 }).box(x + W - 3, y, 3, D, H - 1, 2.6, { r: 0.6 });
  A.dots([10, 28, 46, 64, 80].map((q) => [x + q, y + D - 1.5, H + 1.6]), 0.45);
  A.add(k.faceTextSvg(k.sideMatrix([0, 0], 0, A.P, "left"), "", {}));
  if (mirror) mixer();
  A.tag(x + W / 2, y + D / 2, H - 3, name, { cls: "unit" });
};
const trough = (A, pts, c, w = 7) => {
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], h = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]);
    const x = Math.min(a[0], b[0]) - (h ? w / 2 : w / 2), y = Math.min(a[1], b[1]) - w / 2;
    A.box(x, y, Math.abs(a[0] - b[0]) + w, Math.abs(a[1] - b[1]) + w, 0, 3, { r: 0.6, c, t: "mid", b: 0, crease: "none" });
  }
  A.poly(pts.map((p) => [p[0], p[1], 3.1]), 'class="flowline onfl"');
};
const PS2 = fit([...cornersOf(-172, -96, 344, 206, -17, 0), [0, -60, 40]], 720, 440, 64, 34, 14);
F.sx = (st, r, L, t) => {
  const A = kit(PS2), max = r.L * 0.95;
  bench(A, -172, -96, 344, 206, { ruler: false });
  const aP = aqC(st.pls, 5), aI = aqC(r.inter, 5), aR = aqC(r.raff, 5), ol = (g) => orgC(g / max), el0 = "var(--el0)", el1 = "var(--el1)";
  const sp = st.sp, sx = sp ? -60 : -34;
  // troughs lie on the floor, so they go first
  trough(A, [[-168, -56], [-138, -56]], aP); trough(A, [[-30, -66], [34, -66]], aI); trough(A, [[132, -66], [168, -66]], aR);
  trough(A, [[34, -42], [-30, -42]], ol(r.mid));
  trough(A, [[-110, -26], [-110, 48], [sx - 24, 48]], ol(r.loaded));
  if (sp) { trough(A, [[sx + 84, 36], [66, 36]], ol(r.stripped)); trough(A, [[118, 22], [118, -26]], ol(r.psOrg)); trough(A, [[168, 48], [150, 48]], aP); trough(A, [[130, 66], [130, 104]], aqC(r.raffP, 5)); }
  else trough(A, [[sx + 84, 48], [94, 48], [94, -26]], ol(r.stripped));
  trough(A, [[sx + 66, 104], [sx + 66, 66]], el0); trough(A, [[sx + 22, 66], [sx + 22, 104]], el1);
  settler(A, -112, -78, { name: "E1", aq: aI, org: ol(r.loaded), t }); settler(A, 46 + 14, -78, { name: "E2", aq: aR, org: ol(r.mid), t: t + 1 });
  if (sp) { settler(A, sx, 22, { name: "S1", aq: el1, org: ol(r.stripped), t: t + 2 }); settler(A, 72, 22, { name: "PS", aq: aqC(r.raffP, 5), org: ol(r.psOrg), t: t + 3 }); }
  else settler(A, sx, 22, { name: "S1", aq: el1, org: ol(r.stripped), t: t + 2 });
  const g = (v) => n(v); A.i("");
  A.tag(-160, -52, 3, `${L.pls} ${g(st.pls)}`, { dy: -14, dx: 4, anchor: "middle" }).tag(2, -78, 3, `${g(r.inter)}`, { dy: -8 }).tag(3, -36, 3, `${g(r.mid)}`, { dy: 14, cls: "org" });
  A.tag(160, -58, 3, `${L.raff} ${g(r.raff)}`, { dy: 24, dx: 2, cls: "key" });
  A.tag(-118, 20, 3, `${L.loaded} ${g(r.loaded)}`, { dx: -6, dy: 16, anchor: "end", cls: "org" });
  if (sp) A.tag(130, 104, 3, `${L.raff} ${g(r.raffP)}`, { dy: 16, cls: "key" }).tag(sx + 105, 36, 3, `${g(r.stripped)}`, { dy: -10, cls: "org" }).tag(166, 54, 3, L.pls, { dy: 14 });
  else A.tag(100, 48, 3, `${L.stripped} ${g(r.stripped)}`, { dx: 6, dy: 14, anchor: "start", cls: "org" });
  A.tag(sx + 22, 104, 3, `${L.adv} ${n(r.advance, 1)}`, { dy: 16, dx: -8, anchor: "end" }).tag(sx + 66, 104, 3, `${L.spent} 30`, { dy: 18, dx: 0, anchor: "middle" });
  A.grab(-154, -56, 6, "pls", 0, 24).grab(sx - 24, 48, 34, "oa", -30, 40).grab(sx + 48, 62, 4, "acid", 0, 22);
  return svgOf(A, 720, 440, L.alt);
};

/* ---------- 4 and 5. electrowinning cell ---------- */
const rnd = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
const cellUnit = (A, st, { mm, ratio, film, showFilm = true, anode = "lead", t = 0, bubbles }) => {
  // tank, open to the front: x 0..170, y 0..84
  A.box(-8, -8, 186, 100, 0, 6, { r: 3, b: 0.8 }).seam(-8, -8, 186, 100, 3, 3);
  A.box(-8, -8, 186, 6, 6, 84, { r: 1.5 }).box(-8, -8, 6, 100, 6, 84, { r: 1.5 });
  for (const q of [30, 70, 110, 150]) A.line([q, -2, 6], [q, -2, 90], "faint");
  const fluid = "var(--el1)"; A.i("bath");
  A.poly([[-2, -2, 6.2], [172, -2, 6.2], [172, 86, 6.2], [-2, 86, 6.2]], `style="fill:${fluid};opacity:.5"`);
  A.poly([[-2, -2, 6.2], [172, -2, 6.2], [172, -2, 76], [-2, -2, 76]], `style="fill:${fluid};opacity:.38"`);
  A.poly([[-2, -2, 6.2], [-2, 86, 6.2], [-2, 86, 76], [-2, -2, 76]], `style="fill:${fluid};opacity:.38"`);
  A.i("bus");
  A.box(-8, -8, 186, 8, 90, 4, { r: 0.8, c: "var(--cu)" });
  const plates = [[8, "a"], [44, "c"], [84, "a"], [120, "c"], [158, "a"]], th = Math.min(11, mm * 0.85);
  const half = { y: 8, d: 68, z: 14, h: 62 };
  plates.forEach(([x, kind], n) => {
    A.i(kind === "a" ? "anode" : "plate");
    if (kind === "a") {
      A.box(x - 2, half.y, 4, half.d, half.z, half.h + 14, { c: anode === "lead" ? "var(--lead)" : "var(--dsa)", r: 0.6, b: 0.3, t: "mid" });
      if (anode === "dsa") for (let j = 0; j < 8; j++) A.line([x + 2, half.y, half.z + 7 + j * 8], [x + 2, half.y + half.d, half.z + 7 + j * 8], "lo");
      const nb = Math.round(bubbles);
      for (let j = 0; j < nb; j++) { const y = half.y + 4 + rnd(n * 50 + j) * (half.d - 8), sp0 = rnd(j * 3 + n), z = half.z + ((sp0 * 60 + t * (12 + 10 * rnd(j))) % 60); const p = A.pt(x + 4 + rnd(j + 9) * 3, y, z); A.add(`<circle class="bub" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(1 + rnd(j + 2) * 1.6).toFixed(1)}"/>`); }
    } else {
      if (th > 0) A.box(x - 1.2 - th, half.y + 3, th, half.d - 6, half.z, half.h - 4, { c: "var(--cu)", r: 0.5, b: 0, t: "mid" });
      A.box(x - 1.2, half.y, 2.4, half.d, half.z - 2, half.h + 16, { r: 0.4, b: 0.3, t: "hi" });
      if (th > 0) A.box(x + 1.2, half.y + 3, th, half.d - 6, half.z, half.h - 4, { c: "var(--cu)", r: 0.5, b: 0, t: "hi" });
      const fx = x + 1.2 + th, rough = Math.max(0, (ratio - 0.7) / 0.3), cnt = th > 0 ? Math.round(rough * 60) : 0;
      for (let j = 0; j < cnt; j++) { const p = A.pt(fx + 0.4, half.y + 6 + rnd(j * 7 + n) * (half.d - 12), half.z + 3 + rnd(j * 5 + 1) * (half.h - 12)); A.add(`<circle class="nod" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(1.1 + rnd(j) * 2.6 * Math.min(1, rough)).toFixed(1)}"/>`); }
      if (ratio > 1) for (let j = 0; j < 46; j++) A.dots([[fx + 3 + rnd(j) * 12, half.y + rnd(j + 40) * half.d, 7 + rnd(j + 80) * 4]], 1.3, "hi");
      if (showFilm) A.i("film").box(fx, half.y + 3, film * 220, half.d - 6, half.z, half.h - 4, { c: "var(--film)", op: 0.42, r: 0.3, b: 0, t: "lo", crease: "none" });
      // copper ions between the plates
      const ions = Math.round(st.cu * 0.8); const gx = fx + (showFilm ? film * 220 : 2);
      for (let j = 0; j < ions; j++) { const reach = 34 - th - (showFilm ? film * 220 : 0), z = half.z + 2 + rnd(j * 11 + n) * 56, u = 1 - ((rnd(j * 13 + n) + t * 0.12 * (st.i / 300)) % 1); const p = A.pt(gx + u * Math.max(4, reach - 6), half.y + rnd(j * 17) * half.d, z); A.add(`<circle class="ion" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.25"/>`); }
    }
    A.box(x - 2.4, -8, 4.8, 104, 94, 4.4, { r: 0.6, c: kind === "a" ? undefined : "var(--cu2)" });
    A.dots([[x, -4, 98.4], [x, 92, 98.4]], 0.55, "hi");
  });
  A.i("bath");
  A.poly([[-2, 86, 76], [172, 86, 76], [172, 86, 6.2], [-2, 86, 6.2]], `style="fill:${fluid};opacity:.1"`);
  A.box(-8, 86, 186, 6, 6, 7, { r: 1.5 }).box(172, -8, 6, 100, 6, 7, { r: 1.5 });
  A.box(172, 86, 6, 6, 13, 77, { r: 0.8 }).box(-8, 86, 6, 6, 13, 77, { r: 0.8 });
  A.box(-8, 86, 186, 6, 90, 4, { r: 0.8, c: "var(--cu)" });
  for (const x of [8, 44, 84, 120, 158]) A.box(x - 2.4, 84, 4.8, 12, 94, 4.4, { r: 0.6, c: x === 44 || x === 120 ? "var(--cu2)" : undefined });
};
const P4 = fit([...cornersOf(-118, -72, 310, 150, -17, 0), [-60, -50, 100], [60, -50, 100]], 720, 480, 40);
F.cell = (st, r, L, t) => {
  const A = kit(P4); bench(A, -118, -72, 310, 150);
  const B = kit(P4, -96, -52, 0, 1);
  cellUnit(B, st, { mm: Math.max(0, r.mm), ratio: r.ratio, film: st.film, t, bubbles: st.i / 26 }); A.join(B).i("rect");
  A.box(110, -48, 62, 60, 0, 40, { r: 3, b: 0.8 }).seam(110, -48, 62, 60, 8, 3).seam(110, -48, 62, 60, 32, 3);
  for (let j = 0; j < 7; j++) A.line([172, -38, 12 + j * 2.6], [172, -4, 12 + j * 2.6], "lo", 'data-free="1"');
  gauge(A, 141, -18, 24, 40, st.i / 600, r.ilim / 600);
  A.tag(141, 14, 0, L.meter(st.i, r.ilim), { dy: 22, dx: 8 });
  A.tag(-52 + 6, 44, 0, L.cathode, { dy: 8, dx: -26 }).tag(24, 44, 0, L.anode, { dy: 14, dx: 6 });
  A.i("").grab(172, -18, 40, "i", 22, -6).grab(78, 30, 30, "film", 14, 20).grab(-104, 40, 20, "cu", -22, 0);
  return svgOf(A, 720, 480, L.alt);
};
const P5 = fit([...cornersOf(-118, -72, 310, 150, -17, 0), [140, -30, 148], [-60, -50, 100]], 720, 520, 40);
F.volts = (st, r, b, L, t) => {
  const A = kit(P5); bench(A, -118, -72, 310, 150);
  const B = kit(P5, -96, -52, 0, 1);
  cellUnit(B, { cu: 45, i: st.i }, { mm: 5, ratio: 0.6, film: 0.03, showFilm: false, anode: st.anode, t, bubbles: st.i / 26 }); A.join(B).i("stack");
  A.box(108, -50, 72, 72, 0, 6, { r: 3, b: 0.8 }).dots([[113, -45, 6], [175, -45, 6], [113, 17, 6], [175, 17, 6]]);
  A.box(112, -46, 10, 5, 6, 146, { r: 0.8 });
  for (let j = 0; j <= 24; j++) A.line([112, -41, 6 + j * 6], [j % 5 ? 115 : 119, -41, 6 + j * 6], j % 5 ? "lo" : "mid");
  const q = 60; let z = 6;
  for (const [v, c, id] of [[r.rev, "var(--aq1)", "rev"], [r.over, "var(--hot)", "over"], [r.rest, "var(--inert)", "rest"]]) {
    A.box(128, -34, 40, 40, z, v * q, { r: 2, c, t: "hi", b: 0.6 }); A.tag(168, 6, z + v * q / 2, `${n(v)} V`, { dx: -4, dy: 0, cls: "on" }); z += v * q;
  }
  const bz = 6 + b.V * q;
  A.poly([[128, 6, bz], [168, 6, bz], [168, -34, bz]], 'class="ghostline"');
  A.box(122, -44, 14, 4, z, 3, { r: 0.6, t: "hi", lit: true });
  A.tag(148, -14, z, `${n(r.V)} V`, { dy: 5, cls: "key on" });
  A.i("").grab(168, 6, 40, "i", 34, 10);
  return svgOf(A, 720, 520, L.alt);
};

/* ---------- plant diorama, used at the top and in the last section ---------- */
const P6 = fit([...cornersOf(-232, -72, 464, 142, -17, 0), [-150, -50, 66], [150, -30, 60]], 1060, 470, 64, 32, 4);
F.plant = (st, r, L, t) => {
  const A = kit(P6); bench(A, -232, -72, 464, 142, { ruler: false });
  const hit = (id, svg) => `<g class="hot" data-go="${id}" tabindex="0" role="link" aria-label="${L[id]}">${svg}</g>`;
  const s = r.sx, max = s.L * 0.95, aP = aqC(r.pls, 6), aR = aqC(r.raff, 6), ol = (g) => orgC(g / max);
  trough(A, [[-98, -28], [-42, -28]], aP, 6); trough(A, [[102, -40], [112, -40], [112, -62], [-170, -62]], aR, 6);
  trough(A, [[66, 43], [109, 43], [109, 4], [122, 4]], "var(--el1)", 6); trough(A, [[-12, -18], [-12, 34], [-4, 34]], ol(s.loaded), 5); trough(A, [[66, 28], [84, 28], [84, -16]], ol(s.stripped), 5); trough(A, [[50, -24], [28, -24]], ol(s.mid), 5);
  const H = kit(P6);
  H.box(-222, -52, 124, 86, 0, 2.4, { r: 3, t: "lo" });
  const blocks = Math.round(r.q / 1040 * 7);
  for (let l = 0; l < 4; l++) for (let c = 0; c < 9 - l * 2; c++) { const top = l === 3 || c < l * 0 || c >= 9 - (l + 1) * 2 ? 1 : 0; H.box(-216 + (c + l) * 12.4, -46 + l * 5, 12.4, 72 - l * 10, 2.4 + l * 12, 12, { r: 0.3, b: 0, c: oreC(1 - (l + c) / 14 * (0.4 + r.e)), t: "lo" });
    if (top && c + l < 9) for (const q of [0.3, 0.7]) if (blocks > c - 1) H.poly([[-216 + (c + l + q) * 12.4, -44 + l * 5, 14.8 + l * 12], [-216 + (c + l + q) * 12.4, 24 - l * 5, 14.8 + l * 12]], 'class="dripline"'); }
  A.add(hit("heap", `<g>${H.o.join("")}</g>`));
  const X = kit(P6, -16, -36, 0, 0.62);
  settler(X, -14, -14, { name: "E1", aq: aqC(s.inter, 6), org: ol(s.loaded), t }); settler(X, 92 + 12, -14, { name: "E2", aq: aR, org: ol(s.mid), t: t + 1 });
  settler(X, 48, 92, { name: "S1", aq: "var(--el1)", org: ol(s.stripped), t: t + 2 });
  A.add(hit("sx", `<g>${X.o.join("")}</g>`));
  const C = kit(P6, 126, -44, 0, 0.5);
  cellUnit(C, { cu: 26, i: st.i }, { mm: 5, ratio: r.ratio, film: 0.03, showFilm: false, anode: st.anode, t, bubbles: st.i / 60 });
  A.add(hit("ew", `<g>${C.o.join("")}</g>`));
  const n = Math.round(r.cath / 2);
  A.box(128, 28, 90, 24, 0, 2.4, { r: 2 });
  for (let j = 0; j < n; j++) { const c = j % 7, l = Math.floor(j / 7); A.box(131 + c * 12.2, 30, 11, 20, 2.4 + l * 3.2, 2.8, { r: 0.4, b: 0, c: "var(--cu)", t: "mid" }); }
  A.tag(-160, 40, 0, L.tHeap(r), { dy: 14 }).tag(-58, -62, 3, L.tSx(r), { dy: -14, dx: 10 }).tag(172, 56, 0, L.tEw(r), { dy: 14 });
  A.i("").grab(-140, -20, 50, "cycle", 22, -16).grab(20, -44, 24, "vo", 6, -8).grab(214, -30, 46, "i", 4, -10);
  return svgOf(A, 1060, 470, L.alt);
};

/* ---------- 6. living heap ---------- */
const P7 = fit([...cornersOf(-140, -74, 280, 150, -17, 0), [-60, -50, 96]], 700, 470, 56);
F.bugs = (st, r, L, t) => {
  const A = kit(P7); bench(A, -140, -74, 280, 150);
  // blower and air pipes under the ore
  A.i("blower").box(-128, 34, 34, 30, 0, 20, { r: 3, b: 0.6 }).seam(-128, 34, 34, 30, 14, 3).cyl(-111, 49, 11, 20, 3, { n: 36 }).ring(-111, 49, 8, 23);
  const a0 = t * (1 + st.air * 14); for (let j = 0; j < 3; j++) { const a = a0 + j * 2.094; A.line([-111, 49, 23], [-111 + 7.6 * Math.cos(a), 49 + 7.6 * Math.sin(a), 23], "hi"); }
  A.box(-94, 46, 20, 5, 4, 5, { r: 1 }).box(-78, 26, 5, 25, 4, 5, { r: 1 });
  A.i("bed").box(-124, -62, 164, 92, 0, 7, { r: 2, t: "lo" });
  for (let j = 0; j < 6; j++) { const x = -112 + j * 27; A.cyl(x, 30, 2.6, 1.5, 4, { n: 14, t: "hi" }); }
  // ore, coloured by temperature
  const hot = Math.max(0, Math.min(1, (st.T - 5) / 65)), H = 10 * st.lift, c = `color-mix(in oklab, ${mixc("--cold", "--ore1", Math.min(1, hot * 2.2))} ${(100 - Math.max(0, hot - 0.45) * 130).toFixed(0)}%, var(--hot))`;
  A.i("bed"); const nL = 5; for (let l = 0; l < nL; l++) A.box(-120, -58, 156, 84, 7 + l * H / nL, H / nL, { r: 1, c, t: "lo", b: 0 });
  for (let j = 0; j < 70; j++) A.dots([[-118 + rnd(j) * 152, 26, 9 + rnd(j + 200) * (H - 5)]], 0.8 + rnd(j + 9) * 1.2, j % 3 ? "mid" : "hi");
  // water: rises to flood the pores when over-irrigated
  const flood = Math.max(0, Math.min(1, (st.u - 0.15) / 0.13));
  if (flood > 0) { const z = 7 + H * flood; A.poly([[-120, 26, 7], [36, 26, 7], [36, 26, z], [-120, 26, z]], 'style="fill:var(--aq1);opacity:.55"').poly([[36, 26, 7], [36, -58, 7], [36, -58, z], [36, 26, z]], 'style="fill:var(--aq1);opacity:.45"'); }
  // air bubbles climb the front face
  const nb = Math.round(st.air * 34 * (1 - flood * 0.9)); for (let j = 0; j < nb; j++) { const p = A.pt(-117 + rnd(j + 31) * 150, 26, 9 + ((rnd(j + 5) * H + t * 11) % Math.max(4, H - 4))); A.add(`<circle class="bub" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(1 + rnd(j)).toFixed(1)}"/>`); }
  A.i("drip2"); for (let j = 0; j < 11; j++) A.poly([[-114 + j * 14.4, -54, 7.4 + H], [-114 + j * 14.4, 22, 7.4 + H]], `class="dripline" style="opacity:${Math.min(1, 0.25 + st.u * 4).toFixed(2)}"`);
  // thermometer
  A.i("thermo").box(52, -62, 26, 20, 0, 5, { r: 3 }).box(58, -60, 14, 4, 5, 92, { r: 1 });
  for (let j = 0; j <= 8; j++) A.line([60, -56, 12 + j * 10], [j % 2 ? 63 : 66, -56, 12 + j * 10], j % 2 ? "lo" : "mid");
  A.cyl(65, -52, 4.5, 5, 6, { c: "var(--hot)", n: 18 }).cyl(65, -52, 2.4, 11, Math.max(0.5, st.T), { c: "var(--hot)", n: 14 }).cyl(65, -52, 2.4, 11 + st.T, 82 - st.T, { op: 0.4, n: 14 });
  A.tag(65, -52, 97, `${n(st.T, 0)} °C`, { dy: -9 });
  // magnified drop of leach solution
  A.i("dish").cyl(92, 28, 40, 0, 5, { n: 56, b: 0.8 }).cyl(92, 28, 36, 5, 0.6, { n: 56, c: "var(--el0)", t: "hi" }).ring(92, 28, 38, 5);
  const k1 = r.fP * r.fS * r.fW * r.fO, live = [[r.meso * k1, "meso"], [r.thermo * k1, "therm"]];
  live.forEach(([v, cls], q) => { const m = Math.round(v * 34); for (let j = 0; j < m; j++) { const a = rnd(j * 3 + q * 70) * 6.283 + t * 0.12 * (j % 2 ? 1 : -1), d = 4 + Math.sqrt(rnd(j * 7 + q)) * 29, w = rnd(j) * 6.28 + t * (0.6 + rnd(j)), x = 92 + d * Math.cos(a), y = 28 + d * Math.sin(a); A.poly([[x - 2.6 * Math.cos(w), y - 2.6 * Math.sin(w), 6], [x + 2.6 * Math.cos(w), y + 2.6 * Math.sin(w), 6]], `class="bug ${cls}"`); } });
  const dead = Math.round((1 - Math.min(1, r.act)) * 16); for (let j = 0; j < dead; j++) { const a = rnd(j * 13 + 3) * 6.283, d = 5 + rnd(j * 5 + 2) * 28, x = 92 + d * Math.cos(a), y = 28 + d * Math.sin(a); A.poly([[x - 2.2, y, 5.8], [x + 2.2, y, 5.8]], 'class="bug dead"'); }
  A.tag(92, 68, 0, L.dish, { dy: 14 }).i("");
  A.grab(65, -52, 14 + st.T, "T", 24, 0).grab(-42, -16, 8 + H, "u", 0, -14).grab(-111, 49, 24, "air", -26, 4);
  return svgOf(A, 700, 470, L.alt);
};

/* ---------- 7. autoclave, per kilogram of copper ---------- */
const P8 = fit([...cornersOf(-160, -70, 320, 146, -17, 0), [-40, -40, 96]], 720, 460, 60);
F.pox = (st, r, L, t) => {
  const A = kit(P8); bench(A, -160, -70, 320, 146);
  A.i("vessel"); for (const x of [-116, -40, 24]) A.box(x, -46, 12, 52, 0, 12, { r: 1.5 });
  A.box(-136, -48, 190, 56, 12, 8, { r: 27, b: 0 });
  const heat = `color-mix(in oklab, var(--cu) ${(25 + r.kg * 14).toFixed(0)}%, var(--org0))`;
  A.box(-133, -45, 184, 50, 20, 20, { r: 24.5, c: heat, t: "lo", b: 0 });
  for (const x of [-90, -42, 6]) A.box(x, -47, 3, 54, 20, 23, { r: 0.4 });
  const nb = Math.round(r.kg * 14); for (let j = 0; j < nb; j++) { const p = A.pt(-126 + rnd(j) * 168, -38 + rnd(j + 60) * 38, 40.5); A.add(`<circle class="bub" cx="${p[0].toFixed(1)}" cy="${(p[1] - ((t * 5 + rnd(j) * 6) % 6)).toFixed(1)}" r="${(1.2 + rnd(j + 3) * 1.6).toFixed(1)}"/>`); }
  for (const p of [[-136, -48], [-136, 5]]) {} A.box(-110, 5, 138, 3, 40, 6, { r: 0.6 });
  [-112, -66, -18, 28].forEach((x, j) => { A.i("stir").cyl(x, -20, 1.8, 36, 18, { t: "hi", n: 14 }).cyl(x, -20, 9, 54, 3).cyl(x, -20, 7, 57, 14, { b: 0.5 }).knurl(x, -20, 7, 59, 69, 20).cyl(x, -20, 3, 71, 2); const a = t * 5 + j; A.poly([[x - 6 * Math.cos(a), -20 - 6 * Math.sin(a), 41], [x + 6 * Math.cos(a), -20 + 6 * Math.sin(a), 41]], 'class="needle"'); });
  // oxygen: one bottle per half kilogram
  A.i("oxygen"); const bot = r.kg / 0.5; for (let j = 0; j < Math.ceil(bot - 1e-6); j++) { const f = Math.min(1, bot - j), x = 74 + (j % 5) * 17, y = -46 + Math.floor(j / 5) * 20; A.cyl(x, y, 7, 0, 34, { op: f < 1 ? 0.45 : 0, n: 22 }).cyl(x, y, 7.1, 0, 34 * f, { c: "var(--aq0)", n: 22 }).cyl(x, y, 3, 34, 4, { n: 14 }).cyl(x, y, 1.6, 38, 4, { n: 10 }); }
  A.tag(108, 0, 0, L.oxy(r.kg), { dy: 10 });
  // products for one kilogram of copper
  A.i("cubar").box(-138, 34, 40, 20, 0, 3, { r: 2 }).box(-134, 37, 32, 14, 3, 7, { r: 1, c: "var(--cu)", t: "hi" }).tag(-118, 58, 0, L.cu1, { dy: 12 });
  A.i("sulfur").box(-78, 34, 52, 20, 0, 3, { r: 2 }); const sb = Math.round(r.sulfur * 12); for (let j = 0; j < sb; j++) { const q = j % 6, l = Math.floor(j / 6); A.box(-75 + q * 7.8, 37, 7, 14, 3 + l * 5, 4.4, { r: 0.5, c: "var(--sul)", b: 0 }); } A.tag(-52, 58, 0, L.sul(r.sulfur), { dy: 12 });
  A.i("acid").cyl(28, 44, 15, 0, 3).cyl(28, 44, 13, 3, 38, { op: 0.35 }); const lev = 19 + r.acid * 4.1; A.cyl(28, 44, 13, 3, Math.max(1, lev), { c: r.acid >= 0 ? "var(--hot)" : "var(--aq1)", t: "hi" }).cyl(28, 44, 13, 3 + Math.max(1, lev), Math.max(0, 38 - lev), { op: 0.3 }).arc(28, 44, 13, 22, "hi").tag(28, 62, 0, L.acid(r.acid), { dy: 14 });
  A.i("").grab(124, -46, 30, "s", 26, -10).grab(-90, -20, 42, "py", 0, 34);
  return svgOf(A, 720, 460, L.alt);
};

/* ---------- 8. settler, cut along its length ---------- */
const P9 = fit([...cornersOf(-168, -56, 336, 124, -17, 0), [-130, -30, 80]], 740, 420, 62);
F.settle = (st, r, L, t) => {
  const A = kit(P9); bench(A, -168, -56, 336, 124);
  const org = orgC(0.7), aq = aqC(2.4), HS = 60, ho = st.ho / 1000 * HS, ha = st.ha / 1000 * HS, X = -104, W = 232, Y = -40, D = 62;
  A.i("mixer").box(X - 46, Y + 10, 42, 42, 0, 3, { r: 2 }).box(X - 44, Y + 12, 38, 38, 3, 44, { c: `color-mix(in oklab, ${aq} ${st.aq ? 35 : 65}%, ${org})`, r: 2 }).seam(X - 44, Y + 12, 38, 38, 18, 2, "lo").seam(X - 44, Y + 12, 38, 38, 32, 2, "lo").box(X - 46, Y + 10, 42, 42, 47, 3, { r: 2 }).cyl(X - 25, Y + 31, 8, 50, 4).cyl(X - 25, Y + 31, 2.2, 54, 8, { t: "hi", n: 14 }).cyl(X - 25, Y + 31, 9, 62, 16, { b: 0.6 }).knurl(X - 25, Y + 31, 9, 65, 75, 26);
  for (let j = 0; j < 40; j++) { const p = A.pt(X - 42 + rnd(j) * 34, Y + 50, 6 + ((rnd(j + 7) * 38 + t * 9 * (j % 2 ? 1 : -1) + 380) % 38)); A.add(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(1.3 + rnd(j + 2) * 1.8).toFixed(1)}" style="fill:${st.aq ? org : aq}"/>`); }
  A.i("tank").box(X, Y, W, D, 0, 4, { r: 2 }).box(X, Y, W, 3, 4, 52, { r: 0.6 });
  A.i("aqueous").box(X + 3, Y + 3, W - 6, D - 3, 4, ha, { c: aq, r: 0.6, t: "lo", b: 0, crease: "none" }); A.i("organic").box(X + 3, Y + 3, W - 6, D - 3, 4 + ha, ho, { c: org, r: 0.6, t: "lo", b: 0 });
  // dispersion wedge on the cut face
  const zi = 4 + ha, reach = Math.min(1, r.reach), xe = X + 3 + (W - 6) * reach, up = ho * 0.82, dn = ha * 0.6, yf = Y + D;
  const over = r.reach > 1 ? Math.min(1, (r.reach - 1) * 1.2) : 0;
  A.i("wedge").poly([[X + 3, yf, zi - dn], [X + 3, yf, zi + up], [xe, yf, zi + up * over], [xe, yf, zi - dn * over]], `style="fill:color-mix(in oklab, ${aq} 50%, ${org});stroke:var(--anatomy-hi);stroke-width:.8"`);
  const cnt = Math.round(24 + 90 * reach); for (let j = 0; j < cnt; j++) { const f = rnd(j * 3), g = 1 - f * (1 - over), z = zi + (rnd(j + 11) * (up + dn) - dn) * g * 0.86, p = A.pt(X + 5 + (xe - X - 6) * f, yf, z); A.add(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(0.9 + rnd(j + 5) * 1.7 * (0.5 + f)).toFixed(1)}" style="fill:${z > zi ? aq : org}"/>`); }
  // flow streaks: dash speed follows the layer speed
  const dash = (z, v, c) => A.poly([[X + 8, yf, z], [X + W - 8, yf, z]], `class="streak" style="stroke:${c};stroke-dashoffset:${(-t * v * 7 % 60).toFixed(1)}"`);
  A.i("organic"); dash(zi + ho * 0.55, r.vo, "#fff"); A.i("aqueous"); dash(4 + ha * 0.42, r.va, "#fff");
  A.i("weir").box(X + W - 3, Y, 3, D, 4, 52, { r: 0.6 }).box(X + W, Y + 6, 12, D - 12, 0, zi + 2, { r: 1 }).box(X + W + 14, Y + 6, 12, D - 12, 0, zi - 8, { r: 1, c: aq }).box(X + W + 2, Y + 8, 8, D - 16, zi + 2, 0.6, { c: org, r: 0.6 });
  for (const q of [0.12, 0.2]) A.i("fence").box(X + W * q, Y + 3, 2, D - 3, 4, 50, { r: 0.4, op: 0.55 });
  A.i("rule"); for (let j = 0; j <= 10; j++) A.line([X + 3 + (W - 6) * j / 10, yf + 1, 0], [X + 3 + (W - 6) * j / 10, yf + (j % 5 ? 4 : 7), 0], j % 5 ? "lo" : "mid");
  A.tag(X + W * 0.72, yf, zi + ho / 2, L.org(r.vo), { cls: "unit", dy: 5 }).tag(X + W * 0.72, yf, 4 + ha / 2, L.aq(r.va), { cls: "unit", dy: 5 });
  A.tag(X + 3 + (W - 6) * Math.min(0.9, Math.max(0.12, reach)), yf + 8, 0, L.band(r.reach), { dy: 16 });
  A.i("").grab(X + W * 0.4, Y + 8, zi + ho, "ho", 0, -16).grab(X - 46, Y + 50, 10, "qo", -18, 14).grab(xe, yf, zi, "pdt", 0, 0);
  return svgOf(A, 740, 420, L.alt);
};

/* ---------- 9. chloride: where every milligram goes ---------- */
const P10 = fit([...cornersOf(-190, -84, 380, 180, -17, 0), [-60, -60, 62]], 760, 470, 62, 32);
F.wash = (st, r, L, t) => {
  const A = kit(P10); bench(A, -190, -84, 380, 180, { ruler: false });
  const org = orgC(0.75), org2 = orgC(0.3);
  const dots = (pts, m, sp = 14) => { const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push([tot, d, pts[i - 1], pts[i]]); tot += d; } for (let j = 0; j < m; j++) { const s = (j / m * tot + t * sp) % tot, g = seg.find((q) => s <= q[0] + q[1]) || seg[seg.length - 1], f = (s - g[0]) / g[1], p = A.pt(g[2][0] + (g[3][0] - g[2][0]) * f + (rnd(j) - 0.5) * 3, g[2][1] + (g[3][1] - g[2][1]) * f + (rnd(j + 4) - 0.5) * 3, 3.4); A.add(`<circle class="cl" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.1"/>`); } };
  const N = (mg) => Math.max(mg > 0 ? 1 : 0, Math.min(40, Math.round(mg / 2200)));
  const a = [[-186, -52], [-112, -52]], b = [[-22, -52], [30, -52]], c = [[96, -20], [96, 20], [70, 20]], w = [[52, -14], [52, 6], [6, 6], [6, 70]];
  A.i("loaded"); trough(A, a, org); trough(A, b, org); A.i("elflow"); trough(A, [[-14, 60], [-60, 60]], "var(--el1)"); trough(A, [[-100, 84], [-100, 60]], "var(--el0)");
  settler(A, -84, -74, { name: "E1", aq: aqC(1.2), org, t });
  settler(A, 62, -74, { name: "W", aq: aqC(0.3), org, t: t + 1 });
  A.i("loaded"); trough(A, [[110, -26], [110, 14]], org);
  settler(A, 40, 20, { name: "S1", aq: "var(--el1)", org: org2, t: t + 2 });
  A.i("elflow"); trough(A, [[14, 54], [-28, 54]], "var(--el1)");
  const C = kit(P10, -118, 14, 0, 0.46); cellUnit(C, { cu: 14, i: 260 }, { mm: 5, ratio: 0.5, film: 0.03, showFilm: false, t, bubbles: 3 + st.anode / 22 }); A.join(C);
  A.i("loaded"); dots(a, N(r.inn)); dots(b, N(r.inn)); dots([[110, -26], [110, 14]], N(r.left)); A.i("elflow"); dots([[14, 54], [-28, 54]], N(r.left));
  // three exits as jars, filled to their share
  const jar = (x, y, s, id, tag) => { A.i(id).cyl(x, y, 13, 0, 3).cyl(x, y, 11, 3, Math.max(0.6, 40 * s), { c: "var(--cl)", t: "hi" }).cyl(x, y, 11, 3 + 40 * s, 40 - 40 * s, { op: 0.35 }).arc(x, y, 11, 23, "lo").tag(x, y, 46, tag, { dy: -10 }); };
  jar(172, -58, r.out / r.inn, "exWash", L.wash(r.out / r.inn)); jar(-160, 34, r.sGas, "exGas", L.gas(r.sGas)); jar(-160, 76, r.sBleed, "exBleed", L.bleed(r.sBleed));
  A.i("").tag(-172, -58, 3, L.inn(r.inn), { dy: -22, dx: 6 }).tag(-76, 72, 0, L.el(r.c), { dy: 16, cls: "key" });
  A.grab(-150, -52, 4, "ent", 0, 26).grab(105, -51, 34, "eff", 0, -30).grab(-136, 80, 0, "bleed", 4, 14);
  return svgOf(A, 760, 470, L.alt);
};

/* ---------- 10. the business case ---------- */
const P11 = fit([...cornersOf(-160, -70, 320, 146, -17, 0), [-110, -40, 118]], 720, 470, 58);
F.money = (st, r, L) => {
  const A = kit(P11); bench(A, -160, -70, 320, 146);
  const q = 70, x = -126, y = -50;
  A.i("price").box(x - 14, y - 6, 92, 60, 0, 5, { r: 3 }).box(x - 10, y, 7, 5, 5, 112, { r: 0.8 });
  for (let j = 0; j <= 15; j++) A.line([x - 10, y + 5, 5 + j * 7], [j % 5 ? x - 7.5 : x - 4, y + 5, 5 + j * 7], j % 5 ? "lo" : "mid");
  A.i("cost").box(x + 8, y + 6, 40, 40, 5, Math.min(st.cost, 1.6) * q, { r: 2, c: "var(--inert)", b: 0.6 }).tag(x + 48, y + 46, 5 + st.cost * q / 2, L.cost(st.cost), { cls: "on", dx: -18 });
  A.i("margin"); if (r.m > 0) A.box(x + 8, y + 6, 40, 40, 5 + st.cost * q, r.m * q, { r: 2, c: "var(--cu)", t: "hi", b: 0.6 });
  A.tag(x + 28, y + 26, 5 + Math.max(st.cost, st.price) * q, L.margin(r.m), { dy: -20, cls: "key" });
  if (r.m <= 0) A.poly([[x + 6, y + 48, 5 + st.price * q], [x + 50, y + 48, 5 + st.price * q], [x + 50, y + 4, 5 + st.price * q]], 'class="ghostline"');
  // capital as a wall of blocks, 10 million each
  A.i("capital").box(-26, -56, 120, 44, 0, 3, { r: 2 }); const m = Math.round(r.cap / 10);
  for (let j = 0; j < Math.min(m, 150); j++) { const c = j % 10, l = Math.floor(j / 20), b = Math.floor(j / 10) % 2; A.box(-22 + c * 11.2, -52 + b * 19, 10.2, 17.5, 3 + l * 7.4, 6.8, { r: 0.5, b: 0, c: j / m < Math.min(1, st.yr / r.n) ? "var(--cu)" : "var(--ore0)" }); }
  // years as tiles
  A.i("years").box(-140, 22, 262, 34, 0, 3, { r: 2 });
  for (let j = 0; j < 20; j++) { const on = j < st.yr, paid = r.n !== Infinity && j + 1 > r.n; A.box(-136 + j * 12.8, 27, 11.2, 24, 3, on ? 5 : 2, { r: 0.6, b: 0.3, c: on ? (paid ? "var(--cu)" : "var(--aq1)") : undefined }); }
  A.tag(-10, 60, 0, L.years(st.yr, r.n), { dy: 14 }).tag(96, -34, 0, L.capital(r.cap), { dy: 26, dx: -6 }).i("");
  A.grab(x + 48, y + 6, 5 + st.price * q, "price", 26, 0).grab(-136 + st.yr * 12.8, 39, 8, "yr", 0, -18).grab(94, -34, 30, "capex", 22, 0);
  return svgOf(A, 720, 470, L.alt);
};

/* ---------- 12. pad liner, cut open ---------- */
const P12 = fit([...cornersOf(-160, -70, 320, 146, -17, 0), [-100, -50, 118]], 720, 470, 58);
F.liner = (st, r, L, t) => {
  const A = kit(P12); bench(A, -160, -70, 320, 146);
  const X = -140, Y = -54, W = 168, D = 84, hc = 5 + st.tc * 0.28, aq = aqC(2.5); let z = 0;
  A.i("soil").box(X, Y, W, D, 0, 16, { r: 1.5, c: "color-mix(in oklab, var(--ore0) 70%, var(--cu2))" });
  const nd = r.leak < 1 ? 0 : Math.round(Math.log10(r.leak) * 7); for (let j = 0; j < nd; j++) { const p = A.pt(X + 6 + rnd(j) * (W - 12), Y + D, 14 - ((rnd(j + 5) * 12 + t * (1 + 3 * rnd(j + 9))) % 13)); A.add(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2" style="fill:var(--aq1)"/>`); }
  z = 16; A.i("clay").box(X, Y, W, D, z, hc, { r: 1.5, c: `color-mix(in oklab, var(--cu) ${Math.round((st.kc - 5) / 3 * 60 + 25)}%, var(--ore0))` }); for (let j = 1; j < 4; j++) A.seam(X, Y, W, D, z + hc * j / 4, 1.5); z += hc;
  if (st.mem) { A.i("mem").box(X - 4, Y - 4, W + 8, D + 8, z, 2.6, { r: 1.5, c: "var(--ink)", b: 0 }); z += 2.6; }
  const wet = Math.min(56, 3 + st.head * 17); A.i("drain").box(X, Y, W, D, z, wet, { r: 1.5, c: aq, crease: "none" });
  const nd2 = 46; for (let j = 0; j < nd2; j++) A.dots([[X + 4 + rnd(j) * (W - 8), Y + D, z + 1 + rnd(j + 30) * (wet - 2)]], 1.6, "lo");
  z += wet; const top = Math.max(8, 118 - z); A.i("ore").box(X, Y, W, D, z, top, { r: 1.5, c: "var(--ore1)" });
  for (let j = 0; j < 40; j++) A.dots([[X + 4 + rnd(j + 3) * (W - 8), Y + D, z + 2 + rnd(j + 60) * (top - 4)], [X + W, Y + 3 + rnd(j + 8) * (D - 6), z + 2 + rnd(j + 71) * (top - 4)]], 1.1, "mid");
  A.i("drip2"); for (let j = 0; j < 5; j++) A.line([X + 6, Y + 10 + j * 16, z + top], [X + W - 6, Y + 10 + j * 16, z + top], "mid", 'class="dripline"');
  // head tube
  A.i("headt").cyl(X + W + 16, Y + 60, 5, 0, 6).cyl(X + W + 16, Y + 60, 3.4, 6, Math.max(1, z - 6), { c: aq, n: 14 }).cyl(X + W + 16, Y + 60, 3.6, z, 118 - z, { op: .35, n: 14 });
  A.tag(X + W + 16, Y + 60, 118, L.head(st.head), { dy: -12, dx: 20 });
  // jar on a log scale
  const lg = Math.max(0, Math.min(1, Math.log10(Math.max(1, r.leak)) / 6)); A.i("leakj").cyl(110, 6, 22, 0, 3).cyl(110, 6, 19, 3, Math.max(1, 58 * lg), { c: "var(--aq1)", t: "hi" }).cyl(110, 6, 19, 3 + Math.max(1, 58 * lg), 58 - 58 * lg, { op: .35 });
  for (let j = 1; j < 6; j++) A.arc(110, 6, 19, 3 + 58 * j / 6, "mid"); A.ring(110, 6, 19, 61, "hi").tag(110, 34, 0, L.leak(r.leak), { dy: 12, dx: -6, cls: "key" });
  A.i("").grab(X + W * .3, Y + D, 16 + hc / 2, "tc", 0, 0).grab(X + W + 16, Y + 60, z, "head", 24, 0);
  return svgOf(A, 720, 470, L.alt);
};
/* ---------- 13. site water ---------- */
const P13 = fit([...cornersOf(-170, -74, 340, 156, -17, 0), [-80, -40, 104]], 740, 470, 60);
F.water = (st, r, L, t) => {
  const A = kit(P13); bench(A, -170, -74, 340, 156);
  const X = -154, Y = -60, W = 164, D = 78; A.i("pad").box(X, Y, W, D, 0, 4, { r: 3 });
  const h = 34; A.i("heap"); for (let j = 0; j < 3; j++) A.box(X + 8 + j * 9, Y + 6 + j * 8, W - 16 - j * 18, D - 12 - j * 16, 4 + j * h / 3, h / 3, { r: 1, c: "var(--ore1)" });
  const tx = X + 26, tw = W - 52, ty = Y + 22, td = D - 44;
  A.i(st.drip ? "drip2" : "spray"); if (st.drip) for (let j = 0; j < 5; j++) A.line([tx + 3, ty + 4 + j * 6.5, 38], [tx + tw - 3, ty + 4 + j * 6.5, 38], "mid", 'class="dripline"');
  else for (let j = 0; j < 4; j++) { const x = tx + 14 + j * 28; A.cyl(x, ty + 17, 1.6, 38, 9, { n: 10 }); for (const s of [-1, 1]) { const a = A.pt(x, ty + 17, 47), b = A.pt(x + s * 12, ty + 17, 38); A.add(`<path d="M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${a[1] - 9} ${b[0]} ${b[1]}" style="fill:none;stroke:var(--aq1);stroke-width:1.5;stroke-dasharray:3 3;stroke-dashoffset:${(-t * 14 % 6).toFixed(1)}"/>`); } }
  if (st.cov > 0) { const cw = (W - 16) * st.cov / 100; A.i("cover").poly([[X + 8, Y + D - 6, 5], [X + 8 + cw, Y + D - 6, 5], [X + 8 + cw, Y + D - 23, 39], [X + 8, Y + D - 23, 39]], 'style="fill:var(--ink);opacity:.78;stroke:var(--anatomy-hi)"'); for (let j = 1; j < 6; j++) if (j * 25 < cw) A.line([X + 8 + j * 25, Y + D - 6, 5], [X + 8 + j * 25, Y + D - 23, 39], "lo"); }
  const f = M.WET(st.mo), nr = Math.round(st.rain / 3000 * 60 * f); A.i("rainc"); for (let j = 0; j < nr; j++) { const x = X + 6 + rnd(j) * (W - 12), y = Y + 6 + rnd(j + 17) * (D - 12), z = 52 + (rnd(j + 4) * 50 + 500 - t * 60) % 50, p = A.pt(x, y, z), q = A.pt(x, y, z + 7); A.add(`<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}" style="stroke:var(--aq1);stroke-width:1.5"/>`); }
  const PX = 40, PY = -52, lv = r.lv[Math.round(st.mo)] / r.cap, full = lv > 0.999; A.i("pond").box(PX, PY, 112, 76, 0, 4, { r: 4 }).box(PX, PY, 112, 4, 4, 44, { r: 1 }).box(PX, PY, 4, 76, 4, 44, { r: 1 });
  if (lv > .005) A.box(PX + 4, PY + 4, 104, 68, 4, 42 * lv, { r: 1, c: full ? "var(--hot)" : "var(--aq1)", t: "hi" });
  A.box(PX + 4, PY + 4, 104, 68, 4 + 42 * lv, 42 - 42 * lv, { r: 1, op: .22 }).box(PX + 108, PY, 4, 76, 46, 3, { r: 1 }).box(PX, PY + 72, 112, 4, 46, 3, { r: 1 });
  A.tag(PX + 56, PY + 76, 0, L.pond(lv), { dy: 14, dx: 4, cls: "key" });
  [["rainc", r.day * f, "var(--aq1)", L.rain], ["soak", r.soak, "var(--ore1)", L.soak], ["evapc", r.evap, "var(--inert)", L.evap]].forEach(([id, v, c, nm], j) => { const x = -138 + j * 58, hh = Math.min(74, v / 110); A.i(id).box(x, 42, 22, 22, 0, 2, { r: 1 }).box(x + 2, 44, 18, 18, 2, Math.max(.6, hh), { r: 1, c, t: "hi" }).tag(x + 11, 64, 0, nm, { dy: 14 }); });
  A.i("").grab(X + W / 2, Y + D - 14, 22, "cov", 0, 0).grab(X + 10, Y + 10, 60, "rain", -10, -30);
  return svgOf(A, 740, 470, L.alt);
};
/* ---------- 14. acid on a balance ---------- */
const P14 = fit([...cornersOf(-164, -60, 328, 136, -17, 0), [-90, -20, 128], [90, -20, 128]], 740, 470, 80, 24);
F.acid = (st, r, L) => {
  const A = kit(P14); bench(A, -164, -60, 328, 136);
  const tilt = Math.max(-1, Math.min(1, r.buy / 26)), dz = 24 * tilt, y = -14, q = 1.02;
  A.i("scalep").box(-22, y - 20, 44, 40, 0, 6, { r: 3, b: .8 }).cyl(0, y, 6, 6, 106, { t: "hi", crease: "faint" }).cyl(0, y, 8, 6, 5).cyl(0, y, 8, 108, 5);
  const pan = (s, parts) => { const x = s * 92, z = 32 + s * dz, zt = 116 + s * dz, zz = [z + 3]; A.i("pan"); for (const [ax, ay] of [[-24, 0], [24, 0], [0, -24]]) A.line([x, y, zt], [x + ax, y + ay, z + 3], "mid"); A.cyl(x, y, 29, z, 3, { t: "hi", n: 40 });
    let u = z + 3; for (const [id, v, c] of parts) if (v > .05) { A.i(id).box(x - 15, y - 15, 30, 30, u, v * q, { r: 1.5, c, t: "hi", b: .4 }); u += v * q; } A.line([x, y, zt], [x, y + 24, z + 3], "hi"); return u; };
  pan(-1, [["gangue", r.gang, "var(--inert)"], ["mineral", r.mine, "var(--ore1)"]]);
  A.i("scalep").poly([[-94, y, 119 - dz], [0, y, 117], [94, y, 119 + dz], [94, y, 114 + dz], [0, y, 111], [-94, y, 114 - dz]], 'style="fill:var(--cu);stroke:var(--anatomy-hi);stroke-width:.9;stroke-linejoin:round"').cyl(0, y, 4, 113, 6, { t: "hi", n: 18 });
  pan(1, [["tankacid", r.ew, "var(--aq1)"], ["bleeda", r.bl, "var(--el0)"], ["pyrite", r.pyr, "var(--sul)"]]);
  A.tag(-92, y, 119 - dz, L.need(r.need), { dy: -12, cls: "key" }).tag(92, y, 119 + dz, L.credit(r.credit), { dy: -12, cls: "key" });
  // tank trucks, one for each 50 t a day
  const nt = Math.min(9, Math.ceil(Math.max(0, r.day) / 50 - 1e-6)); A.i("truck").box(-150, 40, 300, 26, 0, 1.4, { r: 2 });
  for (let j = 0; j < nt; j++) { const x = -146 + j * 33; A.box(x, 46, 28, 12, 3, 2, { r: .5 }).box(x + 1, 46, 19, 12, 5, 11, { r: 5, c: "var(--hot)", t: "hi" }).box(x + 21, 46, 7, 12, 5, 9, { r: 1.5 }); for (const w of [5, 16, 24]) A.add(`<circle cx="${A.pt(x + w, 58, 3)[0].toFixed(1)}" cy="${A.pt(x + w, 58, 3)[1].toFixed(1)}" r="2.6" style="fill:var(--ink)"/>`); }
  A.tag(0, 70, 0, L.truck(r.day), { dy: 14 });
  A.i("").grab(-107, y + 15, 40 - dz, "gang", -26, 0).grab(107, y, 42 + dz, "py", 30, 0);
  return svgOf(A, 740, 470, L.alt);
};
/* ---------- 15. Miami ---------- */
const P15 = fit([...cornersOf(-196, -78, 392, 164, -17, 0), [0, -60, 40]], 780, 460, 62, 33);
F.miami = (st, r, L, t) => {
  const A = kit(P15); bench(A, -196, -78, 392, 164);
  const fl = Math.min(1, st.flow / 30000);
  A.i("pls2"); trough(A, [[-186, -62], [-160, -62]], aqC(st.pls), 4 + 8 * fl);
  for (let tr = 0; tr < 2; tr++) for (let j = 0; j < 4; j++) { const x = -160 + j * 28, y = -66 + tr * 58; A.i(j < 3 ? "extract" : "strip").box(x, y, 24, 46, 0, 3, { r: 1 }).box(x + 1, y + 1, 22, 44, 3, 9, { r: 1, c: j < 3 ? aqC(st.pls * (1 - j / 3)) : "var(--el1)", b: 0 }).box(x + 1, y + 1, 22, 44, 12, 5, { r: 1, c: orgC(j < 3 ? .85 - j * .25 : .3) }).box(x + 5, y + 4, 10, 10, 17, 7, { r: 1 }).cyl(x + 10, y + 9, 3, 24, 6, { n: 14 }); }
  
  const nb = Math.round(st.cells / 10), lo = Math.min(1, r.load); A.i("cells").box(-34, -70, 136, 112, 0, 2, { r: 2 });
  for (let j = 0; j < nb; j++) { const c = j % 10, l = Math.floor(j / 10), x = -30 + c * 13, y = -66 + l * 36; A.box(x, y, 11, 32, 2, 9, { r: .6, b: 0 }).box(x + 1.2, y + 1.2, 8.6, 29.6, 11, .6, { r: .3, c: "var(--el1)", b: 0 }); for (let u = 0; u < 5; u++) A.box(x + .6, y + 3 + u * 6, 9.8, 1 + 2.6 * lo, 11.6, 3, { r: .2, c: "var(--cu)", b: 0, crease: "none" }); }
  A.tag(50, 46, 0, L.cells(st.cells, r.load), { dy: 14 });
  const np = Math.min(70, Math.round(r.mm / 5)); A.i("stock").box(118, -68, 66, 70, 0, 3, { r: 2 }); for (let j = 0; j < np; j++) { const c = j % 4, l = Math.floor(j / 4); A.box(122 + (c % 2) * 30, -64 + Math.floor(c / 2) * 32, 27, 29, 3 + l * 4, 3.4, { r: .6, b: 0, c: "var(--cu)" }); }
  const zt = 3 + 10 * 4; A.poly([[120, 2, zt], [184, 2, zt], [184, -66, zt]], 'class="ghostline"').tag(150, 4, 0, L.stock(r.mm), { dy: 16, cls: "key" });
  const nd = Math.min(12, Math.round(r.org / 250)); A.i("drums"); for (let j = 0; j < nd; j++) { const x = -150 + j * 17; A.cyl(x, 62, 6.5, 0, 15, { c: orgC(.35), n: 20 }).arc(x, 62, 6.5, 5, "lo").arc(x, 62, 6.5, 10, "lo"); } A.tag(-86, 80, 0, L.org(r.org), { dy: 16 });
  A.tag(-34, -74, 12, L.sx(r.q), { anchor: "start", dy: -14, dx: 10 }).i("").grab(-160, -30, 14, "flow", -28, -8).grab(95, -20, 16, "amps", 12, 24).grab(-104, -40, 30, "pls", 0, -22);
  return svgOf(A, 780, 460, L.alt);
};
/* ---------- 16. refining cell beside a winning cell's voltage ---------- */
const P16 = fit([...cornersOf(-150, -72, 330, 150, -17, 0), [130, -30, 142], [-140, -52, 104], [-40, -52, 100]], 740, 520, 44);
F.refine = (st, r, L, t) => {
  const A = kit(P16); bench(A, -150, -72, 330, 150);
  const O = -134, y = -46, g = 8 + st.gap * .42, an = 15, cx = []; const w = 4 * g + 3 * an + 26 + 24, D = 84;
  A.i("bath").box(O - 6, y - 6, w + 12, D + 12, 0, 6, { r: 3, b: .8 }).box(O - 6, y - 6, w + 12, 6, 6, 76, { r: 1 }).box(O - 6, y - 6, 6, D + 12, 6, 76, { r: 1 });
  A.poly([[O, y, 6.2], [O + w, y, 6.2], [O + w, y + D, 6.2], [O, y + D, 6.2]], 'style="fill:var(--el1);opacity:.5"').poly([[O, y, 6.2], [O + w, y, 6.2], [O + w, y, 72], [O, y, 72]], 'style="fill:var(--el1);opacity:.35"');
  const th = an * r.left, sl = Math.min(10, (1 - r.left) * 12), gr = Math.min(g - 1, r.mm * .3); let x = O + 10 + an / 2;
  const items = []; for (let j = 0; j < 5; j++) { items.push([x, j % 2]); x += (j % 2 ? 12 : an) / 2 + g + (j % 2 ? an : 12) / 2; }
  for (const [x, k2] of items) { if (!k2) { if (sl > .3) A.i("slime").box(x - an / 2 - 2, y + 6, an + 4, D - 12, 6.2, sl, { r: 1.5, c: "var(--ink)", b: .3 });
      A.i("eranode"); if (th > .4) A.box(x - th / 2, y + 8, th, D - 16, 18, 52, { r: 1, c: "var(--cu2)", t: "mid" }).box(x - th / 2, y - 4, th, 16, 70, 12, { r: 1, c: "var(--cu2)" }).box(x - th / 2, y + D - 12, th, 16, 70, 12, { r: 1, c: "var(--cu2)" });
      for (let j = 0; j < 9 && th > .4; j++) A.dots([[x + th / 2, y + 12 + rnd(j + x) * (D - 24), 22 + rnd(j * 3 + x) * 44]], 1.5, "hi"); }
    else { A.i("ercath"); if (gr > .2) A.box(x - 1.2 - gr, y + 10, gr, D - 20, 18, 50, { r: .4, c: "var(--cu)", b: 0 }); A.box(x - 1.2, y + 7, 2.4, D - 14, 16, 60, { r: .4, t: "hi" }); if (gr > .2) A.box(x + 1.2, y + 10, gr, D - 20, 18, 50, { r: .4, c: "var(--cu)", t: "hi", b: 0 }); A.box(x - 2.4, y - 4, 4.8, D + 8, 76, 4, { r: .6 }); }
    const rev = st.pcr && (t * 2 % (st.ratio * .25 + .5)) < .5; if (x < O + w - 26) for (let j = 0; j < 12; j++) { const u = (rnd(j * 5 + x) + (rev ? -1 : 1) * t * .15 * st.i / 240 + 50) % 1, d = k2 ? 1 - u : u, p = A.pt(x + 7 + d * (g - 1), y + 10 + rnd(j * 7 + x) * (D - 20), 20 + rnd(j * 11 + x) * 46); A.add(`<circle class="ion" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.4"/>`); } }
  A.i("bath").poly([[O, y + D, 6.2], [O + w, y + D, 6.2], [O + w, y + D, 72], [O, y + D, 72]], 'style="fill:var(--el1);opacity:.12"').box(O - 6, y + D, w + 12, 6, 6, 5, { r: 1 });
  A.tag(items[0][0], y + D + 8, 0, L.an(r.left), { dy: 14, dx: -10 }).tag(items[3][0], y + D + 8, 0, L.ca, { dy: 14, dx: 6 });
  const bar = (x, parts, tag, id) => { let z = 5; A.i(id).box(x - 3, -34, 36, 36, 0, 5, { r: 2 }); for (const [v, c] of parts) { A.box(x, -31, 30, 30, z, v * 60, { r: 1.5, c, t: "hi", b: .3 }); z += v * 60; } A.tag(x + 15, -16, z, tag, { dy: -14, cls: "key" }); return z; };
  bar(88, [[r.el, "var(--hot)"], [r.ct, "var(--inert)"], [r.ir, "var(--aq1)"]], `${n(r.V)} V`, "ervolt"); bar(134, [[2, "var(--inert)"]], "2.00 V".replace("2.00", n(2)), "ewvolt");
  A.tag(103, 8, 0, L.er, { dy: 14 }).tag(149, 8, 0, L.ew, { dy: 34 });
  A.i("").grab(118, -16, 14, "i", 14, 14).grab(items[1][0], y + D, 40, "gap", 0, 0).grab(items[4][0], y + D, 60, "days", 26, 0);
  return svgOf(A, 740, 520, L.alt);
};
