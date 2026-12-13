(() => {
  "use strict";

  const host = document.getElementById("catalog");
  if (!host || document.getElementById("btRoot")) return;

  const P = window.VHPerf, L = window.VHParts;
  const EXTRA = window.VHKinds || {};
  const PREF_KEY = "vh_brutal_pref_v1", PAGE = 48;
  const $ = (id) => document.getElementById(id);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m]));
  const norm = (s) => String(s || "").toLowerCase().replace(/ё/g, "е");
  const pad = (n) => String(n).padStart(2, "0");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const money = (n) => { const v = Number(n || 0); return v ? `${v.toLocaleString("ru-RU")} ₽` : "ЦЕНА НЕ УКАЗАНА"; };
  const resNum = (r) => { const m = String(r || "").match(/\d+(?:\.\d+)?/); return m ? parseFloat(m[0]) : 999; };
  const fmtRes = (r) => {
    const s = String(r || "").trim();
    if (!s || /Ω/.test(s)) return s;
    const m = s.match(/\d+(?:\.\d+)?/);
    if (!m) return s;
    const n = parseFloat(m[0]);
    return s.replace(m[0], Number.isInteger(n) ? n.toFixed(1) : String(parseFloat(n.toFixed(2)))) + "Ω";
  };
  const itemUrl = (k, id) => `item.html?type=${k === "devices" ? "device" : k === "coils" ? "coil" : k}&id=${encodeURIComponent(id)}`;

  const FB = {
    device: ["устройство", "устройства", "устройство", "устройством", "устройстве", "устройства", "устройств"],
    cartridge: ["картридж", "картриджа", "картридж", "картриджем", "картридже", "картриджи", "картриджей"],
    coil: ["испаритель", "испарителя", "испаритель", "испарителем", "испарителе", "испарители", "испарителей"],
    part: ["расходник", "расходника", "расходник", "расходником", "расходнике", "расходники", "расходников"],
    piece: ["позиция", "позиции", "позиции", "позицией", "позиции", "позиции", "позиций"]
  };
  function fi(n) {
    const v = Math.abs(Math.trunc(Number(n) || 0)), a = v % 100, b = v % 10;
    if (a > 10 && a < 20) return 6;
    if (b === 1) return 0;
    if (b > 1 && b < 5) return 1;
    return 6;
  }
  const word = (n, k) => L ? L.word(n, k) : (FB[k] || FB.part)[fi(n)];
  const cntU = (n, k) => `${Number(n) || 0} ${word(n, k)}`.toUpperCase();
  const nomU = (k) => (L ? L.nomPl(k) : (FB[k] || FB.part)[5]).toUpperCase();
  const genU = (k) => (L ? L.genPl(k) : (FB[k] || FB.part)[6]).toUpperCase();
  const abbr = (k) => L ? L.abbr(k) : ({ cartridge: "КАРТР.", coil: "ИСПАР.", part: "РАСХОД.", device: "УСТР." })[k] || "РАСХОД.";
  const supOf = (e) => L ? L.kindOfDevice(e) : "cartridge";
  const partOf = (e) => L ? L.kindOfPart(e) : "cartridge";
  const brandSup = (n) => L ? L.brandKind(n) : "part";
  const poolSup = () => L ? L.poolKind() : "part";

  const PROV = Object.assign({}, EXTRA);
  const KINDS = ["devices", "coils"].concat(Object.keys(PROV).filter((k) => PROV[k] && PROV[k].make));
  const isFlat = (k) => Boolean(PROV[k]);
  function units(k) {
    if (k === "devices") return [nomU("device"), genU("device")];
    if (k === "coils") { const s = poolSup(); return [nomU(s), genU(s)]; }
    return [PROV[k].unitNom || "ПОЗИЦИИ", PROV[k].unitGen || "ПОЗИЦИЙ"];
  }
  function countU(k, n) {
    if (k === "devices") return cntU(n, "device");
    if (k === "coils") return cntU(n, poolSup());
    return PROV[k].cnt ? PROV[k].cnt(n) : cntU(n, "piece");
  }

  const INIT = { vaporesso: "VP", voopoo: "VO", geekvape: "GV", rincoe: "RC", smoant: "SM", brusko: "BR", lostvape: "LV", plonq: "PL", smok: "SK", joyetech: "JT", elfbar: "EB", darkside: "DS", hoob: "HB", mattpear: "MP", alphahookah: "AH", dsh: "DH", union: "UN", zeus: "ZS", craft: "CR", kolba: "KL", upgradeform: "UF", oblako: "OB", moon: "MN", werkbund: "WB", gusto: "GS", ceramo: "CE", nano: "NN" };
  function mono(b) {
    const k = norm(b).replace(/[^a-zа-я0-9]/g, "");
    if (INIT[k]) return INIT[k];
    const p = String(b || "").trim().split(/\s+/).filter(Boolean);
    return p.length > 1 ? (p[0][0] + p[1][0]).toUpperCase() : String(b || "?").trim().slice(0, 2).toUpperCase();
  }
  function imgUrl(src) {
    if (!src) return "";
    if (/^(https?:|data:|blob:)/i.test(src)) return src;
    try { return new URL(src, document.baseURI).href; } catch { return src; }
  }
  function hi(text, q) {
    const t = String(text || "");
    if (!q) return esc(t);
    let out = esc(t);
    norm(q).split(/\s+/).filter((x) => x.length > 1).forEach((tk) => {
      const i = out.toLowerCase().indexOf(tk);
      if (i < 0) return;
      out = out.slice(0, i) + "<mark>" + out.slice(i, i + tk.length) + "</mark>" + out.slice(i + tk.length);
    });
    return out;
  }

  const readDb = () => P ? P.db() : (() => { try { return JSON.parse(localStorage.getItem("vape_academy_catalog_v6")) || window.CATALOG_DATA; } catch { return window.CATALOG_DATA || { devices: [], coils: [] }; } })();
  let db = readDb();
  let IDX = {}, idxRev = -1, tileRev = -1, lastCols = 0;
  const cardCache = new Map(), rowCache = new Map(), tileCache = new Map();

  function buildIndex() {
    const rev = (P ? P.rev : 0) + ":" + (L ? L.rev : 0) + ":" + (window.VHKindsRev || 0);
    if (rev === idxRev) return;
    idxRev = rev;
    db = readDb();
    const coilMap = new Map((db.coils || []).map((c) => [c.id, c]));
    const devOf = new Map();
    (db.devices || []).forEach((d) => (d.coils || []).forEach((cid) => {
      if (!devOf.has(cid)) devOf.set(cid, []);
      devOf.get(cid).push(d);
    }));
    const base = (x, kind, o) => {
      const title = o.title, m = String(x.id || "").match(/-(\d{13})-/);
      const image = x.image || (Array.isArray(x.images) && x.images.find(Boolean)) || "";
      const src = image ? imgUrl(image) : (o.art || "");
      return {
        id: x.id, kind, raw: x, brand: x.brand || "БЕЗ БРЕНДА", title,
        label: `${x.brand || ""} ${title}`.trim(), key: norm(`${x.brand || ""} ${title}`),
        price: Number(x.price || 0), type: o.type || "", image, src,
        popular: !!x.popular, n: o.n || 0, rel: o.rel || "", badge: o.badge || "",
        res: o.res || 0, fresh: m ? Number(m[1]) : 0,
        hay: norm([x.brand, title, o.type, o.hay || "", x.price, x.description].join(" "))
      };
    };
    IDX = {};
    IDX.devices = (db.devices || []).map((x) => {
      const rel = (x.coils || []).map((id) => coilMap.get(id)).filter(Boolean);
      const sup = supOf(x), names = [...new Set(rel.map((y) => y.name))];
      return base(x, "devices", {
        title: String(x.model || ""), type: x.type || "", n: rel.length,
        rel: rel.length ? `<b>${rel.length}</b> ${abbr(sup)} · ${esc(names.slice(0, 2).join(", "))}${names.length > 2 ? " +" + (names.length - 2) : ""}` : `<b>СОВМЕСТИМОСТЬ НЕ ЗАПОЛНЕНА</b>`,
        badge: cntU(rel.length, sup), hay: rel.map((y) => `${y.brand} ${y.name} ${y.resistance || ""}`).join(" ")
      });
    });
    IDX.coils = (db.coils || []).map((x) => {
      const rel = devOf.get(x.id) || [];
      return base(x, "coils", {
        title: `${x.name || ""} ${fmtRes(x.resistance)}`.trim(), type: x.type || "", n: rel.length,
        rel: rel.length ? `<b>${rel.length}</b> УСТР. · ${esc(rel.slice(0, 2).map((y) => y.model).join(", "))}${rel.length > 2 ? " +" + (rel.length - 2) : ""}` : `<b>НЕТ ПРИВЯЗАННЫХ УСТРОЙСТВ</b>`,
        badge: cntU(rel.length, "device"), res: resNum(x.resistance),
        hay: rel.map((y) => `${y.brand} ${y.model}`).join(" ") + " " + (x.resistance || "")
      });
    });
    Object.keys(PROV).forEach((k) => { IDX[k] = (Array.isArray(db[k]) ? db[k] : []).map((x) => base(x, k, PROV[k].make(x))); });
    cardCache.clear(); rowCache.clear(); tileRev = -1;
  }

  const DEF = { brand: null, kind: "devices", q: "", sort: "az", view: "grid", hit: false, facets: {}, toggles: {}, price: null };
  let S = JSON.parse(JSON.stringify(DEF)), limit = PAGE;
  let prefs = { kind: "devices", sort: "az", view: "grid" };
  try { const p = JSON.parse(localStorage.getItem(PREF_KEY) || "{}"); ["kind", "sort", "view"].forEach((k) => { if (p[k] !== undefined && (k !== "kind" || KINDS.includes(p[k]))) prefs[k] = p[k]; }); } catch {}
  Object.assign(S, prefs);
  if (!KINDS.includes(S.kind)) S.kind = "devices";
  const savePref = () => { prefs = { kind: S.kind, sort: S.sort, view: S.view }; try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch {} };
  const pool = () => IDX[S.kind] || [];
  const showcase = () => !isFlat(S.kind) && !S.brand && !S.q.trim();

  function priceBounds() {
    const p = pool().map((x) => x.price).filter((v) => v > 0);
    return p.length ? { min: Math.min(...p), max: Math.max(...p) } : { min: 0, max: 0 };
  }
  function syncPrice(reset) {
    const b = priceBounds();
    if (!S.price?.on || reset) S.price = { min: b.min, max: b.max, on: false };
    S.price.min = clamp(S.price.min, b.min, b.max);
    S.price.max = clamp(S.price.max, b.min, b.max);
    if (S.price.min > S.price.max) S.price.min = S.price.max;
    if (S.price.min <= b.min && S.price.max >= b.max) S.price.on = false;
    return b;
  }
  function resetFlat() {
    clearTimeout(qT);
    S.brand = null; S.q = ""; S.hit = false; S.facets = {}; S.toggles = {};
    syncPrice(true); limit = PAGE; render(); syncHash(false);
  }

  [...host.children].forEach((n) => { n.hidden = true; n.dataset.btLegacy = "1"; });
  const root = document.createElement("div");
  root.id = "btRoot"; root.className = "bt-root";
  root.setAttribute("data-vh-keep", "1");
  root.innerHTML = `
    <div class="bt-bar" id="btBar">
      <div class="bt-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg>
        <input id="btQ" aria-label="Поиск по каталогу" type="search" placeholder="ПОИСК ПО КАТАЛОГУ…" autocomplete="off" spellcheck="false">
        <button class="bt-clr" id="btQC" aria-label="Очистить поиск" type="button" hidden>✕</button>
      </div>
      <div class="bt-pills" id="btKind"></div>
      <select class="bt-sel" id="btSort"></select>
      <div class="bt-pills bt-pills--ic" id="btView"><button type="button" aria-label="Плитки" data-v="grid">▦</button><button type="button" aria-label="Список" data-v="list">☰</button></div>
      <button class="bt-ib" id="btHit" type="button">ХИТ</button>
      <button class="bt-ib" id="btReset" type="button">СБРОС</button>
      <span class="bt-cnt" id="btCnt"></span>
    </div>
    <nav class="bt-crumbs" id="btCrumbs"></nav>
    <div id="btShow">
      <div class="bt-head"><h2>ВЫБЕРИ<br>БРЕНД</h2></div>
      <div class="bt-brands" id="btBrands"></div>
      <div class="bt-sechead" id="btSecHead"><h3 id="btSecTitle"></h3><span id="btSecCount"></span></div>
      <div class="bt-grid" id="btFeat"></div>
    </div>
    <div id="btListView" hidden>
      <div class="bt-bhero">
        <div class="bt-mono" id="btHeroMono"></div>
        <div class="bt-bhero-t"><h2 id="btHeroTitle"></h2><p id="btHeroSub"></p></div>
        <button class="bt-back" type="button" data-home="1" id="btBack">← ВСЕ БРЕНДЫ</button>
      </div>
      <div id="btFilters"></div>
      <div id="btActive"></div>
      <div class="bt-stats" id="btStats">
        <span>ПОДХОДИТ <b id="btS1"></b></span><span>В БАЗЕ <b id="btS2"></b></span>
        <span>БРЕНДОВ В ВЫДАЧЕ <b id="btS3"></b></span><span>С ФОТО <b id="btS4"></b></span>
      </div>
      <div class="bt-grid" id="btGrid"></div>
      <div class="bt-list" id="btRows" hidden></div>
      <div class="bt-empty" id="btEmpty" hidden><b>НИЧЕГО НЕ НАЙДЕНО</b><p id="btEmptyText"></p><button class="bt-btn" type="button" data-home="1" id="btEmptyBtn">К ПРОИЗВОДИТЕЛЯМ</button></div>
    </div>
    <div class="bt-more" id="btMore" hidden><button class="bt-btn" id="btMoreB" type="button"></button></div>
    <div id="btSentinel" style="height:1px"></div>
    <div class="bt-status">
      <span>© V&amp;H · КАТАЛОГ ОБУЧЕНИЯ</span>
      <span class="bt-live"><i></i>БАЗА АКТИВНА</span>
      <span id="btStatTotal"></span><span id="btStatBuild"></span>
    </div>`;
  host.appendChild(root);

  const kindBox = $("btKind");
  KINDS.forEach((k) => {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.k = k;
    b.textContent = k === "devices" ? "УСТРОЙСТВА" : k === "coils" ? "" : (PROV[k].pill || k.toUpperCase());
    kindBox.appendChild(b);
  });

  const featCss = document.createElement("style");
  featCss.id = "btFeatCss";
  featCss.textContent = `
    #btFeat{grid-template-columns:repeat(4,1fr)}
    .bt-alltxt{white-space:nowrap;min-width:0;max-width:100%;overflow:hidden}
    .bt-tile>div{min-width:0;max-width:100%}
    .bt-filters{display:flex;flex-wrap:wrap;gap:16px;padding:14px;margin-bottom:16px;border:2px solid var(--line2);background:var(--tile);position:relative}
    .bt-filters::before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(45deg,transparent 0 8px,var(--hatch) 8px 9px)}
    .bt-fg{position:relative;min-width:168px;flex:1}
    .bt-fg h4{margin:0 0 8px;font-size:9px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;color:var(--dim)}
    .bt-chips{display:flex;flex-wrap:wrap;gap:5px;max-height:106px;overflow-y:auto;padding-right:3px;scrollbar-width:thin;scrollbar-color:var(--fg) var(--tile)}
    .bt-chips::-webkit-scrollbar{width:8px}
    .bt-chips::-webkit-scrollbar-track{background:var(--tile);border-left:1px solid var(--line2)}
    .bt-chips::-webkit-scrollbar-thumb{background:var(--fg);border:2px solid var(--tile)}
    .bt-chips::-webkit-scrollbar-thumb:hover{background:var(--dim)}
    .bt-chip{padding:6px 10px;border:1.5px solid var(--line2);background:var(--bg);color:var(--dim);font-size:10.5px;font-weight:800;letter-spacing:.04em;cursor:pointer;transition:.14s;white-space:nowrap}
    .bt-chip:hover{border-color:var(--fg);color:var(--fg)}
    .bt-chip.on{background:var(--fg);color:var(--bg);border-color:var(--fg)}
    .bt-chip i{font-style:normal;opacity:.6;margin-left:5px;font-variant-numeric:tabular-nums}
    .bt-range{display:flex;flex-direction:column;gap:6px}
    .bt-range b{font-size:11px;font-weight:900;font-variant-numeric:tabular-nums}
    .bt-range input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:16px;margin:0;background:none;cursor:pointer}
    .bt-range input[type=range]::-webkit-slider-runnable-track{height:4px;background:var(--line2)}
    .bt-range input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;margin-top:-5px;background:var(--fg);border:2px solid var(--bg)}
    .bt-range input[type=range]::-moz-range-track{height:4px;background:var(--line2)}
    .bt-range input[type=range]::-moz-range-thumb{width:12px;height:12px;background:var(--fg);border:2px solid var(--bg)}
    .bt-active{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
    .bt-tagx{display:inline-flex;align-items:center;gap:7px;padding:6px 11px;border:1.5px solid var(--fg);background:transparent;color:var(--fg);font-size:10.5px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;transition:.14s}
    .bt-tagx:hover{background:var(--fg);color:var(--bg)}
    @media (max-width:820px){#btFeat{grid-template-columns:repeat(2,1fr)}.bt-fg{min-width:100%}}
    @media (max-width:420px){#btFeat{grid-template-columns:1fr}}`;
  document.head.appendChild(featCss);

  function fitLabels() {
    const list = $("btBrands") ? $("btBrands").querySelectorAll(".bt-alltxt") : [];
    list.forEach((el) => {
      el.style.fontSize = "";
      const avail = el.clientWidth;
      if (!avail) return;
      if (el.scrollWidth > avail) {
        const size = parseFloat(getComputedStyle(el).fontSize) || 22;
        el.style.fontSize = Math.max(9, Math.floor(size * avail / el.scrollWidth)) + "px";
      }
    });
  }
  const scheduleFit = () => (P ? P.frame : requestAnimationFrame)(fitLabels);

  function loadCover(node, entry) {
    const img = node.querySelector("img");
    if (!img) return;
    img.alt = entry.title;
    // Keep the node alive while Pages is deploying and PhotoFix tries alternate hosts.
    img.dataset.pfSkip = "1";
    const remaining = Array.isArray(entry.raw.images) ? entry.raw.images.filter(Boolean).map(imgUrl) : [];
    const sources = [...new Set([entry.src, ...remaining])];
    let urls = [];
    function next() {
      if (!urls.length && sources.length) {
        const src = sources.shift();
        urls = window.VHPhotoFix?.candidates(src) || [src];
      }
      if (!urls.length) {
        img.parentElement?.classList.remove("has");
        img.remove();
        return;
      }
      const url = urls.shift();
      if (P) P.img(img, url);
      else img.src = url;
    }
    img.onerror = next;
    next();
  }

  function makeCard(e) {
    const a = document.createElement("a");
    a.className = "bt-card";
    a.href = itemUrl(e.kind, e.id);
    a.innerHTML = `${e.popular ? '<span class="bt-hit">ХИТ</span>' : ""}
      <div class="bt-photo${e.src ? " has" : ""}">${e.src ? "<img>" : ""}<b>${esc(e.title)}</b></div>
      <div class="bt-cbody">
        <div class="bt-cbrand"></div><div class="bt-ctitle"></div>
        <div class="bt-ctype">${esc(e.type)}</div>
        <div class="bt-cprice">${money(e.price)}</div>
        ${e.rel ? `<div class="bt-clinks">${e.rel}</div>` : ""}
        <div class="bt-cfoot"><span class="bt-step">${esc(e.badge || "—")}</span><span class="bt-start">ОТКРЫТЬ</span></div>
      </div>`;
    loadCover(a, e);
    a._b = a.querySelector(".bt-cbrand"); a._t = a.querySelector(".bt-ctitle"); a._q = null;
    return a;
  }
  function makeRow(e) {
    const a = document.createElement("a");
    a.className = "bt-row";
    a.href = itemUrl(e.kind, e.id);
    a.innerHTML = `<div class="bt-thumb${e.src ? " has" : ""}">${e.src ? "<img>" : ""}<b>${esc(e.title)}</b></div>
      <div class="bt-rmain"><b></b><span class="bt-rsub">${esc(e.type)}${e.popular ? " · ХИТ" : ""}</span></div>
      <span class="bt-rlinks">${esc(e.badge || "")}</span><span class="bt-rprice">${money(e.price)}</span><span class="bt-rgo">→</span>`;
    loadCover(a, e);
    a._t = a.querySelector(".bt-rmain b"); a._q = null;
    return a;
  }
  const getCard = (e) => { const k = e.kind + ":" + e.id; let n = cardCache.get(k); if (!n) { n = makeCard(e); cardCache.set(k, n); } return n; };
  const getRow = (e) => { const k = e.kind + ":" + e.id; let n = rowCache.get(k); if (!n) { n = makeRow(e); rowCache.set(k, n); } return n; };
  function highlight(node, e, q, isRow) {
    if (node._q === q) return;
    node._q = q;
    if (isRow) node._t.innerHTML = hi(e.label, q);
    else { node._b.innerHTML = hi(e.brand, q); node._t.innerHTML = hi(e.title, q); }
  }
  function reconcile(box, nodes) {
    for (let i = 0; i < nodes.length; i++) { const cur = box.children[i]; if (cur !== nodes[i]) box.insertBefore(nodes[i], cur || null); }
    while (box.children.length > nodes.length) box.removeChild(box.lastElementChild);
  }

  const BASE_CMP = {
    az: (a, b) => a.key.localeCompare(b.key, "ru"), za: (a, b) => b.key.localeCompare(a.key, "ru"),
    cheap: (a, b) => a.price - b.price || a.key.localeCompare(b.key, "ru"),
    rich: (a, b) => b.price - a.price || a.key.localeCompare(b.key, "ru"),
    hot: (a, b) => Number(b.popular) - Number(a.popular) || a.key.localeCompare(b.key, "ru"),
    fresh: (a, b) => b.fresh - a.fresh || a.key.localeCompare(b.key, "ru"),
    ohm: (a, b) => a.res - b.res || a.key.localeCompare(b.key, "ru"),
    links: (a, b) => b.n - a.n || a.key.localeCompare(b.key, "ru"),
    brand: (a, b) => String(a.brand).localeCompare(String(b.brand), "ru") || a.key.localeCompare(b.key, "ru")
  };
  const cmpFor = () => Object.assign({}, BASE_CMP, (PROV[S.kind] && PROV[S.kind].sorts) ? PROV[S.kind].sorts.reduce((m, s) => (m[s.v] = s.cmp, m), {}) : {});
  function results() {
    const tk = norm(S.q).split(/\s+/).filter(Boolean);
    let list = pool();
    if (S.brand && S.brand !== "*") list = list.filter((x) => x.brand === S.brand);
    if (S.hit) list = list.filter((x) => x.popular);
    if (isFlat(S.kind)) {
      const p = PROV[S.kind];
      (p.facets || []).forEach((f) => {
        const set = S.facets[f.f];
        if (set && set.length) list = list.filter((e) => set.includes(e.raw ? e.raw[f.f] : undefined));
      });
      (p.toggles || []).forEach((t) => { if (S.toggles[t.f]) list = list.filter((e) => Boolean(e.raw && e.raw[t.f])); });
      if (S.price?.on) list = list.filter(e => e.price > 0 && e.price >= S.price.min && e.price <= S.price.max);
    }
    if (tk.length) list = list.filter((x) => tk.every((t) => x.hay.includes(t)));
    return list.slice().sort(cmpFor()[S.sort] || BASE_CMP.az);
  }
  function brandStats() {
    const map = new Map();
    pool().forEach((x) => {
      let r = map.get(x.brand);
      if (!r) map.set(x.brand, r = { name: x.brand, count: 0, min: 0, hits: 0 });
      r.count++;
      if (x.price && (!r.min || x.price < r.min)) r.min = x.price;
      if (x.popular) r.hits++;
    });
    return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ru"));
  }
  const featCols = () => matchMedia("(max-width:420px)").matches ? 1 : matchMedia("(max-width:820px)").matches ? 2 : 4;

  let draggingPrice = false;
  function renderFilters() {
    const box = $("btFilters"), act = $("btActive");
    if (!isFlat(S.kind)) { box.innerHTML = ""; act.innerHTML = ""; return; }
    const p = PROV[S.kind], b = syncPrice();
    const counts = (f) => {
      const m = new Map();
      pool().forEach((e) => { const v = e.raw ? e.raw[f] : null; if (v) m.set(v, (m.get(v) || 0) + 1); });
      return m;
    };
    if (!draggingPrice) box.innerHTML = `<div class="bt-filters">
      ${(p.facets || []).map((f) => {
        const c = counts(f.f), vals = [...c.keys()].sort((a, z) => String(a).localeCompare(String(z), "ru"));
        const on = S.facets[f.f] || [];
        return `<div class="bt-fg"><h4>${esc(f.t)}</h4><div class="bt-chips">${vals.map((v) => `<button class="bt-chip${on.includes(v) ? " on" : ""}" type="button" data-facet="${esc(f.f)}" data-val="${esc(v)}">${esc(v)}<i>${c.get(v)}</i></button>`).join("")}</div></div>`;
      }).join("")}
      <div class="bt-fg"><h4>Отборы</h4><div class="bt-chips">
        <button class="bt-chip${S.hit ? " on" : ""}" type="button" data-toggle="hit">ХИТ</button>
        ${(p.toggles || []).map((t) => `<button class="bt-chip${S.toggles[t.f] ? " on" : ""}" type="button" data-toggle="${esc(t.f)}">${esc(t.t)}</button>`).join("")}
      </div></div>
      <div class="bt-fg"><h4>Цена</h4><div class="bt-range">
        <b>${S.price.min.toLocaleString("ru-RU")} — ${S.price.max.toLocaleString("ru-RU")} ₽</b>
        <input type="range" aria-label="Минимальная цена" data-range="min" min="${b.min}" max="${b.max}" step="100" value="${S.price.min}" ${b.max <= b.min ? "disabled" : ""}>
        <input type="range" aria-label="Максимальная цена" data-range="max" min="${b.min}" max="${b.max}" step="100" value="${S.price.max}" ${b.max <= b.min ? "disabled" : ""}>
      </div></div>
    </div>`;

    if (draggingPrice) {
      box.querySelector(".bt-range b").textContent = S.price.min.toLocaleString("ru-RU") + " — " + S.price.max.toLocaleString("ru-RU") + " ₽";
    }
    const chips = [];
    if (S.q) chips.push(["q", "Поиск", S.q]);
    if (S.brand && S.brand !== "*") chips.push(["brand", "Бренд", S.brand]);
    (p.facets || []).forEach((f) => (S.facets[f.f] || []).forEach((v) => chips.push([`facet:${f.f}:${v}`, f.t, v])));
    if (S.hit) chips.push(["toggle:hit", "Отбор", "ХИТ"]);
    (p.toggles || []).forEach((t) => { if (S.toggles[t.f]) chips.push([`toggle:${t.f}`, "Отбор", t.t]); });
    if (S.price.on) chips.push(["price", "Цена", `${S.price.min}–${S.price.max} ₽`]);
    act.innerHTML = chips.length ? `<div class="bt-active">${chips.map(([id, l, v]) => `<button class="bt-tagx" type="button" data-drop="${esc(id)}">${esc(l)}: ${esc(v)} ✕</button>`).join("")}<button class="bt-tagx" type="button" data-drop="all">СБРОСИТЬ ВСЁ</button></div>` : "";
  }

  function render() {
    buildIndex();
    const k = S.kind, [unitNom, unitGen] = units(k), flat = isFlat(k);
    kindBox.querySelector('[data-k="coils"]').textContent = nomU(poolSup());
    [...kindBox.children].forEach((b) => b.classList.toggle("on", b.dataset.k === k));
    if ($("btQ").value !== S.q) $("btQ").value = S.q;
    $("btQC").hidden = !S.q;
    [...$("btView").children].forEach((b) => b.classList.toggle("on", b.dataset.v === S.view));
    $("btHit").classList.toggle("on", S.hit);

    const sorts = [["az", "А → Я"], ["za", "Я → А"], ["cheap", "ЦЕНА ↑"], ["rich", "ЦЕНА ↓"], ["hot", "СНАЧАЛА ХИТ"], ["fresh", "СНАЧАЛА НОВЫЕ"]];
    if (!flat) sorts.push(["links", "БОЛЬШЕ СВЯЗЕЙ"]);
    if (flat) sorts.splice(2, 0, ["brand", "ПО БРЕНДУ"]);
    if (k === "coils") sorts.splice(4, 0, ["ohm", "СОПРОТИВЛЕНИЕ ↑"]);
    if (PROV[k] && PROV[k].sorts) PROV[k].sorts.forEach((s) => sorts.push([s.v, s.t]));
    if (!sorts.some(([v]) => v === S.sort)) S.sort = "az";
    const sel = $("btSort");
    if (sel.dataset.k !== k) { sel.dataset.k = k; sel.innerHTML = sorts.map(([v, t]) => `<option value="${v}">${t}</option>`).join(""); }
    sel.value = S.sort;

    const crumbs = flat ? [`<b>${unitNom}</b>`] : [`<button type="button" data-home="1">ПРОИЗВОДИТЕЛИ</button>`];
    if (S.brand === "*") crumbs.push(`<i>/</i><b>ВСЕ ${unitNom}</b>`);
    else if (S.brand) crumbs.push(`<i>/</i><b>${esc(S.brand)}</b>`);
    else if (S.q.trim()) crumbs.push(`<i>/</i><b>ПОИСК</b>`);
    $("btCrumbs").innerHTML = crumbs.join("");

    $("btStatTotal").textContent = `ПОЗИЦИЙ: ${KINDS.reduce((s, kk) => s + (IDX[kk] || []).length, 0)}`;
    const upd = db.meta && db.meta.updatedAt ? new Date(db.meta.updatedAt) : null;
    $("btStatBuild").textContent = upd && !isNaN(upd) ? `ОБНОВЛЕНО ${upd.toLocaleDateString("ru-RU")}` : "БАЗА ЛОКАЛЬНАЯ";

    const isShow = showcase();
    $("btShow").hidden = !isShow;
    $("btListView").hidden = isShow;

    if (isShow) {
      const brands = brandStats(), total = pool().length;
      $("btCnt").textContent = `${brands.length} ПРОИЗВОДИТЕЛЕЙ`;
      $("btMore").hidden = true;
      $("btFilters").innerHTML = ""; $("btActive").innerHTML = "";
      const nodes = brands.map((b, i) => {
        const ck = k + ":" + b.name;
        let n = tileCache.get(ck);
        if (!n) {
          n = document.createElement("button");
          n.type = "button"; n.className = "bt-tile"; n.dataset.brand = b.name;
          n.innerHTML = `<div><div class="bt-mono">${esc(mono(b.name))}</div><div class="bt-tname">${esc(b.name)}</div></div>
            <div><div class="bt-tnum"><b></b><span></span></div><div class="bt-tmeta"></div></div>`;
          n._n = n.querySelector(".bt-tnum b"); n._u = n.querySelector(".bt-tnum span"); n._m = n.querySelector(".bt-tmeta");
          tileCache.set(ck, n);
        }
        n.style.animationDelay = Math.min(i * 40, 340) + "ms";
        n._n.textContent = pad(b.count);
        n._u.innerHTML = `${unitGen}<br>В БАЗЕ`;
        const ab = k === "devices" ? abbr(brandSup(b.name)) : abbr("device");
        n._m.innerHTML = `${b.min ? `<span class="bt-tag">ОТ ${b.min.toLocaleString("ru-RU")} ₽</span>` : ""}${b.hits ? `<span class="bt-tag">${b.hits} ХИТ</span>` : ""}<span class="bt-tag">${ab}</span>`;
        return n;
      });
      let all = tileCache.get(k + ":*");
      if (!all) {
        all = document.createElement("button");
        all.type = "button"; all.className = "bt-tile inv"; all.dataset.brand = "*";
        all.innerHTML = `<div><div class="bt-alltxt"></div></div><div><div class="bt-tnum"><b></b><span>ПОЗИЦИЙ<br>ВСЕГО</span></div><div class="bt-tmeta"></div></div>`;
        all._a = all.querySelector(".bt-alltxt"); all._n = all.querySelector(".bt-tnum b"); all._m = all.querySelector(".bt-tmeta");
        tileCache.set(k + ":*", all);
      }
      all._a.innerHTML = `ВСЕ<br>${unitNom}`;
      all._a.style.fontSize = "";
      all._n.textContent = pad(total);
      all._m.innerHTML = `<span class="bt-tag">${brands.length} БРЕНДОВ</span>`;
      all.style.animationDelay = Math.min(brands.length * 40, 360) + "ms";
      nodes.push(all);
      reconcile($("btBrands"), nodes);
      scheduleFit();
      const cols = featCols(); lastCols = cols;
      const hits = pool().filter((x) => x.popular);
      let f = hits.slice(0, cols);
      if (f.length < cols) {
        const rest = pool().filter((x) => !x.popular).sort((a, b) => b.n - a.n || b.fresh - a.fresh);
        f = f.concat(rest.slice(0, cols - f.length));
      }
      $("btSecHead").hidden = !f.length;
      $("btSecTitle").textContent = f.length > hits.length ? "ХИТЫ И РЕКОМЕНДУЕМЫЕ" : (k === "devices" ? "ХИТЫ ПРОДАЖ" : `ПОПУЛЯРНЫЕ ${unitNom}`);
      $("btSecCount").textContent = cntU(f.length, "piece");
      reconcile($("btFeat"), f.map((e) => { const n = getCard(e); highlight(n, e, "", false); return n; }));
      return;
    }

    renderFilters();
    const list = results(), shown = Math.min(limit, list.length), vis = list.slice(0, shown);
    $("btCnt").textContent = `${shown} / ${list.length}`;
    const brandsInPool = new Set(pool().map((x) => x.brand)).size;
    const pb = priceBounds();

    if (flat) {
      $("btHeroMono").textContent = S.brand && S.brand !== "*" ? mono(S.brand) : "∑";
      $("btHeroTitle").textContent = S.brand && S.brand !== "*" ? `${unitNom} · ${S.brand}` : unitNom;
      $("btHeroSub").textContent = `${countU(k, list.length)} ИЗ ${pool().length} · ${brandsInPool} БРЕНДОВ${pb.min ? ` · ОТ ${pb.min.toLocaleString("ru-RU")} ₽` : ""}`;
      $("btBack").textContent = "СБРОСИТЬ ФИЛЬТРЫ";
      $("btEmptyBtn").textContent = "СБРОСИТЬ ФИЛЬТРЫ";
    } else if (S.brand && S.brand !== "*") {
      const b = brandStats().find((x) => x.name === S.brand);
      $("btHeroMono").textContent = mono(S.brand);
      $("btHeroTitle").textContent = S.brand;
      $("btHeroSub").textContent = b ? `${countU(k, b.count)}${b.min ? ` · ОТ ${b.min.toLocaleString("ru-RU")} ₽` : ""}` : countU(k, list.length);
      $("btBack").textContent = "← ВСЕ БРЕНДЫ";
      $("btEmptyBtn").textContent = "К ПРОИЗВОДИТЕЛЯМ";
    } else if (S.brand === "*") {
      $("btHeroMono").textContent = "∑";
      $("btHeroTitle").textContent = `ВСЕ ${unitNom}`;
      $("btHeroSub").textContent = `${countU(k, list.length)} ВСЕХ ПРОИЗВОДИТЕЛЕЙ ОДНИМ СПИСКОМ`;
      $("btBack").textContent = "← ВСЕ БРЕНДЫ";
      $("btEmptyBtn").textContent = "К ПРОИЗВОДИТЕЛЯМ";
    } else {
      $("btHeroMono").textContent = "?";
      $("btHeroTitle").textContent = "ПОИСК";
      $("btHeroSub").textContent = `«${S.q}» — ${list.length} СОВПАДЕНИЙ СРЕДИ ВСЕХ БРЕНДОВ`;
      $("btBack").textContent = "← ВСЕ БРЕНДЫ";
      $("btEmptyBtn").textContent = "К ПРОИЗВОДИТЕЛЯМ";
    }

    $("btS1").textContent = list.length;
    $("btS2").textContent = pool().length;
    $("btS3").textContent = new Set(list.map((x) => x.brand)).size;
    $("btS4").textContent = list.filter((x) => x.image).length;

    const empty = !list.length;
    $("btEmpty").hidden = !empty;
    $("btStats").hidden = empty;
    if (empty) $("btEmptyText").textContent = flat ? "Ослабьте фильтры или измените запрос" : `Измени запрос${S.hit ? " или сними отбор ХИТ" : ""} — либо вернись к выбору производителя`;
    const grid = S.view === "grid";
    $("btGrid").hidden = empty || !grid;
    $("btRows").hidden = empty || grid;
    if (!empty) {
      const nodes = vis.map((e) => { const n = grid ? getCard(e) : getRow(e); highlight(n, e, S.q, !grid); return n; });
      reconcile(grid ? $("btGrid") : $("btRows"), nodes);
      if (grid) $("btRows").textContent = ""; else $("btGrid").textContent = "";
    }
    $("btMore").hidden = shown >= list.length;
    if (shown < list.length) $("btMoreB").textContent = `ПОКАЗАТЬ ЕЩЁ ${Math.min(PAGE, list.length - shown)} · ОСТАЛОСЬ ${list.length - shown}`;
  }

  const SORTS = ["az", "za", "cheap", "rich", "hot", "fresh", "links", "ohm", "big", "brand"];
  const depth = () => { const s = history.state; return s && typeof s.btDepth === "number" ? s.btDepth : 0; };
  function hashString() {
    const p = new URLSearchParams();
    if (S.brand) p.set("b", S.brand);
    if (S.kind !== "devices") p.set("k", S.kind);
    if (S.q) p.set("q", S.q);
    if (S.sort !== "az") p.set("o", S.sort);
    if (S.view !== "grid") p.set("v", S.view);
    if (S.hit) p.set("h", "1");
    if (isFlat(S.kind)) {
      for (const [key, values] of Object.entries(S.facets)) {
        for (const value of values) p.append("f." + key, value);
      }
      for (const [key, on] of Object.entries(S.toggles)) if (on) p.set("t." + key, "1");
      if (S.price?.on) p.set("price", [S.price.min, S.price.max].join(","));
    }
    return p.toString();
  }
  const currentHash = () => { const r = location.hash.replace(/^#/, ""); return /^(device|coil|hk|bl)=/.test(r) ? null : r; };
  function writeHash(push, forced) {
    const s = hashString();
    const url = s ? "#" + s : location.pathname + location.search;
    const d = typeof forced === "number" ? forced : (push ? depth() + 1 : depth());
    try { const st = Object.assign({}, history.state, { btDepth: d, btReturn: null }); push ? history.pushState(st, "", url) : history.replaceState(st, "", url); } catch {}
  }
  const syncHash = (push) => { if ((currentHash() || "") !== hashString()) writeHash(push); };
  function applyHash() {
    const raw = currentHash(), p = new URLSearchParams(raw || "");
    S.brand = p.get("b") || null;
    const kk = p.get("k");
    S.kind = KINDS.includes(kk) ? kk : "devices";
    S.q = p.get("q") || "";
    const o = p.get("o");
    S.sort = SORTS.includes(o) ? o : "az";
    if (S.sort === "ohm" && S.kind !== "coils") S.sort = "az";
    S.view = p.get("v") === "list" ? "list" : "grid";
    S.hit = p.get("h") === "1";
    clearTimeout(qT);
    if (!raw) { S.kind = KINDS.includes(prefs.kind) ? prefs.kind : "devices"; S.sort = prefs.sort; S.view = prefs.view; }
    S.facets = {}; S.toggles = {};
    syncPrice(true);
    if (isFlat(S.kind)) {
      const provider = PROV[S.kind];
      for (const { f } of provider.facets) S.facets[f] = p.getAll("f." + f);
      for (const { f } of provider.toggles) S.toggles[f] = p.get("t." + f) === "1";
      const range = p.get("price");
      if (range && /^\d+,\d+$/.test(range)) {
        const [min, max] = range.split(",").map(Number);
        S.price = { min, max, on: true };
        syncPrice();
      }
    }
    limit = PAGE;
  }
  function scrollTop() {
    const t = parseFloat(getComputedStyle(root).getPropertyValue("--tabs")) || 0;
    const b = parseFloat(getComputedStyle(root).getPropertyValue("--bar")) || 0;
    scrollTo({ top: Math.max(0, root.getBoundingClientRect().top + scrollY - t - b - 12), behavior: "smooth" });
  }
  function goBrand(name) { if (S.brand === name) return scrollTop(); S.brand = name; limit = PAGE; render(); syncHash(true); scrollTop(); }
  function backToBrands() {
    if (isFlat(S.kind)) { resetFlat(); scrollTo({ top: 0, behavior: "smooth" }); return; }
    scrollTo({ top: 0, behavior: "smooth" });
    if (depth() > 0) {
      let popped = false;
      window.addEventListener("popstate", () => { popped = true; }, { once: true });
      try { history.back(); } catch {}
      setTimeout(() => { if (popped) return; S.brand = null; S.q = ""; S.hit = false; limit = PAGE; render(); writeHash(false, 0); measure(); }, 320);
      return;
    }
    S.brand = null; S.q = ""; S.hit = false; limit = PAGE; render(); writeHash(false, 0); measure();
  }
  function update(reset = true) { if (reset) limit = PAGE; render(); syncHash(false); }
  function drop(id) {
    if (id === "all") return resetFlat();
    if (id === "q") S.q = "";
    else if (id === "brand") S.brand = null;
    else if (id === "price") syncPrice(true);
    else if (id.startsWith("toggle:")) { const f = id.slice(7); if (f === "hit") S.hit = false; else S.toggles[f] = false; }
    else if (id.startsWith("facet:")) {
      const parts = id.split(":"); const f = parts[1]; const v = parts.slice(2).join(":");
      S.facets[f] = (S.facets[f] || []).filter((x) => x !== v);
    }
    update();
  }

  let tT = 0;
  function toast(text) {
    let n = $("btToast");
    if (!n) {
      n = document.createElement("div"); n.id = "btToast";
      n.style.cssText = "position:fixed;left:50%;bottom:26px;transform:translate(-50%,20px);opacity:0;pointer-events:none;z-index:9999;padding:14px 20px;border:2px solid #fff;background:#000;color:#fff;font:900 11.5px/1.4 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;transition:.22s;max-width:min(92vw,460px)";
      document.body.appendChild(n);
    }
    const light = document.documentElement.getAttribute("data-theme") === "light";
    n.style.background = light ? "#000" : "#fff"; n.style.color = light ? "#fff" : "#000"; n.style.borderColor = light ? "#000" : "#fff";
    n.textContent = text; n.style.opacity = "1"; n.style.transform = "translate(-50%,0)";
    clearTimeout(tT); tT = setTimeout(() => { n.style.opacity = "0"; n.style.transform = "translate(-50%,20px)"; }, 2200);
  }

  let qT = 0;
  $("btQ").addEventListener("input", (e) => { const v = e.target.value; clearTimeout(qT); qT = setTimeout(() => { S.q = v; P ? P.frame(() => update()) : update(); }, 110); });
  $("btQC").addEventListener("click", () => { clearTimeout(qT); S.q = ""; update(); $("btQ").focus(); });
  kindBox.addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]");
    if (!b || S.kind === b.dataset.k) return;
    clearTimeout(qT);
    S.kind = b.dataset.k;
    if (S.sort === "ohm" && S.kind !== "coils") S.sort = "az";
    S.brand = null; S.q = ""; S.hit = false; S.facets = {}; S.toggles = {};
    syncPrice(true);
    savePref(); update(); scrollTop();
  });
  $("btView").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; S.view = b.dataset.v; savePref(); update(false); });
  $("btSort").addEventListener("change", (e) => { S.sort = e.target.value; savePref(); update(); });
  $("btHit").addEventListener("click", () => { S.hit = !S.hit; update(); });
  $("btReset").addEventListener("click", () => { backToBrands(); toast(isFlat(S.kind) ? "ФИЛЬТРЫ СБРОШЕНЫ" : "ПОКАЗАНЫ ВСЕ ПРОИЗВОДИТЕЛИ"); });
  $("btMoreB").addEventListener("click", () => { limit += PAGE; render(); });
  root.addEventListener("input", (e) => {
    const r = e.target.closest("[data-range]");
    if (!r || !S.price) return;
    const v = Number(r.value);
    if (r.dataset.range === "min") S.price.min = Math.min(v, S.price.max); else S.price.max = Math.max(v, S.price.min);
    S.price.on = true;
    const b = priceBounds();
    if (S.price.min <= b.min && S.price.max >= b.max) S.price.on = false;
    r.value = S.price[r.dataset.range];
    draggingPrice = true;
    try { update(); } finally { draggingPrice = false; }
  });
  root.addEventListener("click", (e) => {
    const fa = e.target.closest("[data-facet]");
    if (fa) {
      const f = fa.dataset.facet, v = fa.dataset.val, cur = S.facets[f] || [];
      S.facets[f] = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
      update(); return;
    }
    const tg = e.target.closest("[data-toggle]");
    if (tg) { const f = tg.dataset.toggle; if (f === "hit") S.hit = !S.hit; else S.toggles[f] = !S.toggles[f]; update(); return; }
    const dr = e.target.closest("[data-drop]");
    if (dr) { drop(dr.dataset.drop); return; }
    const b = e.target.closest("[data-brand]");
    if (b) {
      if (isFlat(S.kind)) { S.brand = S.brand === b.dataset.brand ? null : b.dataset.brand; update(); return; }
      return goBrand(b.dataset.brand);
    }
    if (e.target.closest("[data-home]")) backToBrands();
  });
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
    if ((e.key === "/" && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); $("btQ").focus(); $("btQ").select(); return; }
    if (e.key === "Escape") { if (S.q) { S.q = ""; update(); return; } if (isFlat(S.kind)) resetFlat(); else if (S.brand) backToBrands(); }
  });

  // Keep the clicked row in place even when the catalog is rebuilt after Back.
  root.addEventListener("click", e => {
    const link = e.target.closest('a[href^="item.html?"]');
    if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || link.target === "_blank") return;
    const btReturn = { href: link.href, top: link.getBoundingClientRect().top, y: scrollY, limit };
    history.replaceState({ ...history.state, btReturn }, "");
    history.scrollRestoration = "manual";
  }, true);

  function restoreList() {
    const pos = history.state?.btReturn;
    applyHash();
    if (pos) limit = Math.max(limit, pos.limit);
    render(); measure();
    if (!pos) return;
    history.replaceState({ ...history.state, btReturn: null }, "");
    const align = () => {
      const row = Array.from(root.querySelectorAll('a[href^="item.html?"]')).find(a => a.href === pos.href);
      scrollTo({ top: row ? scrollY + row.getBoundingClientRect().top - pos.top : pos.y, behavior: "instant" });
    };
    align();
    // Late fonts and labels can change the row height after first paint.
    const observer = new ResizeObserver(align);
    observer.observe(root);
    const events = ["wheel", "touchstart", "pointerdown", "keydown", "pagehide"];
    function stop() {
      observer.disconnect();
      events.forEach(type => window.removeEventListener(type, stop, true));
      clearTimeout(timer);
    }
    const timer = setTimeout(stop, 1200);
    events.forEach(type => window.addEventListener(type, stop, true));
    requestAnimationFrame(() => { history.scrollRestoration = "auto"; });
  }
  window.addEventListener("popstate", () => {
    if (history.state?.btReturn || currentHash() !== hashString()) restoreList();
  });

  function onDb() {
    idxRev = -1; buildIndex();
    if (S.brand && S.brand !== "*" && !pool().some((x) => x.brand === S.brand)) S.brand = null;
    syncPrice(); render();
  }
  window.addEventListener("vh:db", onDb);
  window.addEventListener("vh:kinds", () => { idxRev = -1; syncPrice(); render(); });
  if (!P) window.addEventListener("storage", (e) => { if (e.key === "vape_academy_catalog_v6") onDb(); });
  document.querySelectorAll('.tab[data-tab="catalog"]').forEach((b) => b.addEventListener("click", () => setTimeout(() => { idxRev = -1; render(); measure(); }, 0)));

  function measure() {
    const t = document.querySelector(".tabs");
    root.style.setProperty("--tabs", (t ? Math.round(t.getBoundingClientRect().height) : 0) + "px");
    root.style.setProperty("--bar", Math.round($("btBar").getBoundingClientRect().height) + "px");
    const c = featCols();
    if (c !== lastCols) { lastCols = c; if (showcase()) render(); }
  }
  const ro = new ResizeObserver(() => P ? P.frame(measure) : measure());
  const io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting) && !showcase() && limit < results().length) { limit += PAGE; render(); } }, { rootMargin: "300px" });
  function attach() {
    const t = document.querySelector(".tabs");
    ro.disconnect(); if (t) ro.observe(t); ro.observe($("btBar"));
    io.disconnect(); io.observe($("btSentinel"));
    measure();
  }
  window.addEventListener("pageshow", (e) => { attach(); if (e.persisted) { idxRev = -1; restoreList(); } });
  window.addEventListener("pagehide", () => { clearTimeout(qT); ro.disconnect(); io.disconnect(); });

  try { history.replaceState(Object.assign({}, history.state, { btDepth: depth() }), "", location.href); } catch {}
  buildIndex(); restoreList(); attach();
  window.dispatchEvent(new Event("vh:catalog-ready"));
  P && P.finish();
})();
