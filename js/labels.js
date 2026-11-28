(() => {
  "use strict";
  if (window.VHParts) return;

  const DB_KEY = "vape_academy_catalog_v6";
  const $ = (id) => document.getElementById(id);
  const norm = (s) => String(s || "").toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();

  const W = {
    device: ["устройство", "устройства", "устройству", "устройством", "устройстве", "устройства", "устройств"],
    cartridge: ["картридж", "картриджа", "картриджу", "картриджем", "картридже", "картриджи", "картриджей"],
    coil: ["испаритель", "испарителя", "испарителю", "испарителем", "испарителе", "испарители", "испарителей"],
    part: ["расходник", "расходника", "расходнику", "расходником", "расходнике", "расходники", "расходников"],
    piece: ["позиция", "позиции", "позиции", "позицией", "позиции", "позиции", "позиций"]
  };
  const ABBR = { cartridge: "КАРТР.", coil: "ИСПАР.", part: "РАСХОД.", device: "УСТР." };

  function fi(n) {
    const v = Math.abs(Math.trunc(Number(n) || 0)), a = v % 100, b = v % 10;
    if (a > 10 && a < 20) return 6;
    if (b === 1) return 0;
    if (b > 1 && b < 5) return 1;
    return 6;
  }
  const word = (n, k) => (W[k] || W.part)[fi(n)];
  const count = (n, k) => `${Number(n) || 0} ${word(n, k)}`;
  const nomPl = (k) => (W[k] || W.part)[5];
  const genPl = (k) => (W[k] || W.part)[6];
  const genSg = (k) => (W[k] || W.part)[1];

  const FORM = new Map();
  ["cartridge", "coil", "part"].forEach((f) => W[f].forEach((w, i) => FORM.set(w, { f, i })));

  function read() {
    try { const r = localStorage.getItem(DB_KEY); if (r) return JSON.parse(r); } catch {}
    try { return JSON.parse(JSON.stringify(window.CATALOG_DATA || null)); } catch { return null; }
  }

  let db = read() || { devices: [], coils: [] };
  let byId = new Map(), devKeys = [], rev = 0;

  const COIL_NAME = /(^|[^а-яёa-z])(gtx|pnp|tpp|rpm|nrg|gt ?\d|b ?series|z ?coil|mesh|coil|испарител|atomizer|head|sub ?ohm|ceramic|кантал)/;
  const CART_NAME = /(cartridge|картридж|xros series|luxe q|caliburn|novo|pod\b|manto|jellybox|pasito|ursa|orion|eco nano|veco)/;
  const MOD_TYPE = /pod[ -]?mod|box|мод|kit|набор|aio|батарейн/;

  function partKind(c) {
    if (!c) return "cartridge";
    if (c.partSrc === "user" && (c.part === "coil" || c.part === "cartridge")) return c.part;
    const n = norm(c.name), t = norm(c.type);
    if (COIL_NAME.test(n) && !CART_NAME.test(n)) return "coil";
    if (CART_NAME.test(n) && !COIL_NAME.test(n)) return "cartridge";
    if (/испар|coil/.test(t)) return "coil";
    if (/картр|cartridge/.test(t)) return "cartridge";
    return COIL_NAME.test(n) ? "coil" : "cartridge";
  }

  function autoSupport(d) {
    const rel = (d.coils || []).map((id) => byId.get(id)).filter(Boolean);
    if (rel.length) {
      let c = 0, k = 0;
      rel.forEach((r) => { partKind(r) === "coil" ? k++ : c++; });
      if (k !== c) return k > c ? "coil" : "cartridge";
      return k ? "coil" : "cartridge";
    }
    return MOD_TYPE.test(norm(d.type)) ? "coil" : "cartridge";
  }

  function supportOf(d) {
    if (!d) return "cartridge";
    if (d.supportSrc === "user" && (d.support === "coil" || d.support === "cartridge")) return d.support;
    return autoSupport(d);
  }

  function split(d) {
    const rel = (d && d.coils ? d.coils : []).map((id) => byId.get(id)).filter(Boolean);
    let cartridge = 0, coil = 0;
    rel.forEach((c) => { partKind(c) === "coil" ? coil++ : cartridge++; });
    return { cartridge, coil, total: rel.length };
  }
  const summary = (d) => { const s = split(d); return s.total ? count(s.total, supportOf(d)) : "Совместимость не заполнена"; };

  function brandKind(name) {
    const list = (db.devices || []).filter((d) => norm(d.brand) === norm(name));
    if (!list.length) return "part";
    const set = new Set(list.map(supportOf));
    return set.size === 1 ? [...set][0] : "part";
  }
  function poolKind() {
    const set = new Set((db.coils || []).map(partKind));
    return set.size === 1 ? [...set][0] : "part";
  }

  function rebuild() {
    db = read() || { devices: [], coils: [] };
    db.devices = Array.isArray(db.devices) ? db.devices : [];
    db.coils = Array.isArray(db.coils) ? db.coils : [];
    byId = new Map(db.coils.map((c) => [c.id, c]));
    devKeys = db.devices.map((d) => ({
      kind: supportOf(d),
      keys: [norm(`${d.brand} ${d.model}`), norm(d.model)].filter((x) => x.length > 2)
    }));
    rev++;
    matchCache.clear();
    document.querySelectorAll("[data-pt-kind]").forEach((n) => { n.removeAttribute("data-pt-kind"); n.removeAttribute("data-pt-rev"); });
  }

  function normalize() {
    const src = read();
    if (!src || !Array.isArray(src.devices)) return;
    db = src;
    db.coils = Array.isArray(db.coils) ? db.coils : [];
    byId = new Map(db.coils.map((c) => [c.id, c]));
    let changed = false;
    db.coils.forEach((c) => {
      if (c.partSrc !== "user") {
        const k = partKind(c);
        if (c.part !== k || c.partSrc !== "auto") { c.part = k; c.partSrc = "auto"; changed = true; }
      }
      if ("consumable" in c) { delete c.consumable; changed = true; }
      if ("consumableSrc" in c) { delete c.consumableSrc; changed = true; }
    });
    db.devices.forEach((d) => {
      if (d.supportSrc !== "user") {
        let k = d.support;
        if (k !== "coil" && k !== "cartridge") k = d.consumable === "coil" ? "coil" : d.consumable === "cartridge" ? "cartridge" : autoSupport(d);
        if (k !== "coil" && k !== "cartridge") k = autoSupport(d);
        if (d.support !== k || d.supportSrc !== "auto") { d.support = k; d.supportSrc = "auto"; changed = true; }
      } else if (d.support !== "coil" && d.support !== "cartridge") {
        d.support = autoSupport(d); changed = true;
      }
      if ("consumable" in d) { delete d.consumable; changed = true; }
      if ("consumableSrc" in d) { delete d.consumableSrc; changed = true; }
    });
    if (changed) { try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch {} }
    rebuild();
  }

  /* ================= КОНТРОЛ ================= */
  let picked = "cartridge", touched = false;

  const GLYPH = {
    cartridge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M8 3h8l-1 4H9z"/><path d="M7 7h10v11a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z"/><path d="M7 13h10"/></svg>',
    coil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 3h6v3H9z"/><path d="M8 6h8v12H8z"/><path d="M8 9h8M8 12h8M8 15h8"/><path d="M10 18h4v3h-4z"/></svg>'
  };

  function styles() {
    if ($("vhPartsStyles")) return;
    const st = document.createElement("style");
    st.id = "vhPartsStyles";
    st.textContent = `
      .pt-field{margin:0 0 16px;padding:16px;border:1px solid var(--border,#2b3037);border-radius:var(--radius,14px);background:var(--card2,#191c21)}
      .pt-top{display:flex;flex-wrap:wrap;gap:10px;align-items:baseline;justify-content:space-between;margin-bottom:12px}
      .pt-l{font:900 10px/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--muted,#8b929b)}
      .pt-hint{font-size:11px;line-height:1.5;color:var(--muted2,#6a717a)}
      .pt-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .pt-opt{position:relative;display:flex;flex-direction:column;gap:8px;padding:14px;cursor:pointer;text-align:left;
        border:2px solid var(--border,#2b3037);border-radius:var(--radius-sm,10px);background:var(--card,#121418);
        color:var(--muted,#8b929b);transition:.18s}
      .pt-opt:hover{border-color:var(--border-strong,#454c55);color:var(--text,#f4f6f8);transform:translateY(-2px)}
      .pt-opt svg{width:28px;height:28px;display:block}
      .pt-opt b{font:900 14px/1.15 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:-.01em}
      .pt-opt span{font-size:10.5px;line-height:1.45;font-weight:600;opacity:.8}
      .pt-opt i{position:absolute;top:11px;right:12px;font-style:normal;font-size:10px;font-weight:900;font-variant-numeric:tabular-nums;opacity:.55}
      .pt-opt[aria-pressed="true"]{background:var(--accent,#fff);color:var(--ink,#08090b);border-color:var(--accent,#fff)}
      .pt-foot{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:12px}
      .pt-auto{padding:8px 13px;border:1px solid var(--border-strong,#454c55);border-radius:999px;background:transparent;
        color:var(--muted,#8b929b);font:800 11px/1 system-ui,sans-serif;letter-spacing:.07em;text-transform:uppercase;cursor:pointer;transition:.16s}
      .pt-auto:hover{border-color:var(--accent,#fff);color:var(--text,#f4f6f8)}
      .pt-live{font-size:11.5px;font-weight:800;color:var(--text,#f4f6f8)}
      .pt-sample{display:flex;flex-wrap:wrap;gap:6px;margin-top:11px;padding-top:11px;border-top:1px solid var(--border,#2b3037)}
      .pt-sample span{padding:4px 9px;border:1px solid var(--border,#2b3037);border-radius:999px;font:700 10.5px/1 ui-monospace,Menlo,Consolas,monospace;color:var(--muted,#8b929b)}
      @media (max-width:560px){.pt-grid{grid-template-columns:1fr}}
    `;
    document.head.appendChild(st);
  }

  function currentDevice() {
    const id = $("deviceSelect") ? $("deviceSelect").value : "";
    if (id) { const d = db.devices.find((x) => x.id === id); if (d) return d; }
    const b = ($("dBrand") ? $("dBrand").value : "").trim();
    const m = ($("dModel") ? $("dModel").value : "").trim();
    if (b && m) return db.devices.find((x) => norm(x.brand) === norm(b) && norm(x.model) === norm(m)) || null;
    return null;
  }

  function paint() {
    const grid = $("ptGrid");
    if (!grid) return;
    [...grid.children].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.kind === picked)));
    const d = currentDevice(), s = split(d);
    const live = $("ptLive");
    if (live) live.textContent = d ? (s.total ? `Сейчас: ${summary(d)}` : "Совместимость пока не заполнена") : `Будет написано: «5 ${word(5, picked)}»`;
    const sm = $("ptSample");
    if (sm) sm.innerHTML = [1, 2, 5, 11, 21].map((n) => `<span>${count(n, picked)}</span>`).join("");
    let c = 0, k = 0;
    (db.coils || []).forEach((x) => { partKind(x) === "coil" ? k++ : c++; });
    const i1 = grid.querySelector('[data-kind="cartridge"] i'), i2 = grid.querySelector('[data-kind="coil"] i');
    if (i1) i1.textContent = c;
    if (i2) i2.textContent = k;
  }

  function sync() {
    rebuild();
    const d = currentDevice();
    if (d) { picked = supportOf(d); touched = d.supportSrc === "user"; }
    else if (!touched) picked = MOD_TYPE.test(norm($("dType") ? $("dType").value : "")) ? "coil" : "cartridge";
    paint();
  }

  function persist(kind) {
    const d = currentDevice();
    if (!d) return;
    const fresh = read();
    if (!fresh || !Array.isArray(fresh.devices)) return;
    const t = fresh.devices.find((x) => x.id === d.id);
    if (!t || (t.support === kind && t.supportSrc === "user")) return;
    t.support = kind; t.supportSrc = "user";
    delete t.consumable; delete t.consumableSrc;
    try { localStorage.setItem(DB_KEY, JSON.stringify(fresh)); } catch {}
    rebuild();
    passAll();
  }

  function build() {
    const form = $("deviceForm");
    if (!form || $("ptField")) return;
    const box = document.createElement("div");
    box.id = "ptField"; box.className = "pt-field";
    box.setAttribute("data-vh-keep", "1");
    box.innerHTML = `
      <div class="pt-top">
        <span class="pt-l">Что поддерживает устройство</span>
        <span class="pt-hint">Слово и склонение во всех вкладках</span>
      </div>
      <div class="pt-grid" id="ptGrid">
        <button type="button" class="pt-opt" data-kind="cartridge" aria-pressed="false"><i></i>${GLYPH.cartridge}<b>Картридж</b><span>Сменный бак целиком · XROS, Luxe Q, Novo</span></button>
        <button type="button" class="pt-opt" data-kind="coil" aria-pressed="false"><i></i>${GLYPH.coil}<b>Испаритель</b><span>Сменная голова в баке · GTX, PnP, B Series</span></button>
      </div>
      <div class="pt-foot">
        <button class="pt-auto" id="ptAuto" type="button">Определить автоматически</button>
        <span class="pt-live" id="ptLive"></span>
      </div>
      <div class="pt-sample" id="ptSample"></div>`;
    const checks = $("coilChecks");
    if (checks) checks.setAttribute("data-vh-keep", "1");
    const anchor = checks ? (checks.closest("label") || checks.parentElement) : form.querySelector(".form-actions");
    if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(box, anchor);
    else form.appendChild(box);

    $("ptGrid").addEventListener("click", (e) => {
      const b = e.target.closest("[data-kind]");
      if (!b) return;
      picked = b.dataset.kind; touched = true;
      paint(); persist(picked);
    });
    $("ptAuto").addEventListener("click", () => {
      const d = currentDevice();
      picked = d ? autoSupport(d) : (MOD_TYPE.test(norm($("dType") ? $("dType").value : "")) ? "coil" : "cartridge");
      touched = true; paint(); persist(picked);
    });
    if (checks) checks.addEventListener("change", () => { if (!touched) sync(); else paint(); });
    if ($("dType")) $("dType").addEventListener("change", () => { if (!touched) sync(); });
    if ($("deviceSelect")) $("deviceSelect").addEventListener("change", () => { touched = false; setTimeout(() => { sync(); passAll(); }, 0); });
    form.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b && /новое|новый|создать|очистить/i.test(b.textContent || "")) { touched = false; setTimeout(sync, 30); }
    });

    let snap = null;
    form.addEventListener("submit", () => {
      snap = { b: ($("dBrand") ? $("dBrand").value : "").trim(), m: ($("dModel") ? $("dModel").value : "").trim(), k: picked };
    }, true);
    form.addEventListener("submit", () => {
      setTimeout(() => {
        if (!snap) return;
        const fresh = read();
        if (fresh && Array.isArray(fresh.devices)) {
          const d = fresh.devices.find((x) => norm(x.brand) === norm(snap.b) && norm(x.model) === norm(snap.m));
          if (d) {
            d.support = snap.k; d.supportSrc = "user";
            delete d.consumable; delete d.consumableSrc;
            try { localStorage.setItem(DB_KEY, JSON.stringify(fresh)); } catch {}
          }
        }
        rebuild(); sync(); passAll();
        snap = null;
      }, 0);
    });
    sync();
  }

  /* ================= ТОЧЕЧНАЯ ПРАВКА ГОТОВЫХ ФРАЗ ================= */
  const KEEP = "#ptField,.pt-field,.checks,.answers,.answer,#coilChecks,#deviceSelect,#btRoot,[data-vh-keep],.mini-title,.title,.bt-ctitle";
  const PROSE = ".question,.explain,.mistake,.info-panel,.compat-block,.spec,.stage,.panel,.notice,.card-body,.mini-body";
  const HEAD = new Set(["совместимые картриджи", "совместимые испарители", "совместимые расходники", "совместимые картриджи / испарители", "совместимые картриджи/испарители", "подходящие картриджи / испарители", "подходящие картриджи/испарители", "подходящие картриджи", "подходящие испарители"]);
  const BARE = new Set(["картриджи", "испарители", "расходники", "картриджей", "испарителей", "расходников"]);
  const PLACE = new Set(["поиск картриджа", "поиск испарителя", "поиск расходника"]);
  const RE_COUNT = /^(\d+)\s+(картридж[а-яё]*|испарител[а-яё]*|расходник[а-яё]*)$/i;
  const RE_WORD = /(^|[^а-яёa-z0-9])(картридж(?:ами|ах|ам|ей|ом|а|у|е|и)?|испарител(?:ями|ях|ям|ей|ем|я|ю|е|и|ь)?|расходник(?:ами|ах|ам|ов|ом|а|у|е|и)?|КАРТР\.|ИСПАР\.|РАСХОД\.)(?![а-яёa-z0-9])/gi;
  const RE_NUM = /(\d+)([ \u00A0]+)([а-яё]+)/gi;
  const RE_DUP = /([а-яё]+)(\s*\/\s*)([а-яё]+)/gi;
  const HAS = /картр|испар|расход/i;

  const matchCache = new Map();
  function deviceIn(txt) {
    const t = norm(txt);
    if (!t) return null;
    if (matchCache.has(t)) return matchCache.get(t);
    let best = null, len = 0;
    for (const d of devKeys) for (const k of d.keys) if (t.includes(k) && k.length > len) { best = d.kind; len = k.length; }
    if (matchCache.size > 600) matchCache.clear();
    matchCache.set(t, best);
    return best;
  }

  function ctxKind(el) {
    if (/item\.html/i.test(location.pathname)) {
      const p = new URLSearchParams(location.search), id = p.get("id");
      if (p.get("type") === "coil") { const c = byId.get(id); return c ? partKind(c) : "part"; }
      const d = db.devices.find((x) => x.id === id);
      if (d) return supportOf(d);
    }
    if (el && el.closest) {
      if (el.closest("#deviceForm")) { const d = currentDevice(); if (d) return supportOf(d); }
      if (el.closest("#coilForm")) { const cs = $("coilSelect"); const c = cs ? byId.get(cs.value) : null; if (c) return partKind(c); }
      const box = el.closest(PROSE);
      if (box) {
        if (box.dataset.ptKind && box.dataset.ptRev === String(rev)) return box.dataset.ptKind;
        const k = deviceIn(box.innerText || box.textContent || "") || "part";
        box.dataset.ptKind = k; box.dataset.ptRev = String(rev);
        return k;
      }
    }
    return poolKind();
  }

  function caseLike(src, out) {
    if (src === src.toUpperCase() && /[а-яё]/i.test(src)) return out.toUpperCase();
    if (src.charAt(0) === src.charAt(0).toUpperCase()) return out.charAt(0).toUpperCase() + out.slice(1);
    return out;
  }

  function targetForm(raw, kind) {
    const low = raw.toLowerCase();
    if (low === "картр." || low === "испар." || low === "расход.") return ABBR[kind] || ABBR.part;
    const hit = FORM.get(low);
    if (!hit) return null;
    return (W[kind] || W.part)[hit.i];
  }

  function polish(s, kind) {
    let out = s.replace(RE_WORD, (m, pre, w) => {
      const t = targetForm(w, kind);
      return t ? pre + caseLike(w, t) : m;
    });
    out = out.replace(RE_NUM, (m, n, gap, w) => {
      const hit = FORM.get(w.toLowerCase());
      return hit ? n + gap + caseLike(w, word(n, kind)) : m;
    });
    let prev, guard = 0;
    do {
      prev = out;
      out = out.replace(RE_DUP, (m, a, sep, b) => {
        const fa = FORM.get(a.toLowerCase()), fb = FORM.get(b.toLowerCase());
        return fa && fb && fa.f === fb.f ? a : m;
      });
      guard++;
    } while (out !== prev && guard < 3);
    return out;
  }

  function fixText(node) {
    const p = node.parentElement;
    if (!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION|CODE|INPUT|SELECT)$/.test(p.tagName)) return;
    if (p.closest && p.closest(KEEP)) return;
    const raw = node.nodeValue;
    if (!raw || !HAS.test(raw)) return;
    const t = raw.trim();
    const kind = ctxKind(p);
    let out = null;

    if (t.length <= 64) {
      const low = t.toLowerCase().replace(/[:…\.]+$/g, "").trim();
      if (HEAD.has(low)) {
        const lead = low.startsWith("подходящие") ? "Подходящие " : "Совместимые ";
        out = caseLike(t, lead + nomPl(kind)) + (t.endsWith(":") ? ":" : "");
      } else if (BARE.has(low)) {
        out = caseLike(t, /[йв]$/.test(low) ? genPl(kind) : nomPl(kind));
      } else {
        const m = RE_COUNT.exec(t);
        if (m) out = caseLike(t, count(m[1], kind));
      }
    }
    if (out === null && p.closest && p.closest(PROSE)) out = polish(raw, kind);
    if (out !== null && out !== raw) node.nodeValue = out;
  }

  function fixAttrs(el) {
    if (!el || el.nodeType !== 1 || (el.closest && el.closest("#ptField,.pt-field"))) return;
    const v = el.getAttribute("placeholder");
    if (!v) return;
    const low = v.toLowerCase().replace(/[:…\.]+$/g, "").trim();
    if (!PLACE.has(low)) return;
    const out = caseLike(v, "Поиск " + genSg(ctxKind(el))) + "…";
    if (out !== v) el.setAttribute("placeholder", out);
  }

  let busy = false, queued = new Set(), raf = 0;
  function scan(root) {
    if (!root) return;
    if (root.nodeType === 3) return fixText(root);
    if (root.nodeType !== 1) return;
    fixAttrs(root);
    if (root.querySelectorAll) root.querySelectorAll("[placeholder]").forEach(fixAttrs);
    if (root.closest && root.closest(KEEP)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION|CODE|INPUT|SELECT)$/.test(p.tagName)) return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest(KEEP)) return NodeFilter.FILTER_REJECT;
        return HAS.test(n.nodeValue || "") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    let n;
    while ((n = w.nextNode())) fixText(n);
  }
  function flush() {
    raf = 0;
    const list = [...queued]; queued.clear();
    busy = true;
    for (const n of list) if (n.isConnected) scan(n);
    busy = false;
  }
  function push(n) { queued.add(n); if (!raf) raf = requestAnimationFrame(flush); }
  function passAll() { scan(document.body); }

  const mo = new MutationObserver((ms) => {
    if (busy) return;
    for (const m of ms) {
      if (m.type === "characterData" || m.type === "attributes") { push(m.target); continue; }
      m.addedNodes && m.addedNodes.forEach(push);
    }
  });

  function refresh() { rebuild(); passAll(); if ($("ptField")) sync(); }

  function boot() {
    styles(); rebuild(); build(); passAll();
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder"] });
    setTimeout(passAll, 700);
    setTimeout(passAll, 2200);
  }

  normalize();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();

  window.addEventListener("vh:db", refresh);
  window.addEventListener("storage", (e) => { if (e.key === DB_KEY) refresh(); });
  window.addEventListener("pageshow", (e) => { if (e.persisted) refresh(); });
  window.addEventListener("pagehide", () => { mo.disconnect(); cancelAnimationFrame(raf); });

  window.VHParts = {
    word, count, nomPl, genPl, genSg,
    abbr: (k) => ABBR[k] || ABBR.part,
    kindOfDevice: supportOf, kindOfPart: partKind,
    supportOf: (id) => supportOf(db.devices.find((x) => x.id === id)),
    split, summary, brandKind, poolKind, refresh,
    get rev() { return rev; }
  };
})();
