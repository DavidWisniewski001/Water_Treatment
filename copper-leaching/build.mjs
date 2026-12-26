import { readFileSync as r, writeFileSync as w, existsSync } from "node:fs";
import { fileURLToPath } from "node:url"; process.chdir(fileURLToPath(new URL("./src", import.meta.url)));
let css=r("iso.css","utf8"); css=css.replace(/^\.iso\{[\s\S]*?^\}\n/m,"").replace(/^\.iso\[data-theme="light"\]\{[\s\S]*?^\}\n/m,"").split("\n").filter(l=>!/iso-plate|iso-legend|iso-key|iso-swatch|iso-figure|iso-flow|iso-pulse|data-flow|tb-/.test(l)).join("\n");
let h=r("page.html","utf8");const put=(k,v)=>{h=h.split(k).join(v)};
put("/*CSS*/",css+r("style.css","utf8"));put("/*KIT*/",r("kit.js","utf8").replace(/<\/script/g,"<\\/script"));put("/*MODEL*/",r("model.js","utf8"));put("/*STR*/",r("strings.js","utf8")+r("strings2.js","utf8"));for(const l of["tl","es","pt"])put(`/*${l.toUpperCase()}*/`,r(l+".js","utf8")+(existsSync(l+"2.js")?r(l+"2.js","utf8"):""));put("/*FIGS*/",r("figs.js","utf8"));put("/*APP*/",r("app.js","utf8"));
w("../index.html",h);console.log(h.length);
