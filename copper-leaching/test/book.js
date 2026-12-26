// Checks the models against the answers printed in the book. Run: node test/book.js
const M = require("../src/model.js"); let bad = 0;
const near = (name, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log(ok ? "ok  " : "FAIL", name, "got", +got.toFixed(3), "book", want); };
const P = (s, py) => M.pox({ s, py, price: 33 }).kg;
near("p1 oxide, day 5 is about 50%", M.extraction(M.ORES.oxide.fast, M.ORES.oxide.slow, .4, .05, 4).total * 100, 50, 2);
near("pox total oxidation, no pyrite, kg/kg", P(1, 0), 2.14, .02);
near("pox total oxidation, 1 pyrite, kg/kg", P(1, 1), 4, .06);
near("pox selective, 1 pyrite, kg/kg", P(.2, 1), 1.3, .05);
const w = M.wash({}); near("wash electrolyte chloride, ppm", w.c, 39, 1); near("wash water chloride, ppm", w.ral, 264, 2);
near("settler organic speed, m/min (worked from the plant data)", M.settle({}).vo, 3.06, .01);
near("payback plant earnings, million $/yr", M.money({}).yr, 38.6, .2);
process.exit(bad ? 1 : 0);
