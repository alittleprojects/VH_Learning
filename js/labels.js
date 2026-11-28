(() => {
  "use strict";

  if (window.VHLabels) return;

  const DB_KEY = "vape_academy_catalog_v6";
  const $ = (id) => document.getElementById(id);
  const norm = (s) => String(s || "").toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();

  const KEEP = "#lbField,.lb-field,.checks,.answers,.answer,#coilChecks,#deviceSelect,[data-vh-keep]";
  const KEEP_ATTR = "#lbField,.lb-field,[data-vh-keep-attr]";
  const ATTRS = ["placeholder", "title", "aria-label", "alt"];

  /* ================= СЛОВАРЬ ================= */
  const WORDS = {
    cartridge: ["картридж", "картриджа", "картриджу", "картриджем", "картридже", "картриджи", "картриджей", "картриджам", "картриджами", "картриджах"],
    coil: ["испаритель", "испарителя", "испарителю", "испарителем", "испарителе", "испарители", "испарителей", "испарителям", "испарителями", "испарителях"],
    mixed: ["расходник", "расходника", "расходнику", "расходником", "расходнике", "расходники", "расходников", "расходникам", "расходниками", "расходниках"]
  };
  const ABBR = { cartridge: "КАРТР.", coil: "ИСПАР.", mixed: "РАСХОД." };

  const FORM_OF = new Map();
  Object.keys(WORDS).forEach((fam) => WORDS[fam].forEach((w, i) => FORM_OF.set(w, { fam, i })));

  const IDX_CART = { "ами": 8, "ах": 9, "ам": 7, "ей": 6, "ом": 3, "а": 1, "у": 2, "е": 4, "и": 5 };
  const IDX_COIL = { "ями": 8, "ях": 9, "ям": 7, "ей": 6, "ем": 3, "я": 1, "ю": 2, "е": 4, "и": 5, "ь": 0 };
  const IDX_MIX = { "ами": 8, "ах": 9, "ам": 7, "ов": 6, "ом": 3, "а": 1, "у": 2, "е": 4, "и": 5 };

  const NOT_LETTER = "(^|[^а-яёa-z0-9])";
  const NO_TAIL = "(?![а-яёa-z0-9])";
  const RE_CART = new RegExp(NOT_LETTER + "картридж(ами|ах|ам|ей|ом|а|у|е|и)?" + NO_TAIL, "gi");
  const RE_COIL = new RegExp(NOT_LETTER + "испарител(ями|ях|ям|ей|ем|я|ю|е|и|ь)?" + NO_TAIL, "gi");
  const RE_MIX = new RegExp(NOT_LETTER + "расходник(ами|ах|ам|ов|ом|а|у|е|и)?" + NO_TAIL, "gi");
  const RE_ABBR = new RegExp(NOT_LETTER + "(КАРТР\\.|ИСПАР\\.|РАСХОД\\.)", "gi");
  const RE_NUM_WORD = /(\d+)([ \u00A0\t]+)([а-яё]+)/gi;
  const RE_LEAD_WORD = /^([ \u00A0\t]*)([а-яё]+)/i;
  const RE_DUP = /([а-яё]+)(\s*[\/|·]\s*)([а-яё]+)/gi;
  const HAS_WORD = /картр|испар|расход/i;

  function plural(n, kind) {
    const k = WORDS[kind] ? kind : "mixed";
    const v = Math.abs(Math.trunc(Number(n) || 0));
    const a = v % 100, b = v % 10;
    if (a > 10 && a < 20) return WORDS[k][6];
    if (b === 1) return WORDS[k][0];
    if (b > 1 && b < 5) return WORDS[k][1];
    return WORDS[k][6];
  }

  function keepCase(src, out) {
    if (src === src.toUpperCase() && /[а-яёa-z]/i.test(src)) return out.toUpperCase();
    if (src.charAt(0) === src.charAt(0).toUpperCase()) return out.charAt(0).toUpperCase() + out.slice(1);
    return out;
  }

  function swap(text, re, map, target) {
    return text.replace(re, (m, pre, end) => {
      const word = m.slice(pre.length);
      const idx = map[(end || "").toLowerCase()];
      return pre + keepCase(word, target[idx === undefined ? 0 : idx]);
    });
  }

  function agree(text, kind) {
    return text.replace(RE_NUM_WORD, (m, num, gap, word) => {
      const hit = FORM_OF.get(word.toLowerCase());
      if (!hit) return m;
      const target = WORDS[kind] ? kind : hit.fam;
      return num + gap + keepCase(word, plural(num, target));
    });
  }

  function dedupe(text) {
    let s = String(text), prev;
    let guard = 0;
    do {
      prev = s;
      s = s.replace(RE_DUP, (m, a, sep, b) => {
        const fa = FORM_OF.get(a.toLowerCase()), fb = FORM_OF.get(b.toLowerCase());
        return fa && fb && fa.fam === fb.fam ? a : m;
      });
      guard++;
    } while (s !== prev && guard < 4);
    return s.replace(/\s{2,}/g, " ").replace(/\s+([,.;:])/g, "$1");
  }

  function convert(text, kind) {
    if (!text || !WORDS[kind]) return text;
    let s = String(text);
    const target = WORDS[kind];
    s = s.replace(RE_ABBR, (m, pre, ab) => pre + keepCase(ab, ABBR[kind]));
    if (kind !== "cartridge") s = swap(swap(s, RE_CART, IDX_CART, target), RE_CART, IDX_CART, target);
    if (kind !== "coil") s = swap(swap(s, RE_COIL, IDX_COIL, target), RE_COIL, IDX_COIL, target);
    if (kind !== "mixed") s = swap(swap(s, RE_MIX, IDX_MIX, target), RE_MIX, IDX_MIX, target);
    return dedupe(agree(s, kind));
  }

  function tailNumber(node) {
    const grab = (n) => {
      if (!n) return null;
      const t = ((n.nodeType === 3 ? n.nodeValue : n.textContent) || "").replace(/\u00A0/g, " ").trim();
      if (!t) return undefined;
      const m = /(\d+)$/.exec(t);
      return m ? Number(m[1]) : null;
    };
    let p = node.previousSibling, hops = 0;
    while (p && hops < 3) {
      const r = grab(p);
      if (r !== undefined) return r;
      p = p.previousSibling; hops++;
    }
    const par = node.parentElement;
    if (par) {
      const r = grab(par.previousSibling);
      if (r !== undefined && r !== null) return r;
      const gp = par.parentElement;
      if (gp) {
        const r2 = grab(gp.previousSibling);
        if (r2 !== undefined && r2 !== null) return r2;
      }
    }
    return null;
  }

  function agreeLeading(node, kind) {
    const raw = node.nodeValue;
    const m = RE_LEAD_WORD.exec(raw);
    if (!m) return;
    const hit = FORM_OF.get(m[2].toLowerCase());
    if (!hit) return;
    const n = tailNumber(node);
    if (n === null) return;
    const target = WORDS[kind] ? kind : hit.fam;
    const repl = keepCase(m[2], plural(n, target));
    if (repl === m[2]) return;
    node.nodeValue = raw.slice(0, m[1].length) + repl + raw.slice(m[1].length + m[2].length);
  }

  /* ================= БАЗА ================= */
  function read() {
    try { const r = localStorage.getItem(DB_KEY); if (r) return JSON.parse(r); } catch {}
    try { return JSON.parse(JSON.stringify(window.CATALOG_DATA || null)); } catch { return null; }
  }

  let db = read() || { devices: [], coils: [] };
  let rev = 0;
  let devices = [], coils = [], byId = new Map(), textCache = new Map();
  let itemCtx = null;

  const COIL_NAME = /(^|[^а-яёa-z])(gtx|pnp|tpp|rpm|nrg|gt ?\d|b ?series|z ?coil|mesh|coil|испарител|atomizer|head|sub ?ohm|ceramic|кантал)/;
  const CART_NAME = /(cartridge|картридж|xros series|luxe q|caliburn|novo|pod\b|manto|jellybox|pasito|ursa|orion|eco nano|veco)/;
  const MOD_TYPE = /pod[ -]?mod|box|мод|kit|набор|aio|батарейн/;

  function coilKind(c) {
    if (!c) return "cartridge";
    if (c.consumableSrc === "user" && (c.consumable === "coil" || c.consumable === "cartridge")) return c.consumable;
    const n = norm(c.name), t = norm(c.type);
    if (COIL_NAME.test(n) && !CART_NAME.test(n)) return "coil";
    if (CART_NAME.test(n) && !COIL_NAME.test(n)) return "cartridge";
    if (/испар|coil/.test(t)) return "coil";
    if (/картр|cartridge/.test(t)) return "cartridge";
    if (COIL_NAME.test(n)) return "coil";
    return "cartridge";
  }

  function deviceKind(d) {
    if (!d) return "cartridge";
    if (d.consumableSrc === "user" && (d.consumable === "coil" || d.consumable === "cartridge")) return d.consumable;
    const rel = (d.coils || []).map((id) => byId.get(id)).filter(Boolean);
    if (rel.length) {
      let c = 0, k = 0;
      rel.forEach((r) => { coilKind(r) === "coil" ? k++ : c++; });
      if (k !== c) return k > c ? "coil" : "cartridge";
    }
    if (MOD_TYPE.test(norm(d.type))) return "coil";
    if (rel.length) return coilKind(rel[0]);
    return "cartridge";
  }

  function computeItemCtx() {
    itemCtx = null;
    if (!/item\.html/i.test(location.pathname) && !$("itemRoot")) return;
    const p = new URLSearchParams(location.search);
    const id = p.get("id"), type = p.get("type");
    if (!id) return;
    if (type === "coil") { const c = byId.get(id); itemCtx = c ? coilKind(c) : null; return; }
    const d = db.devices.find((x) => x.id === id);
    itemCtx = d ? deviceKind(d) : null;
  }

  function rebuild() {
    db = read() || { devices: [], coils: [] };
    db.devices = Array.isArray(db.devices) ? db.devices : [];
    db.coils = Array.isArray(db.coils) ? db.coils : [];
    byId = new Map(db.coils.map((c) => [c.id, c]));
    coils = db.coils.map((c) => ({
      id: c.id, kind: coilKind(c),
      keys: [norm(`${c.brand} ${c.name} ${c.resistance || ""}`), norm(`${c.name} ${c.resistance || ""}`), norm(c.name)].filter(Boolean)
    }));
    devices = db.devices.map((d) => ({
      id: d.id, brand: d.brand || "", model: d.model || "", kind: deviceKind(d),
      keys: [norm(`${d.brand} ${d.model}`), norm(d.model)].filter(Boolean)
    }));
    computeItemCtx();
    rev++;
    textCache.clear();
    adminMemo = { key: null, kind: null };
    document.querySelectorAll("[data-vh-kind]").forEach((n) => { n.removeAttribute("data-vh-kind"); n.removeAttribute("data-vh-rev"); });
  }

  function normalizeBase() {
    const src = read();
    if (!src || !Array.isArray(src.devices)) return;
    db = src;
    db.coils = Array.isArray(db.coils) ? db.coils : [];
    byId = new Map(db.coils.map((c) => [c.id, c]));
    let changed = false;
    db.coils.forEach((c) => {
      if (c.consumableSrc === "user") return;
      const k = coilKind(c);
      if (c.consumable !== k || c.consumableSrc !== "auto") { c.consumable = k; c.consumableSrc = "auto"; changed = true; }
    });
    db.devices.forEach((d) => {
      if (d.consumableSrc === "user") return;
      const k = deviceKind(d);
      if (d.consumable !== k || d.consumableSrc !== "auto") { d.consumable = k; d.consumableSrc = "auto"; changed = true; }
    });
    if (changed) { try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch {} }
  }

  /* ================= КОНТЕКСТ ================= */
  function brandKind(name) {
    const list = devices.filter((d) => norm(d.brand) === norm(name));
    if (!list.length) return "mixed";
    const set = new Set(list.map((d) => d.kind));
    return set.size === 1 ? [...set][0] : "mixed";
  }
  function poolKind() {
    const set = new Set(coils.map((c) => c.kind));
    return set.size === 1 ? [...set][0] : "mixed";
  }

  function matchText(txt) {
    const t = norm(txt);
    if (!t) return null;
    if (textCache.has(t)) return textCache.get(t);
    let best = null, len = 0;
    for (const d of devices) for (const k of d.keys) if (k.length > 2 && t.includes(k) && k.length > len) { best = d.kind; len = k.length; }
    if (!best) for (const c of coils) for (const k of c.keys) if (k.length > 3 && t.includes(k) && k.length > len) { best = c.kind; len = k.length; }
    if (textCache.size > 900) textCache.clear();
    textCache.set(t, best);
    return best;
  }

  let adminMemo = { key: null, kind: null };
  function adminDeviceKind() {
    const sel = $("deviceSelect");
    const key = (sel ? sel.value : "") + "|" + norm($("dBrand") ? $("dBrand").value : "") + "|" + norm($("dModel") ? $("dModel").value : "") + "|" + rev;
    if (adminMemo.key === key) return adminMemo.kind;
    const d = currentDevice();
    adminMemo = { key, kind: d ? deviceKind(d) : null };
    return adminMemo.kind;
  }

  const BOX = ".bt-card,.bt-row,.bt-tile,.bt-bhero,.mini-card,.card,.question,.explain,.mistake,.spec,.info-panel,.stage,.compat,.cl-panel,.panel";

  function kindFor(el) {
    if (itemCtx) return itemCtx;
    if (!el || !el.closest) return "mixed";

    if (el.closest("#coilForm")) {
      const cs = $("coilSelect");
      const c = cs ? byId.get(cs.value) : null;
      if (c) return coilKind(c);
    }
    if (el.closest("#deviceForm")) {
      const k = adminDeviceKind();
      if (k) return k;
    }
    if (el.closest("#btKind")) return "mixed";
    if (el.closest("#btSecHead,#btStats,#btCnt,.bt-status,#btCrumbs")) return poolKind();

    const box = el.closest(BOX);
    if (box) {
      if (box.dataset.vhKind && box.dataset.vhRev === String(rev)) return box.dataset.vhKind;
      let k = null;
      const tname = box.querySelector(".bt-tname");
      if (tname) k = brandKind(tname.textContent);
      if (!k && box.classList.contains("bt-bhero")) {
        const h = box.querySelector("#btHeroTitle");
        const name = h ? h.textContent : "";
        k = /все|поиск/i.test(name) ? "mixed" : brandKind(name);
      }
      if (!k) {
        const b = box.querySelector(".bt-cbrand,.brand,.mini-brand");
        const t = box.querySelector(".bt-ctitle,.title,.mini-title,.bt-rmain b");
        k = matchText(`${b ? b.textContent : ""} ${t ? t.textContent : ""}`);
      }
      if (!k) k = matchText(box.innerText || box.textContent || "");
      if (!k) k = "mixed";
      box.dataset.vhKind = k;
      box.dataset.vhRev = String(rev);
      return k;
    }
    const holder = el.closest("#btBody,#catalog,#training,#admin,main") || el.parentElement;
    return matchText(holder && holder.innerText ? holder.innerText.slice(0, 400) : "") || "mixed";
  }

  /* ================= КОРРЕКТОР ================= */
  const SKIP = /^(INPUT|TEXTAREA|SELECT|OPTION|SCRIPT|STYLE|NOSCRIPT|CODE)$/;
  let busy = false, queued = new Set(), rafId = 0;

  function guarded(p) {
    return !p || SKIP.test(p.tagName) || p.isContentEditable || (p.closest && p.closest(KEEP));
  }

  function fixNode(node) {
    const p = node.parentElement;
    if (guarded(p)) return;
    const raw = node.nodeValue;
    if (!raw || raw.length < 3 || !HAS_WORD.test(raw)) return;
    const kind = kindFor(p);
    const out = convert(raw, kind);
    if (out !== raw) node.nodeValue = out;
    agreeLeading(node, kind);
  }

  function fixAttrs(el) {
    if (!el || el.nodeType !== 1 || SKIP.test(el.tagName)) return;
    if (el.closest && el.closest(KEEP_ATTR)) return;
    let kind = null;
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (!v || !HAS_WORD.test(v)) continue;
      if (kind === null) kind = kindFor(el);
      const out = convert(v, kind);
      if (out !== v) el.setAttribute(a, out);
    }
    if (el.tagName === "INPUT" && /^(button|submit|reset)$/i.test(el.type || "")) {
      const v = el.value;
      if (v && HAS_WORD.test(v)) {
        if (kind === null) kind = kindFor(el);
        const out = convert(v, kind);
        if (out !== v) el.value = out;
      }
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return fixNode(root);
    if (root.nodeType !== 1 || SKIP.test(root.tagName)) {
      if (root.nodeType === 1) fixAttrs(root);
      return;
    }
    fixAttrs(root);
    if (root.closest && root.closest(KEEP)) {
      root.querySelectorAll("[placeholder],[title],[aria-label],[alt]").forEach(fixAttrs);
      return;
    }
    root.querySelectorAll("[placeholder],[title],[aria-label],[alt]").forEach(fixAttrs);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (guarded(n.parentElement)) return NodeFilter.FILTER_REJECT;
        return HAS_WORD.test(n.nodeValue || "") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    let n;
    while ((n = w.nextNode())) fixNode(n);
  }

  function flush() {
    rafId = 0;
    const items = [...queued];
    queued.clear();
    busy = true;
    for (const n of items) if (n.isConnected) walk(n);
    busy = false;
  }
  function schedule(n) { queued.add(n); if (!rafId) rafId = requestAnimationFrame(flush); }
  function passAll() {
    document.querySelectorAll("[data-vh-kind]").forEach((n) => { n.removeAttribute("data-vh-kind"); n.removeAttribute("data-vh-rev"); });
    adminMemo = { key: null, kind: null };
    walk(document.body);
  }

  const mo = new MutationObserver((muts) => {
    if (busy) return;
    for (const m of muts) {
      if (m.type === "characterData") { schedule(m.target); continue; }
      if (m.type === "attributes") { schedule(m.target); continue; }
      m.addedNodes && m.addedNodes.forEach((n) => schedule(n));
    }
  });

  /* ================= ПОЛЕ В АДМИНКЕ ================= */
  let picked = null, touched = false;

  function styles() {
    if ($("vhLabelsStyles")) return;
    const st = document.createElement("style");
    st.id = "vhLabelsStyles";
    st.textContent = `
      .lb-field{margin:0 0 16px;padding:14px;border:1px solid var(--border,#2b3037);
        border-radius:var(--radius,14px);background:var(--card2,#191c21)}
      .lb-top{display:flex;flex-wrap:wrap;gap:10px;align-items:baseline;justify-content:space-between;margin-bottom:10px}
      .lb-l{font:900 10px/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.14em;
        text-transform:uppercase;color:var(--muted,#8b929b)}
      .lb-hint{font-size:11px;line-height:1.5;color:var(--muted2,#6a717a)}
      .lb-seg{display:grid;grid-template-columns:1fr 1fr;gap:8px}
      .lb-seg button{padding:12px 14px;border:2px solid var(--border-strong,#454c55);border-radius:var(--radius-sm,10px);
        background:var(--card,#121418);color:var(--muted,#8b929b);cursor:pointer;text-align:left;
        font:800 13px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;transition:.16s}
      .lb-seg button:hover{border-color:var(--accent,#fff);color:var(--text,#f4f6f8)}
      .lb-seg button b{display:block;font-size:13px;font-weight:900}
      .lb-seg button span{display:block;margin-top:4px;font-size:10.5px;font-weight:700;opacity:.75}
      .lb-seg button[aria-pressed="true"]{background:var(--accent,#fff);color:var(--ink,#08090b);border-color:var(--accent,#fff)}
      .lb-foot{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px}
      .lb-auto{padding:7px 12px;border:1px solid var(--border-strong,#454c55);border-radius:999px;
        background:transparent;color:var(--muted,#8b929b);font:800 11px/1 system-ui,sans-serif;
        letter-spacing:.06em;text-transform:uppercase;cursor:pointer;transition:.16s}
      .lb-auto:hover{border-color:var(--accent,#fff);color:var(--text,#f4f6f8)}
      .lb-count{font-size:11px;font-weight:700;color:var(--muted2,#6a717a)}
      .lb-sample{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
      .lb-sample span{padding:4px 8px;border:1px solid var(--border,#2b3037);border-radius:999px;
        font:700 10.5px/1 ui-monospace,Menlo,Consolas,monospace;color:var(--muted,#8b929b)}
      @media (max-width:560px){.lb-seg{grid-template-columns:1fr}}
    `;
    document.head.appendChild(st);
  }

  function paintSeg() {
    const seg = $("lbSeg");
    if (!seg) return;
    [...seg.children].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.kind === picked)));
    const c = $("lbCount");
    if (c) {
      const n = ($("coilChecks") ? $("coilChecks").querySelectorAll("input:checked") : []).length;
      c.textContent = picked ? `В тексте будет: «${n} ${plural(n, picked)}»` : "Выбери, что устанавливается в устройство";
    }
    const s = $("lbSample");
    if (s && picked) s.innerHTML = [1, 2, 4, 5, 11, 21].map((n) => `<span>${n} ${plural(n, picked)}</span>`).join("");
  }

  function currentDevice() {
    const id = $("deviceSelect") ? $("deviceSelect").value : "";
    if (id) { const d = db.devices.find((x) => x.id === id); if (d) return d; }
    const brand = ($("dBrand") ? $("dBrand").value : "").trim();
    const model = ($("dModel") ? $("dModel").value : "").trim();
    if (brand && model) return db.devices.find((x) => norm(x.brand) === norm(brand) && norm(x.model) === norm(model)) || null;
    return null;
  }

  function syncFromDevice() {
    db = read() || db;
    byId = new Map((db.coils || []).map((c) => [c.id, c]));
    const d = currentDevice();
    if (d) { picked = deviceKind(d); touched = d.consumableSrc === "user"; }
    else if (!touched) { picked = MOD_TYPE.test(norm($("dType") ? $("dType").value : "")) ? "coil" : "cartridge"; }
    adminMemo = { key: null, kind: null };
    paintSeg();
  }

  function applyToDevice(force) {
    const d = currentDevice();
    if (!d || !picked) return;
    const fresh = read();
    if (!fresh || !Array.isArray(fresh.devices)) return;
    const target = fresh.devices.find((x) => x.id === d.id);
    if (!target) return;
    if (target.consumable === picked && target.consumableSrc === "user" && !force) return;
    target.consumable = picked;
    target.consumableSrc = "user";
    try { localStorage.setItem(DB_KEY, JSON.stringify(fresh)); } catch {}
    rebuild();
    passAll();
  }

  function buildField() {
    const form = $("deviceForm");
    if (!form || $("lbField")) return;

    const box = document.createElement("div");
    box.id = "lbField";
    box.className = "lb-field";
    box.setAttribute("data-vh-keep", "1");
    box.innerHTML = `
      <div class="lb-top">
        <span class="lb-l">Что использует устройство</span>
        <span class="lb-hint">Влияет на слово и склонение в каталоге, карточке и тренажёре</span>
      </div>
      <div class="lb-seg" id="lbSeg">
        <button type="button" data-kind="cartridge" aria-pressed="false"><b>Картридж</b><span>Сменный бак целиком · XROS, Luxe Q, Novo</span></button>
        <button type="button" data-kind="coil" aria-pressed="false"><b>Испаритель</b><span>Сменная голова в баке · GTX, PnP, B Series</span></button>
      </div>
      <div class="lb-foot">
        <button class="lb-auto" id="lbAuto" type="button">Определить автоматически</button>
        <span class="lb-count" id="lbCount"></span>
      </div>
      <div class="lb-sample" id="lbSample"></div>`;

    const checks = $("coilChecks");
    if (checks) checks.setAttribute("data-vh-keep", "1");
    const anchor = checks ? (checks.closest("label") || checks.parentElement) : form.querySelector(".form-actions");
    if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(box, anchor);
    else form.appendChild(box);

    $("lbSeg").addEventListener("click", (e) => {
      const b = e.target.closest("[data-kind]");
      if (!b) return;
      picked = b.dataset.kind; touched = true;
      paintSeg(); applyToDevice(true);
    });

    $("lbAuto").addEventListener("click", () => {
      const d = currentDevice();
      if (d) { const clone = Object.assign({}, d); clone.consumableSrc = "auto"; picked = deviceKind(clone); }
      else picked = MOD_TYPE.test(norm($("dType") ? $("dType").value : "")) ? "coil" : "cartridge";
      touched = true; paintSeg(); applyToDevice(true);
    });

    if (checks) checks.addEventListener("change", () => { if (!touched) syncFromDevice(); else paintSeg(); });
    if ($("dType")) $("dType").addEventListener("change", () => { if (!touched) syncFromDevice(); });
    if ($("deviceSelect")) $("deviceSelect").addEventListener("change", () => { touched = false; setTimeout(() => { syncFromDevice(); passAll(); }, 0); });
    form.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b && /новое|новый|создать|очистить/i.test(b.textContent || "")) { touched = false; setTimeout(syncFromDevice, 30); }
    });

    let snap = null;
    form.addEventListener("submit", () => {
      snap = { brand: ($("dBrand") ? $("dBrand").value : "").trim(), model: ($("dModel") ? $("dModel").value : "").trim(), kind: picked };
    }, true);
    form.addEventListener("submit", () => {
      setTimeout(() => {
        if (!snap || !snap.kind) return;
        const fresh = read();
        if (!fresh || !Array.isArray(fresh.devices)) return;
        const d = fresh.devices.find((x) => norm(x.brand) === norm(snap.brand) && norm(x.model) === norm(snap.model));
        if (d) {
          d.consumable = snap.kind;
          d.consumableSrc = "user";
          try { localStorage.setItem(DB_KEY, JSON.stringify(fresh)); } catch {}
        }
        rebuild(); passAll(); syncFromDevice();
        snap = null;
      }, 0);
    });

    syncFromDevice();
  }

  /* ================= ЦИКЛ ================= */
  function onDb() { rebuild(); passAll(); if ($("lbField")) syncFromDevice(); }

  function boot() {
    styles();
    rebuild();
    buildField();
    passAll();
    mo.observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ["placeholder", "title", "aria-label", "alt", "value"]
    });
    setTimeout(passAll, 600);
    setTimeout(passAll, 2000);
  }

  normalizeBase();
  rebuild();

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();

  window.addEventListener("vh:db", onDb);
  window.addEventListener("storage", (e) => { if (e.key === DB_KEY) onDb(); });
  window.addEventListener("pageshow", (e) => { if (e.persisted) { rebuild(); passAll(); } });
  window.addEventListener("pagehide", () => { mo.disconnect(); cancelAnimationFrame(rafId); });

  window.VHLabels = {
    kindOf: (id) => { const d = db.devices.find((x) => x.id === id); return d ? deviceKind(d) : null; },
    word: (n, kind) => `${n} ${plural(n, kind)}`,
    plural, convert, agree, dedupe, rebuild: onDb,
    get pool() { return poolKind(); }
  };
})();
