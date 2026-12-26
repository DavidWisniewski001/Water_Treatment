// Runs inside the real lesson page: covers it with a stage, drives the lesson's own model and shows its own drawing.
window.FILM = (() => {
  const ion = !!window.LAB, C = (x) => Math.min(1, Math.max(0, x)), io = (x) => { x = C(x); return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; }, out = (x) => 1 - (1 - C(x)) ** 3;
  const q = (s, e = document) => e.querySelector(s), st = document.createElement("div"); st.id = "film"; document.body.append(st); document.documentElement.dataset.theme = "light";
  const css = document.createElement("style"); css.textContent = `
  html,body{overflow:hidden!important}
  #film{position:fixed;inset:0;z-index:99999;background:var(--g);color:var(--k);font-family:Barlow,sans-serif;overflow:hidden;--ink:#10242c}
  #film *{animation-play-state:paused!important}
  #film .wipe{position:absolute;inset:0;background:var(--prev)}
  #film h1{position:absolute;left:100px;top:104px;width:var(--tw,640px);margin:0;font:700 var(--fs,84px)/1.02 "Barlow Semi Condensed",Barlow,sans-serif;letter-spacing:-.005em;color:var(--k);text-wrap:balance}
  #film .panel2{position:absolute;left:100px;bottom:104px;width:600px}
  #film .lab{font:600 30px/1.25 Barlow;display:flex;justify-content:space-between;gap:20px;margin:0 0 18px;color:inherit}
  #film .lab b{font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}
  #film .tr{position:relative;height:12px;border-radius:6px;background:var(--rail);margin:0 0 56px}
  #film .tr i{position:absolute;left:0;top:0;height:12px;border-radius:6px;background:var(--act2)}
  #film .tr u{position:absolute;top:50%;width:38px;height:38px;margin:-19px;border-radius:50%;background:var(--g);border:8px solid var(--act2)}
  #film .tr svg{position:absolute;top:8px;width:46px;height:56px;margin-left:-4px;overflow:visible}
  #film .num{font:700 132px/1 "Barlow Semi Condensed",Barlow;font-variant-numeric:tabular-nums;white-space:nowrap;letter-spacing:-.01em}
  #film .num small{font:600 36px/1 Barlow;letter-spacing:0;margin-left:14px}
  #film .nl{font:600 30px/1.25 Barlow;margin:0 0 8px}
  #film .fg{position:absolute;transform-origin:0 0}
  #film .fg .iso,#film .fg .fig{position:static;width:100%;padding:0;margin:0;background:none;--fig:var(--g)}
  #film .fg svg{display:block;width:100%;height:auto;overflow:visible}
  #film .fg .iso{position:relative}
  #film.dk .tag:not(.unit):not(.on){--fig:#fff;stroke-width:4.5px}
  #film .badge2{position:absolute;font:700 34px/1 Barlow;padding:16px 22px;border-radius:8px;color:#fff}
  #film ul{list-style:none;margin:0;padding:0;font:600 32px/1.3 Barlow}#film li{display:grid;grid-template-columns:52px 1fr;padding:11px 0;max-width:none}
  #film li::before{content:none!important}#film li svg{width:34px;height:34px;margin-top:4px}
  #film .lg{position:absolute;left:100px;bottom:104px;font:600 34px/1.5 Barlow}#film .lg span{display:block;opacity:.45}#film .lg .on{opacity:1}
  #film .url{position:absolute;left:100px;bottom:104px;font:600 34px/1.45 Barlow}`; document.head.append(css);
  const PAL = { gold: ["#f4b93a", "#2a1c02", "#0b3f66", "#fff3d6"], pale: ["#e4f1f4", "#0a3645", "#0a6a84", "#c3d9df"], teal: ["#0a4f63", "#f3fbfc", "#f3b088", "#2f7287"] };
  const arrow = `<svg viewBox="0 0 23 28"><path d="M2 1v21l5.4-4.8 3.6 8.4 4.2-1.8-3.6-8.2h7.2z" fill="#fff" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
  let s, el = {};
  const put = (id, v) => { if (ion) { Object.assign(LAB.state[id], v); LAB.draw(id); } else { Object.assign(LESSON.st[id], v); LESSON.vis[id] = { ...LESSON.st[id] }; LESSON.draw(id); } };
  const read = (id, i) => { if (ion) { const d = document.querySelectorAll(`#r-${id} > div`)[i]; return [q("dt", d).textContent, q("dd:not(.bk)", d)?.cloneNode(true)]; } const d = document.querySelectorAll(`#${id} .outs > div, #${id} dl > div`)[i]; return [d.querySelector("dt").textContent, d.querySelector("dd")]; };
  const figHtml = (id) => ion ? q("#f-" + id).outerHTML.replace(/id="[^"]*"/, "") : q(`#${id} .fig`).outerHTML;
  const scene = (o) => {
    s = o; const [g, k, a, r] = PAL[o.pal]; st.className = (ion ? "" : "moving iso") + (o.pal === "teal" ? " dk" : ""); Object.entries({ "--g": g, "--k": k, "--act2": a, "--rail": r, "--prev": o.prev ? PAL[o.prev][0] : g, "--fs": (o.fs || 84) + "px", "--tw": (o.tw || 640) + "px" }).forEach(([p, v]) => st.style.setProperty(p, v));
    st.innerHTML = `<div class="t"><h1></h1></div><div class="b"></div><div class="fg" style="left:${o.x}px;top:${o.y}px;width:${o.w}px"></div>${o.fig2 ? '<div class="fg f2"></div>' : ""}<div class="wipe"></div>`;
    el = { h: q("h1", st), b: q(".b", st), f: q(".fg", st), w: q(".wipe", st), t: q(".t", st) };
    if (!ion) document.getElementById(o.id).scrollIntoView({ behavior: "instant" }); else q("#f-" + o.id).scrollIntoView({ behavior: "instant" });
    if (o.init) put(o.id, o.init); return 1;
  };
  const frame = (t) => {
    const d = s.d, p = s.keys ? s.keys.reduce((v, [t0, t1, a, b]) => t >= t0 ? a + (b - a) * io((t - t0) / (t1 - t0)) : v, s.keys[0][2]) : 0;
    if (s.langs) { const i = Math.min(3, Math.floor(t / d * 4)), l = ["en", "tl", "es", "pt"][i]; if (el.l !== l) { el.l = l; if (ion) { q("#lang").value = l; q("#lang").dispatchEvent(new Event("change")); } else LESSON.setLang(l); if (s.init) put(s.id, s.init); }
      el.h.textContent = ion ? q(`#${s.id} h3`).textContent : q(`#${s.id} h2`).textContent; el.b.innerHTML = `<div class="lg">${["English", "Tagalog", "Español", "Português"].map((n, j) => `<span class="${i === j ? "on" : ""}">${n}</span>`).join("")}</div>`; if (!ion) LESSON.draw(s.id); }
    else {
      el.h.textContent = s.head2 && t >= s.head2[0] ? s.head2[1] : s.head;
      const v = s.state ? s.state(p) : s.var ? { [s.var]: s.map ? s.map(p) : p } : {}; put(s.id, v);
      if (s.goals) { LESSON.changed(s.id); const ok = [...document.querySelectorAll("#p6 .goals li")]; el.b.innerHTML = `<div class="panel2"><ul>${ok.map((li) => { const y = li.classList.contains("ok"); return `<li><svg viewBox="0 0 34 34"><circle cx="17" cy="17" r="15" fill="${y ? "#f3b088" : "none"}" stroke="#f3b088" stroke-width="3"/>${y ? '<path d="M9.500 17.500l5.200 5.200 10-11" fill="none" stroke="#0a4f63" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' : ""}</svg><span>${li.textContent}</span></li>`; }).join("")}</ul></div>`; }
      else if (s.url) el.b.innerHTML = `<div class="url">${s.url}</div>`;
      else { let lab, val, f; if (ion) { const c = q(`#c-${s.id}-${s.var}`); lab = c.closest(".ct").querySelector("span").firstChild.textContent; val = q(`#v-${s.id}-${s.var}`).textContent; f = (c.value - c.min) / (c.max - c.min); } else { const D = LESSON.D[s.id].vars[s.var]; lab = STR.en[s.id].v[s.var]; lab = lab.t || lab[0] || lab; f = (p - D[0]) / (D[1] - D[0]); val = Number(p).toLocaleString("en-US", { maximumFractionDigits: 0 }) + (D[4] ? " " + D[4] : ""); if (D[4] === "days" || s.var === "day") val = Math.round(p).toLocaleString("en-US"); }
        let nm, big, unit;
        if (ion) { const [n0, dd] = read(s.id, s.read), sm = dd.querySelector("small"); nm = n0; unit = sm ? sm.textContent.trim() : ""; big = [...dd.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join("").trim(); }
        else { const D = LESSON.D[s.id], o = D.outs[s.read], S0 = LESSON.st[s.id]; nm = STR.en[s.id].o[s.read]; if (Array.isArray(nm)) nm = nm[0]; unit = o[1]; big = o[0](D.run(S0), S0).toLocaleString("en-US", { minimumFractionDigits: o[2], maximumFractionDigits: o[2] }); }
        el.b.innerHTML = `<div class="panel2"><div class="nl">${nm}</div><div class="num">${big}<small>${unit}</small></div><div style="height:56px"></div><div class="lab"><span>${lab}</span><b>${val}</b></div><div class="tr" style="margin:0"><i style="width:${f * 100}%"></i><u style="left:${f * 100}%"></u><span style="position:absolute;left:${f * 100}%;top:0">${arrow}</span></div></div>`; }
      if (s.badge) { const b = q(`#${s.id} .badge`), x = b && b.textContent; el.badge = x ? `<div class="badge2" style="left:${s.badge[0]}px;top:${s.badge[1]}px;background:${getComputedStyle(b).backgroundColor}">${x}</div>` : ""; el.b.innerHTML += el.badge; }
    }
    el.f.innerHTML = s.svg ? s.svg : figHtml(s.id); if (s.fig2) q(".f2", st).innerHTML = s.fig2, q(".f2", st).style.cssText = s.fig2css;
    if (ion) { const W = s.tagW || 640, i = el.f.firstElementChild; i.style.width = W + "px"; i.style.transformOrigin = "0 0"; i.style.transform = `scale(${s.w / W})`; }
    st.querySelectorAll("*").length; for (const a of document.getAnimations()) if (st.contains(a.effect.target)) { a.pause(); a.currentTime = t * 1000 + 5000; }
    // enter, leave
    const e = s.still ? 1 : out(t / .5), l = s.still || s.last ? 0 : C((t - d + .22) / .22) ** 2;
    if (!s.cold) { el.f.style.transform = `translateX(${(1 - e) * 110 - l * 60}px)`; el.f.style.opacity = Math.min(e, 1 - l); const o = Math.min(out((t - .05) / .4), 1 - l); el.t.style.opacity = el.b.style.opacity = o; } else { el.f.style.opacity = el.t.style.opacity = el.b.style.opacity = 1 - l; }
    if (s.fig2) { q(".f2", st).style.opacity = Math.min(e, 1 - l); }
    el.w.style.transform = `translateX(${io(t / .45) * 100}%)`; if (!s.prev) el.w.style.display = "none"; return 1;
  };
  return { scene, frame, put, figHtml };
})();
