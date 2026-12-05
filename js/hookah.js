(() => {
  "use strict";
  if (window.VHHookah) return;

  const DB_KEY = "vape_academy_catalog_v6";
  const TAB = "hookah";
  const $ = (id) => document.getElementById(id);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m]));
  const norm = (s) => String(s || "").toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();
  const money = (n) => { const v = Number(n || 0); return v ? `${v.toLocaleString("ru-RU")} ₽` : "ЦЕНА НЕ УКАЗАНА"; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const uid = (p) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const PAGE = 60;

  const W = {
    hookahs: ["кальян", "кальяна", "кальяну", "кальяном", "кальяне", "кальяны", "кальянов"],
    bowls: ["чаша", "чаши", "чаше", "чашей", "чаше", "чаши", "чаш"],
    piece: ["позиция", "позиции", "позиции", "позицией", "позиции", "позиции", "позиций"]
  };
  function fi(n) {
    const v = Math.abs(Math.trunc(Number(n) || 0)), a = v % 100, b = v % 10;
    if (a > 10 && a < 20) return 6;
    if (b === 1) return 0;
    if (b > 1 && b < 5) return 1;
    return 6;
  }
  const word = (n, k) => (W[k] || W.piece)[fi(n)];
  const cnt = (n, k) => `${Number(n) || 0} ${word(n, k)}`;
  const cntU = (n, k) => cnt(n, k).toUpperCase();
  const nomU = (k) => (W[k] || W.piece)[5].toUpperCase();

  function imgUrl(src) {
    if (!src) return "";
    if (/^(https?:|data:|blob:)/i.test(src)) return src;
    try { return new URL(src, document.baseURI).href; } catch { return src; }
  }
  const uri = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

  /* ================= СИЛУЭТЫ ================= */
  function hookahArt(variant, tone) {
    const t = tone || "#2b3038";
    const stemTop = variant === "tall" ? 26 : variant === "mini" ? 92 : 54;
    const baseTop = variant === "mini" ? 150 : 132;
    const glass = variant === "glass";
    return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300">
      <ellipse cx="100" cy="286" rx="62" ry="8" fill="#0d0f12" opacity=".12"/>
      <path d="M78 ${stemTop}h44l-5 16H83z" fill="#1b1f26"/>
      <path d="M72 ${stemTop + 16}h56l-7 14H79z" fill="${t}"/>
      <rect x="92" y="${stemTop + 30}" width="16" height="${baseTop - stemTop - 30}" fill="${t}" stroke="#0d0f12" stroke-opacity=".35" stroke-width="1.5"/>
      <rect x="70" y="${stemTop + 44}" width="60" height="7" rx="3" fill="#6f7a86"/>
      <path d="M124 ${stemTop + 52}c26 6 34 30 26 52" fill="none" stroke="#4a5058" stroke-width="7" stroke-linecap="round"/>
      <circle cx="150" cy="${stemTop + 108}" r="7" fill="#2b3038"/>
      ${glass
        ? `<path d="M62 ${baseTop}h76l14 96a26 26 0 0 1-26 30H74a26 26 0 0 1-26-30z" fill="#dfe6ee" opacity=".92" stroke="#8d949e" stroke-width="2"/>
           <path d="M66 ${baseTop + 52}h68l8 44a22 22 0 0 1-22 26H80a22 22 0 0 1-22-26z" fill="${t}" opacity=".28"/>`
        : `<path d="M62 ${baseTop}h76l14 96a26 26 0 0 1-26 30H74a26 26 0 0 1-26-30z" fill="${t}" stroke="#0d0f12" stroke-opacity=".4" stroke-width="2"/>
           <path d="M74 ${baseTop + 24}c14 10 38 10 52 0" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4"/>`}
      <rect x="86" y="${baseTop - 12}" width="28" height="14" rx="3" fill="#6f7a86"/>
    </svg>`);
  }
  function bowlArt(form, tone) {
    const t = tone || "#8a6a52";
    const S = {
      "Турка": `<path d="M52 96h96l-14 96a20 20 0 0 1-20 18H86a20 20 0 0 1-20-18z" fill="${t}"/><path d="M52 96h96l-4 26H56z" fill="#0d0f12" opacity=".18"/><ellipse cx="100" cy="96" rx="48" ry="13" fill="#1b1f26"/><ellipse cx="100" cy="96" rx="36" ry="9" fill="#0d0f12"/>`,
      "Фуннель": `<path d="M50 92h100l-10 92a22 22 0 0 1-22 20H82a22 22 0 0 1-22-20z" fill="${t}"/><ellipse cx="100" cy="92" rx="50" ry="14" fill="#1b1f26"/><ellipse cx="100" cy="92" rx="38" ry="10" fill="#0d0f12"/><rect x="88" y="60" width="24" height="34" rx="6" fill="${t}"/><ellipse cx="100" cy="60" rx="12" ry="5" fill="#0d0f12"/>`,
      "Прямоток": `<path d="M56 100h88l-8 84a20 20 0 0 1-20 18H84a20 20 0 0 1-20-18z" fill="${t}"/><ellipse cx="100" cy="100" rx="44" ry="12" fill="#1b1f26"/><ellipse cx="100" cy="100" rx="30" ry="8" fill="#0d0f12"/>`,
      "Плоская": `<path d="M46 118h108l-6 54a18 18 0 0 1-18 16H70a18 18 0 0 1-18-16z" fill="${t}"/><ellipse cx="100" cy="118" rx="54" ry="15" fill="#1b1f26"/><ellipse cx="100" cy="118" rx="42" ry="10" fill="#0d0f12"/>`,
      "Классическая": `<path d="M54 98h92l-10 88a20 20 0 0 1-20 18H84a20 20 0 0 1-20-18z" fill="${t}"/><ellipse cx="100" cy="98" rx="46" ry="13" fill="#1b1f26"/><ellipse cx="100" cy="98" rx="34" ry="9" fill="#0d0f12"/><g fill="#0d0f12" opacity=".8"><circle cx="86" cy="98" r="3"/><circle cx="100" cy="98" r="3"/><circle cx="114" cy="98" r="3"/></g>`
    };
    return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300">
      <ellipse cx="100" cy="252" rx="52" ry="7" fill="#0d0f12" opacity=".12"/>
      ${S[form] || S["Классическая"]}
      <rect x="88" y="204" width="24" height="34" rx="6" fill="#6f7a86"/>
      <rect x="82" y="232" width="36" height="10" rx="4" fill="#4a5058"/>
    </svg>`);
  }

  /* ================= ДОМЕНЫ ================= */
  const DOM = {
    hookahs: {
      key: "hookahs", title: "КАЛЬЯНЫ", pill: "КАЛЬЯНЫ",
      lead: "Шахты, форматы и посадка чаши. Весь список открыт сразу — фильтры сужают выдачу на месте.",
      name: (x) => x.model || "", label: (x) => `${x.brand || ""} ${x.model || ""}`.trim(),
      facets: [{ f: "brand", t: "Бренд" }, { f: "type", t: "Формат" }, { f: "material", t: "Материал шахты" }, { f: "port", t: "Крепление чаши" }],
      toggles: [{ f: "purge", t: "Продувка" }, { f: "diffuser", t: "Диффузор" }],
      size: "height", unit: "см", sizeSort: "ВЫШЕ",
      meta: (x) => [x.type, x.material, x.height ? `${x.height} см` : ""].filter(Boolean).join(" · "),
      badge: (x) => [x.height ? `${x.height} СМ` : "", x.port].filter(Boolean).join(" · "),
      specs: (x) => [["Бренд", x.brand], ["Формат", x.type], ["Материал шахты", x.material], ["Крепление чаши", x.port], ["Высота", x.height ? `${x.height} см` : "—"], ["Продувка", x.purge ? "есть" : "нет"], ["Диффузор", x.diffuser ? "есть" : "нет"], ["Хит продаж", x.popular ? "да" : "нет"]],
      art: (x) => hookahArt(x.height >= 60 ? "tall" : x.height && x.height < 40 ? "mini" : x.material === "Стекло" ? "glass" : "std", x.tone),
      search: "DARKSIDE, MINI, ШЛИФ, 62…"
    },
    bowls: {
      key: "bowls", title: "ЧАШИ", pill: "ЧАШИ",
      lead: "Материал, форма и загрузка. Весь список открыт сразу — фильтры сужают выдачу на месте.",
      name: (x) => x.name || "", label: (x) => `${x.brand || ""} ${x.name || ""}`.trim(),
      facets: [{ f: "brand", t: "Бренд" }, { f: "form", t: "Форма" }, { f: "material", t: "Материал" }, { f: "mount", t: "Крепление" }],
      toggles: [{ f: "kaloud", t: "Под калауд" }],
      size: "capacity", unit: "г", sizeSort: "ВМЕСТИТЕЛЬНЕЕ",
      meta: (x) => [x.form, x.material, x.capacity ? `${x.capacity} г` : ""].filter(Boolean).join(" · "),
      badge: (x) => [x.capacity ? `${x.capacity} Г` : "", x.mount].filter(Boolean).join(" · "),
      specs: (x) => [["Бренд", x.brand], ["Материал", x.material], ["Форма", x.form], ["Крепление", x.mount], ["Вместимость", x.capacity ? `${x.capacity} г` : "—"], ["Калауд", x.kaloud ? "подходит" : "не заявлен"], ["Хит продаж", x.popular ? "да" : "нет"], ["Цена", money(x.price)]],
      art: (x) => bowlArt(x.form, x.tone),
      search: "ФУННЕЛЬ, ГЛИНА, ТУРКА, 20…"
    }
  };
  const KEYS = ["hookahs", "bowls"];

  /* ================= БАЗА ================= */
  function read() {
    try { const r = localStorage.getItem(DB_KEY); if (r) return JSON.parse(r); } catch {}
    try { return JSON.parse(JSON.stringify(window.CATALOG_DATA || null)); } catch { return null; }
  }
  function write(d) { try { localStorage.setItem(DB_KEY, JSON.stringify(d)); } catch {} }

  const SEED_H = [
    ["Darkside", "Core", "Классический", "Нержавеющая сталь", "Уплотнитель", 62, 12900, 1, 1, 1, "#2b3038"],
    ["Darkside", "Nano", "Мини", "Алюминий", "Уплотнитель", 34, 8900, 1, 1, 0, "#8d949e"],
    ["Hoob", "Mars", "Классический", "Нержавеющая сталь", "Шлиф", 58, 15400, 1, 1, 1, "#3d444d"],
    ["Hoob", "Atom", "Портативный", "Алюминий", "Магнит", 30, 10900, 0, 1, 1, "#6f7a86"],
    ["MattPear", "Simple", "Классический", "Нержавеющая сталь", "Уплотнитель", 55, 11900, 1, 1, 1, "#1b1f26"],
    ["MattPear", "Kitty", "Мини", "Нержавеющая сталь", "Уплотнитель", 36, 9400, 0, 1, 0, "#b9a7d6"],
    ["Alpha Hookah", "X", "Дизайнерский", "Алюминий", "Шлиф", 52, 18900, 1, 1, 1, "#e2a8c4"],
    ["Alpha Hookah", "Model S", "Классический", "Нержавеющая сталь", "Шлиф", 60, 16400, 0, 1, 1, "#2b3038"],
    ["DSH", "Heavy", "Классический", "Латунь", "Уплотнитель", 64, 13900, 0, 1, 0, "#c8b79a"],
    ["DSH", "Mini", "Мини", "Латунь", "Уплотнитель", 33, 8400, 0, 1, 0, "#c8b79a"],
    ["Union", "Sputnik", "Дизайнерский", "Стекло", "Шлиф", 48, 21900, 1, 1, 1, "#8d949e"],
    ["Zeus", "Boost", "Портативный", "Алюминий", "Магнит", 28, 7900, 0, 1, 1, "#4a5058"],
    ["Craft", "Anchor", "Классический", "Нержавеющая сталь", "Резьба", 57, 14400, 0, 1, 1, "#2b3038"],
    ["Kolba", "Flow", "Портативный", "Стекло", "Уплотнитель", 32, 6900, 0, 0, 1, "#dfe4ea"]
  ];
  const SEED_B = [
    ["Upgrade Form", "Classic", "Глина", "Классическая", "Уплотнитель", 20, 1900, 1, 1, "#8a6a52"],
    ["Upgrade Form", "Turbo", "Глина", "Турка", "Уплотнитель", 25, 2200, 1, 1, "#7a5a44"],
    ["Oblako", "Phunnel M", "Глина", "Фуннель", "Уплотнитель", 22, 2400, 1, 1, "#9a7a5e"],
    ["Oblako", "Phunnel L", "Глина", "Фуннель", "Шлиф", 28, 2700, 0, 1, "#9a7a5e"],
    ["Moon", "Glass Phunnel", "Стекло", "Фуннель", "Шлиф", 20, 3400, 1, 1, "#cfd6de"],
    ["Werkbund", "Turbo", "Керамика", "Турка", "Шлиф", 24, 3100, 0, 1, "#6f7a86"],
    ["ST", "Clay Classic", "Глина", "Классическая", "Уплотнитель", 18, 1500, 0, 0, "#8a6a52"],
    ["Gusto", "Turkish", "Глина", "Турка", "Уплотнитель", 26, 2000, 1, 1, "#7a5a44"],
    ["Ceramo", "Funnel Pro", "Керамика", "Фуннель", "Магнит", 23, 2900, 0, 1, "#a89078"],
    ["Darkside", "Silicone", "Силикон", "Прямоток", "Уплотнитель", 20, 1200, 1, 0, "#3d444d"],
    ["DSH", "Flat", "Камень", "Плоская", "Шлиф", 16, 3900, 0, 1, "#5c6470"],
    ["Union", "Stone Bowl", "Камень", "Классическая", "Шлиф", 21, 4200, 0, 1, "#6b7280"],
    ["Nano", "Travel", "Силикон", "Прямоток", "Магнит", 15, 990, 0, 0, "#2b3038"],
    ["Craft", "Direct", "Глина", "Прямоток", "Резьба", 22, 2100, 0, 1, "#8a6a52"]
  ];

  let db = read() || {};
  function ensure() {
    db = read() || {};
    db.devices = Array.isArray(db.devices) ? db.devices : [];
    db.coils = Array.isArray(db.coils) ? db.coils : [];
    db.meta = db.meta || {};
    const fresh = !Array.isArray(db.hookahs) || !Array.isArray(db.bowls);
    db.hookahs = Array.isArray(db.hookahs) ? db.hookahs : [];
    db.bowls = Array.isArray(db.bowls) ? db.bowls : [];
    let dirty = false;
    if (fresh && !db.meta.hookahSeeded) {
      db.hookahs = SEED_H.map((r, i) => ({
        id: `hk-${1795000000000 + i * 977}-${i.toString(16)}`,
        brand: r[0], model: r[1], type: r[2], material: r[3], port: r[4],
        height: r[5], price: r[6], popular: !!r[7], purge: !!r[8], diffuser: !!r[9], tone: r[10], image: "",
        description: `${r[2]} кальян ${r[0]} ${r[1]}. Шахта — ${r[3].toLowerCase()}, посадка чаши — ${r[4].toLowerCase()}. Высота ${r[5]} см.${r[8] ? " Продувка мягкая, без брызг в колбу." : ""}${r[9] ? " Диффузор в комплекте — тяга заметно тише." : ""}`
      }));
      db.bowls = SEED_B.map((r, i) => ({
        id: `bl-${1795000500000 + i * 911}-${i.toString(16)}`,
        brand: r[0], name: r[1], material: r[2], form: r[3], mount: r[4],
        capacity: r[5], price: r[6], popular: !!r[7], kaloud: !!r[8], tone: r[9], image: "",
        description: `${r[3]} чаша из ${r[2].toLowerCase()}и. Загрузка около ${r[5]} г, крепление — ${r[4].toLowerCase()}.${r[8] ? " Подходит под калауд и аналоги." : ""}`
      }));
      db.meta.hookahSeeded = true;
      dirty = true;
    }
    db.hookahs.forEach((h) => {
      h.price = Number(h.price || 0); h.height = Number(h.height || 0);
      if ("bowls" in h) { delete h.bowls; dirty = true; }
    });
    db.bowls.forEach((b) => {
      b.price = Number(b.price || 0); b.capacity = Number(b.capacity || 0);
      if ("hookahs" in b) { delete b.hookahs; dirty = true; }
    });
    if (dirty) write(db);
    return db;
  }
  ensure();

  const list = (k) => db[k] || [];
  const byId = (k, id) => list(k).find((x) => x.id === id);

  /* ================= СОСТОЯНИЕ ================= */
  let S = { kind: "hookahs", q: "", sort: "az", view: "grid", facets: {}, toggles: {}, min: null, max: null, detail: null, limit: PAGE, sel: new Set() };
  let activeTab = null;

  function bounds(k) {
    const p = list(k).map((x) => Number(x.price || 0)).filter((v) => v > 0);
    return p.length ? { min: Math.min(...p), max: Math.max(...p) } : { min: 0, max: 0 };
  }
  function syncBounds(reset) {
    const b = bounds(S.kind);
    if (reset || S.min === null) { S.min = b.min; S.max = b.max; }
    S.min = clamp(S.min, b.min, b.max); S.max = clamp(S.max, b.min, b.max);
    if (S.min > S.max) S.min = S.max;
    return b;
  }
  function setKind(k) {
    if (S.kind === k) return;
    S.kind = k; S.q = ""; S.facets = {}; S.toggles = {}; S.detail = null; S.limit = PAGE; S.sel.clear();
    if (S.sort === "big") S.sort = "az";
    syncBounds(true);
    render();
  }

  /* ================= СТИЛИ ================= */
  function styles() {
    if ($("hkStyles")) return;
    const st = document.createElement("style");
    st.id = "hkStyles";
    st.textContent = `
      .hk-root{--bg:#000;--fg:#fff;--dim:#8c8c8c;--dim2:#5e5e5e;--line:#262626;--line2:#3d3d3d;
        --tile:#080808;--hatch:rgba(255,255,255,.055);--card:#fff;--cardfg:#000;--carddim:#5c5c5c;
        --tabs:61px;--bar:66px;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;
        background:var(--bg);color:var(--fg);margin:-22px -22px 0;padding:22px 22px 0;
        border-top:2px solid var(--fg);overflow-x:clip;overflow-y:visible}
      :root[data-theme="light"] .hk-root{--bg:#fff;--fg:#000;--dim:#5c5c5c;--dim2:#8c8c8c;
        --line:#d6d6d6;--line2:#a8a8a8;--tile:#f2f2f2;--hatch:rgba(0,0,0,.06)}
      .hk-root *{box-sizing:border-box;border-radius:0}
      .hk-root button,.hk-root input,.hk-root select{font-family:inherit}
      .hk-root :focus-visible{outline:3px solid var(--fg);outline-offset:2px}
      .hk-bar{position:sticky;top:var(--tabs);z-index:38;display:flex;flex-wrap:wrap;gap:10px;align-items:center;
        padding:12px 0;margin-bottom:16px;background:var(--bg);border-bottom:2px solid var(--fg)}
      .hk-search{position:relative;flex:1;min-width:220px;display:flex;align-items:center}
      .hk-search svg{position:absolute;left:13px;width:17px;height:17px;color:var(--dim);pointer-events:none}
      .hk-search input{width:100%;padding:12px 40px;border:2px solid var(--line2);background:var(--bg);color:var(--fg);
        font-size:12.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
      .hk-search input::placeholder{color:var(--dim2)}
      .hk-search input:focus{outline:none;border-color:var(--fg)}
      .hk-clr{position:absolute;right:8px;background:none;border:0;color:var(--dim);cursor:pointer;font-size:14px;padding:6px}
      .hk-clr:hover{color:var(--fg)}
      .hk-pills{display:flex;gap:6px}
      .hk-pills button{padding:11px 16px;border:2px solid var(--line2);background:var(--bg);color:var(--dim);
        font-size:11.5px;font-weight:900;letter-spacing:.11em;cursor:pointer;transition:.14s;white-space:nowrap}
      .hk-pills button:hover{border-color:var(--fg);color:var(--fg)}
      .hk-pills button.on{background:var(--fg);color:var(--bg);border-color:var(--fg)}
      .hk-pills.ic button{padding:11px 13px;font-size:14px;letter-spacing:0}
      .hk-sel{padding:11px 13px;border:2px solid var(--line2);background:var(--bg);color:var(--fg);
        font-size:11.5px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;max-width:210px}
      .hk-sel:focus{outline:none;border-color:var(--fg)}
      .hk-cnt{margin-left:auto;font-size:11px;font-weight:900;letter-spacing:.14em;color:var(--dim);white-space:nowrap}

      .hk-head{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-end;justify-content:space-between;margin-bottom:18px}
      .hk-head h2{margin:0;font-size:clamp(38px,7.4vw,88px);font-weight:900;line-height:.84;letter-spacing:-.05em;text-transform:uppercase}
      .hk-head p{margin:12px 0 0;max-width:56ch;font-size:11.5px;font-weight:800;line-height:1.8;letter-spacing:.09em;text-transform:uppercase;color:var(--dim)}
      .hk-facts{display:flex;flex-wrap:wrap;gap:8px}
      .hk-fact{padding:10px 13px;border:2px solid var(--line2);background:var(--tile);text-align:right;min-width:88px}
      .hk-fact b{display:block;font-size:21px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}
      .hk-fact span{display:block;margin-top:5px;font-size:8.5px;font-weight:900;letter-spacing:.13em;text-transform:uppercase;color:var(--dim2)}

      .hk-filters{display:flex;flex-wrap:wrap;gap:16px;padding:14px;margin-bottom:16px;border:2px solid var(--line2);background:var(--tile);position:relative}
      .hk-filters::before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(45deg,transparent 0 8px,var(--hatch) 8px 9px)}
      .hk-fg{position:relative;min-width:168px;flex:1}
      .hk-fg h4{margin:0 0 8px;font-size:9px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;color:var(--dim)}
      .hk-chips{display:flex;flex-wrap:wrap;gap:5px;max-height:104px;overflow-y:auto;padding-right:3px;
        scrollbar-width:thin;scrollbar-color:var(--fg) var(--tile)}
      .hk-chips::-webkit-scrollbar{width:8px}
      .hk-chips::-webkit-scrollbar-track{background:var(--tile);border-left:1px solid var(--line2)}
      .hk-chips::-webkit-scrollbar-thumb{background:var(--fg);border:2px solid var(--tile)}
      .hk-chip{padding:6px 10px;border:1.5px solid var(--line2);background:var(--bg);color:var(--dim);
        font-size:10.5px;font-weight:800;letter-spacing:.04em;cursor:pointer;transition:.14s;white-space:nowrap}
      .hk-chip:hover{border-color:var(--fg);color:var(--fg)}
      .hk-chip.on{background:var(--fg);color:var(--bg);border-color:var(--fg)}
      .hk-chip i{font-style:normal;opacity:.6;margin-left:5px;font-variant-numeric:tabular-nums}
      .hk-range{display:flex;flex-direction:column;gap:6px}
      .hk-range b{font-size:11px;font-weight:900;font-variant-numeric:tabular-nums}
      .hk-range input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:16px;margin:0;background:none;cursor:pointer}
      .hk-range input[type=range]::-webkit-slider-runnable-track{height:4px;background:var(--line2)}
      .hk-range input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;margin-top:-5px;background:var(--fg);border:2px solid var(--bg)}
      .hk-range input[type=range]::-moz-range-track{height:4px;background:var(--line2)}
      .hk-range input[type=range]::-moz-range-thumb{width:12px;height:12px;background:var(--fg);border:2px solid var(--bg)}

      .hk-active{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
      .hk-tagx{display:inline-flex;align-items:center;gap:7px;padding:6px 11px;border:1.5px solid var(--fg);
        background:transparent;color:var(--fg);font-size:10.5px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
      .hk-tagx:hover{background:var(--fg);color:var(--bg)}
      .hk-bulk{display:flex;flex-wrap:wrap;gap:9px;align-items:center;padding:11px 13px;margin-bottom:14px;border:2px solid var(--fg);background:var(--tile)}
      .hk-bulk b{font-size:11px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;margin-right:auto}

      .hk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(268px,1fr));gap:14px}
      .hk-card{position:relative;display:flex;flex-direction:column;background:var(--card);color:var(--cardfg);
        border:2px solid var(--cardfg);text-decoration:none;overflow:hidden;cursor:pointer;text-align:left;padding:0;
        content-visibility:auto;contain-intrinsic-size:268px 400px;transition:transform .16s cubic-bezier(.2,.8,.3,1),box-shadow .16s;
        animation:hkIn .4s cubic-bezier(.2,.8,.25,1) both}
      @keyframes hkIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
      .hk-card:hover{transform:translate(-4px,-4px);box-shadow:9px 9px 0 var(--fg)}
      .hk-card:active{transform:none;box-shadow:none}
      .hk-photo{position:relative;height:216px;display:flex;align-items:center;justify-content:center;background:#fff;overflow:hidden}
      .hk-photo img{width:100%;height:100%;object-fit:contain;padding:18px;transition:transform .4s}
      .hk-card:hover .hk-photo img{transform:scale(1.05)}
      .hk-hit{position:absolute;top:0;left:0;z-index:2;padding:7px 11px;background:#000;color:#fff;font-size:9.5px;font-weight:900;letter-spacing:.16em}
      .hk-cb{display:flex;flex-direction:column;flex:1;padding:15px;border-top:2px solid var(--cardfg)}
      .hk-cbrand{font-size:9.5px;font-weight:900;letter-spacing:.2em;color:var(--carddim);text-transform:uppercase}
      .hk-ct{margin:7px 0 6px;font-size:21px;font-weight:900;line-height:1.05;letter-spacing:-.03em;text-transform:uppercase;overflow-wrap:anywhere}
      .hk-cmeta{font-size:10px;font-weight:900;letter-spacing:.12em;color:var(--carddim);text-transform:uppercase;line-height:1.6}
      .hk-cprice{margin-top:10px;font-size:18px;font-weight:900;font-variant-numeric:tabular-nums}
      .hk-cf{display:flex;align-items:center;gap:9px;margin-top:auto;padding-top:13px}
      .hk-step{padding:6px 9px;border:1.5px solid var(--cardfg);font-size:9px;font-weight:900;letter-spacing:.12em;white-space:nowrap}
      .hk-go{margin-left:auto;padding:11px 18px;background:#000;color:#fff;border:2px solid #000;font-size:11px;font-weight:900;letter-spacing:.16em;white-space:nowrap}
      .hk-card:hover .hk-go{background:#fff;color:#000}

      .hk-list{display:flex;flex-direction:column;border:2px solid var(--fg)}
      .hk-row{display:flex;gap:11px;align-items:center;padding:10px 13px;background:var(--card);color:var(--cardfg);border-bottom:2px solid var(--cardfg)}
      .hk-row:last-child{border-bottom:0}
      .hk-row input{width:16px;height:16px;accent-color:#000;flex-shrink:0;cursor:pointer}
      .hk-rowbtn{flex:1;min-width:0;display:flex;gap:13px;align-items:center;background:none;border:0;padding:0;color:inherit;cursor:pointer;text-align:left;transition:.14s}
      .hk-row:hover{background:#000;color:#fff}
      .hk-row:hover .hk-rs{color:#b4b4b4}
      .hk-row:hover .hk-th{border-color:#fff}
      .hk-row:hover input{accent-color:#fff}
      .hk-th{width:54px;height:54px;flex-shrink:0;background:#fff;border:2px solid var(--cardfg);display:flex;align-items:center;justify-content:center;overflow:hidden}
      .hk-th img{width:100%;height:100%;object-fit:contain;padding:4px}
      .hk-rm{flex:1;min-width:0}
      .hk-rm b{display:block;font-size:15px;font-weight:900;text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .hk-rs{display:block;margin-top:4px;font-size:9.5px;font-weight:900;letter-spacing:.12em;color:var(--carddim);text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .hk-rp{font-size:15px;font-weight:900;white-space:nowrap;font-variant-numeric:tabular-nums}

      .hk-detail{display:grid;grid-template-columns:minmax(0,410px) minmax(0,1fr);gap:22px;align-items:start}
      .hk-dphoto{background:#fff;border:2px solid var(--fg);height:410px;display:flex;align-items:center;justify-content:center;overflow:hidden}
      .hk-dphoto img{width:100%;height:100%;object-fit:contain;padding:26px}
      .hk-dbrand{font-size:10px;font-weight:900;letter-spacing:.2em;text-transform:uppercase;color:var(--dim)}
      .hk-dtitle{margin:9px 0 12px;font-size:clamp(28px,5vw,52px);font-weight:900;line-height:.92;letter-spacing:-.045em;text-transform:uppercase;overflow-wrap:anywhere}
      .hk-dprice{font-size:28px;font-weight:900;margin-bottom:16px;font-variant-numeric:tabular-nums}
      .hk-dspecs{display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:9px;margin-bottom:18px}
      .hk-spec{padding:11px 13px;border:2px solid var(--line2);background:var(--tile)}
      .hk-spec span{display:block;font-size:8.5px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:var(--dim2);margin-bottom:5px}
      .hk-spec b{font-size:13px;overflow-wrap:anywhere}
      .hk-ddesc{font-size:13px;line-height:1.75;color:var(--dim);margin:0 0 18px;white-space:pre-wrap}
      .hk-dacts{display:flex;flex-wrap:wrap;gap:9px}
      .hk-b{padding:12px 18px;border:2px solid var(--fg);background:var(--bg);color:var(--fg);font-size:11.5px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;transition:.14s;text-decoration:none;display:inline-block}
      .hk-b:hover{background:var(--fg);color:var(--bg)}
      .hk-b.solid{background:var(--fg);color:var(--bg)}
      .hk-b.solid:hover{filter:brightness(.85)}
      .hk-more{display:flex;justify-content:center;padding:20px 0}
      .hk-empty{padding:56px 24px;text-align:center;border:2px dashed var(--line2)}
      .hk-empty b{display:block;font-size:24px;font-weight:900;text-transform:uppercase;margin-bottom:11px}
      .hk-empty p{margin:0 0 20px;font-size:11px;font-weight:800;letter-spacing:.12em;line-height:1.8;color:var(--dim);text-transform:uppercase}
      .hk-status{display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin:30px -22px 0;padding:13px 22px;border-top:2px solid var(--fg);
        font-size:9.5px;font-weight:900;letter-spacing:.16em;color:var(--dim);text-transform:uppercase}
      .hk-status span:nth-child(2){margin-left:auto}
      .hk-live{display:inline-flex;align-items:center;gap:8px;color:var(--fg)}
      .hk-live i{width:8px;height:8px;background:var(--fg);animation:hkPulse 2s steps(1) infinite}
      @keyframes hkPulse{0%,60%{opacity:1}61%,100%{opacity:.25}}

      .ha-panel{border:1px solid var(--border,#2b3037);border-radius:var(--radius-lg,20px);background:var(--card,#121418);padding:18px;margin-bottom:18px}
      .ha-top{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:14px}
      .ha-h{margin:0;font-size:17px;font-weight:900}
      .ha-sub{margin:5px 0 0;font-size:12.5px;line-height:1.55;color:var(--muted,#8b929b);max-width:74ch}
      .ha-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:12px}
      .ha-f label{display:block;font-size:10px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#8b929b);margin-bottom:6px}
      .ha-f input,.ha-f select,.ha-f textarea{width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--border,#2b3037);
        background:var(--bg,#08090b);color:var(--text,#f4f6f8);font:inherit;font-size:13px}
      .ha-f textarea{min-height:76px;resize:vertical;line-height:1.55}
      .ha-f input:focus,.ha-f select:focus,.ha-f textarea:focus{outline:none;border-color:var(--accent,#fff)}
      .ha-row{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-bottom:12px}
      .ha-ck{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;color:var(--muted,#8b929b);cursor:pointer}
      .ha-ck input{width:15px;height:15px;accent-color:var(--accent,#fff)}
      .ha-prev{display:flex;gap:11px;align-items:center;margin-bottom:12px}
      .ha-prev div{width:74px;height:74px;border-radius:10px;background:#fff;border:1px solid var(--border,#2b3037);display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0}
      .ha-prev img{width:100%;height:100%;object-fit:contain;padding:5px}
      .ha-prev p{margin:0;font-size:11.5px;line-height:1.6;color:var(--muted2,#6a717a)}
      .ha-acts{display:flex;flex-wrap:wrap;gap:9px}
      .ha-b{padding:11px 16px;border-radius:11px;border:1px solid var(--border-strong,#454c55);background:var(--card2,#191c21);color:var(--text,#f4f6f8);font:800 12.5px/1 inherit;cursor:pointer;transition:.16s}
      .ha-b:hover{border-color:var(--accent,#fff);transform:translateY(-1px)}
      .ha-b.primary{background:var(--accent,#fff);color:var(--ink,#08090b);border-color:var(--accent,#fff)}
      .ha-chip{padding:7px 11px;border-radius:999px;border:1px solid var(--border-strong,#454c55);background:transparent;color:var(--muted,#8b929b);font:800 10.5px/1 inherit;letter-spacing:.06em;text-transform:uppercase}
      .ha-toast{position:fixed;left:50%;bottom:26px;transform:translate(-50%,20px);opacity:0;pointer-events:none;z-index:9999;
        display:flex;gap:14px;align-items:center;padding:14px 18px;border:2px solid #fff;background:#000;color:#fff;
        font:900 11.5px/1.4 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;transition:.22s;max-width:min(92vw,470px)}
      .ha-toast.show{opacity:1;transform:translate(-50%,0);pointer-events:auto}
      .ha-toast button{padding:8px 12px;border:0;background:#fff;color:#000;font:900 11px/1 inherit;letter-spacing:.1em;cursor:pointer}

      @media (max-width:900px){.hk-detail{grid-template-columns:1fr}.hk-dphoto{height:300px}}
      @media (max-width:820px){
        .hk-root{margin:-14px -14px 0;padding:16px 14px 0}
        .hk-bar{position:static}
        .hk-search{min-width:100%;order:-1}
        .hk-cnt{margin-left:0;width:100%}
        .hk-sel{flex:1;max-width:none;min-width:0}
        .hk-head{align-items:flex-start}
        .hk-facts{width:100%}.hk-fact{flex:1;text-align:left;min-width:74px}
        .hk-grid{grid-template-columns:repeat(auto-fill,minmax(156px,1fr));gap:10px}
        .hk-card{contain-intrinsic-size:156px 320px}
        .hk-photo{height:148px}.hk-photo img{padding:11px}
        .hk-cb{padding:11px}.hk-ct{font-size:15px}.hk-cprice{font-size:14px}
        .hk-cf{flex-wrap:wrap;gap:7px}
        .hk-go{margin-left:0;width:100%;text-align:center;padding:10px}
        .hk-status{margin:24px -14px 0;padding:12px 14px}
        .hk-status span:nth-child(2){margin-left:0}
        .hk-rp:last-child{display:none}
      }
      @media (prefers-reduced-motion:reduce){.hk-card{animation:none!important;transition:none!important}.hk-live i{animation:none}}
    `;
    document.head.appendChild(st);
  }

  /* ================= ТОСТ ================= */
  let tT = 0;
  function toast(text, action) {
    let n = $("hkToast");
    if (!n) { n = document.createElement("div"); n.id = "hkToast"; n.className = "ha-toast"; document.body.appendChild(n); }
    const light = document.documentElement.getAttribute("data-theme") === "light";
    n.style.background = light ? "#000" : "#fff";
    n.style.color = light ? "#fff" : "#000";
    n.style.borderColor = light ? "#000" : "#fff";
    n.innerHTML = `<span>${esc(text)}</span>` + (action ? `<button type="button" style="background:${light ? "#fff" : "#000"};color:${light ? "#000" : "#fff"}">${esc(action.label)}</button>` : "");
    if (action) n.querySelector("button").addEventListener("click", () => { action.fn(); n.classList.remove("show"); });
    n.classList.add("show");
    clearTimeout(tT);
    tT = setTimeout(() => n.classList.remove("show"), action ? 7000 : 2400);
  }

  /* ================= ВЫБОРКА ================= */
  function hay(k, x) {
    const d = DOM[k];
    return norm([d.label(x), x.type, x.material, x.form, x.port, x.mount, x.price, x.height, x.capacity, x.description].join(" "));
  }
  function facetCounts(k, f) {
    const m = new Map();
    list(k).forEach((x) => { const v = x[f]; if (v) m.set(v, (m.get(v) || 0) + 1); });
    return m;
  }
  function filtered() {
    const k = S.kind, d = DOM[k], b = syncBounds();
    const tk = norm(S.q).split(/\s+/).filter(Boolean);
    const out = list(k).filter((x) => {
      for (const f of d.facets) { const set = S.facets[f.f]; if (set && set.length && !set.includes(x[f.f])) return false; }
      for (const t of d.toggles) if (S.toggles[t.f] && !x[t.f]) return false;
      if (S.toggles.hit && !x.popular) return false;
      const p = Number(x.price || 0);
      if (b.max > b.min && p && (p < S.min || p > S.max)) return false;
      if (tk.length) { const h = hay(k, x); if (!tk.every((t) => h.includes(t))) return false; }
      return true;
    });
    const cmp = {
      az: (a, c) => d.label(a).localeCompare(d.label(c), "ru"),
      za: (a, c) => d.label(c).localeCompare(d.label(a), "ru"),
      cheap: (a, c) => (a.price || 0) - (c.price || 0) || d.label(a).localeCompare(d.label(c), "ru"),
      rich: (a, c) => (c.price || 0) - (a.price || 0) || d.label(a).localeCompare(d.label(c), "ru"),
      hot: (a, c) => Number(!!c.popular) - Number(!!a.popular) || d.label(a).localeCompare(d.label(c), "ru"),
      big: (a, c) => (c[d.size] || 0) - (a[d.size] || 0) || d.label(a).localeCompare(d.label(c), "ru"),
      brand: (a, c) => String(a.brand).localeCompare(String(c.brand), "ru") || d.label(a).localeCompare(d.label(c), "ru")
    };
    return out.sort(cmp[S.sort] || cmp.az);
  }

  /* ================= ОТРИСОВКА ================= */
  function photo(k, x, cls) {
    const d = DOM[k], src = x.image ? imgUrl(x.image) : d.art(x);
    return `<div class="${cls}"><img src="${esc(src)}" alt="${esc(d.label(x))}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${d.art(x)}'"></div>`;
  }
  function cardHTML(k, x, i) {
    const d = DOM[k];
    return `<button class="hk-card" type="button" data-open="${esc(x.id)}" style="animation-delay:${Math.min(i * 22, 300)}ms">
      ${x.popular ? '<span class="hk-hit">ХИТ</span>' : ""}
      ${photo(k, x, "hk-photo")}
      <div class="hk-cb">
        <div class="hk-cbrand">${esc(x.brand)}</div>
        <div class="hk-ct">${esc(d.name(x))}</div>
        <div class="hk-cmeta">${esc(d.meta(x))}</div>
        <div class="hk-cprice">${money(x.price)}</div>
        <div class="hk-cf"><span class="hk-step">${esc(d.badge(x) || "БЕЗ ПАРАМЕТРОВ")}</span><span class="hk-go">ОТКРЫТЬ</span></div>
      </div>
    </button>`;
  }
  function rowHTML(k, x) {
    const d = DOM[k];
    return `<div class="hk-row">
      <input type="checkbox" data-sel="${esc(x.id)}" ${S.sel.has(x.id) ? "checked" : ""} aria-label="Выбрать ${esc(d.label(x))}">
      <button class="hk-rowbtn" type="button" data-open="${esc(x.id)}">
        ${photo(k, x, "hk-th")}
        <span class="hk-rm"><b>${esc(d.label(x))}</b><span class="hk-rs">${esc(d.meta(x))}${x.popular ? " · ХИТ" : ""}</span></span>
        <span class="hk-rp">${money(x.price)}</span><span class="hk-rp">→</span>
      </button>
    </div>`;
  }

  function render() {
    const R = $("hkRoot");
    if (!R) return;
    const k = S.kind, d = DOM[k];
    const items = filtered();
    $("hkQ").value = S.q;
    $("hkQ").placeholder = `ПОИСК: ${d.search}`;
    $("hkQC").hidden = !S.q;
    [...$("hkKind").children].forEach((b) => b.classList.toggle("on", b.dataset.k === k));
    [...$("hkView").children].forEach((b) => b.classList.toggle("on", b.dataset.v === S.view));
    const sorts = [["az", "А → Я"], ["za", "Я → А"], ["brand", "ПО БРЕНДУ"], ["cheap", "ЦЕНА ↑"], ["rich", "ЦЕНА ↓"], ["hot", "СНАЧАЛА ХИТ"], ["big", d.sizeSort]];
    const sel = $("hkSort");
    if (sel.dataset.k !== k) { sel.dataset.k = k; sel.innerHTML = sorts.map(([v, t]) => `<option value="${v}">${t}</option>`).join(""); }
    sel.value = S.sort;
    $("hkCnt").textContent = S.detail ? "КАРТОЧКА" : `${Math.min(S.limit, items.length)} / ${items.length}`;
    $("hkBar").hidden = Boolean(S.detail);

    const body = $("hkBody"), more = $("hkMore");
    if (S.detail) { renderDetail(body); more.hidden = true; return; }

    const all = list(k);
    const brands = new Set(all.map((x) => x.brand)).size;
    const withPhoto = all.filter((x) => x.image).length;
    const b = syncBounds();
    const head = `<div class="hk-head">
      <div><h2>${d.title}</h2><p>${esc(d.lead)}</p></div>
      <div class="hk-facts">
        <div class="hk-fact"><b>${all.length}</b><span>${d.title}</span></div>
        <div class="hk-fact"><b>${brands}</b><span>брендов</span></div>
        <div class="hk-fact"><b>${withPhoto}</b><span>с фото</span></div>
        <div class="hk-fact"><b>${b.min ? b.min.toLocaleString("ru-RU") : "—"}</b><span>цена от, ₽</span></div>
      </div>
    </div>`;

    const filters = `<div class="hk-filters">
      ${d.facets.map((f) => {
        const counts = facetCounts(k, f.f);
        const vals = [...counts.keys()].sort((a, c) => String(a).localeCompare(String(c), "ru"));
        const on = S.facets[f.f] || [];
        return `<div class="hk-fg"><h4>${esc(f.t)}</h4><div class="hk-chips">${vals.map((v) => `<button class="hk-chip${on.includes(v) ? " on" : ""}" type="button" data-facet="${esc(f.f)}" data-val="${esc(v)}">${esc(v)}<i>${counts.get(v)}</i></button>`).join("")}</div></div>`;
      }).join("")}
      <div class="hk-fg"><h4>Отборы</h4><div class="hk-chips">
        <button class="hk-chip${S.toggles.hit ? " on" : ""}" type="button" data-toggle="hit">ХИТ</button>
        ${d.toggles.map((t) => `<button class="hk-chip${S.toggles[t.f] ? " on" : ""}" type="button" data-toggle="${esc(t.f)}">${esc(t.t)}</button>`).join("")}
      </div></div>
      <div class="hk-fg"><h4>Цена</h4><div class="hk-range">
        <b>${S.min.toLocaleString("ru-RU")} — ${S.max.toLocaleString("ru-RU")} ₽</b>
        <input type="range" data-range="min" min="${b.min}" max="${b.max}" step="100" value="${S.min}" ${b.max <= b.min ? "disabled" : ""}>
        <input type="range" data-range="max" min="${b.min}" max="${b.max}" step="100" value="${S.max}" ${b.max <= b.min ? "disabled" : ""}>
      </div></div>
    </div>`;

    const chips = [];
    if (S.q) chips.push(["q", "Поиск", S.q]);
    d.facets.forEach((f) => (S.facets[f.f] || []).forEach((v) => chips.push(["facet:" + f.f + ":" + v, f.t, v])));
    if (S.toggles.hit) chips.push(["toggle:hit", "Отбор", "ХИТ"]);
    d.toggles.forEach((t) => { if (S.toggles[t.f]) chips.push(["toggle:" + t.f, "Отбор", t.t]); });
    if (b.max > b.min && (S.min > b.min || S.max < b.max)) chips.push(["price", "Цена", `${S.min}–${S.max} ₽`]);
    const active = chips.length ? `<div class="hk-active">${chips.map(([id, l, v]) => `<button class="hk-tagx" type="button" data-drop="${esc(id)}">${esc(l)}: ${esc(v)} ✕</button>`).join("")}<button class="hk-tagx" type="button" data-drop="all">СБРОСИТЬ ВСЁ</button></div>` : "";

    const bulk = S.sel.size ? `<div class="hk-bulk"><b>Выбрано: ${S.sel.size}</b>
      <button class="hk-b" type="button" data-bulk="copy">Копировать</button>
      <button class="hk-b" type="button" data-bulk="csv">CSV</button>
      <button class="hk-b" type="button" data-bulk="clear">Снять</button></div>` : "";

    const shown = Math.min(S.limit, items.length), vis = items.slice(0, shown);
    body.innerHTML = head + filters + active + bulk + (items.length
      ? (S.view === "grid" ? `<div class="hk-grid">${vis.map((x, i) => cardHTML(k, x, i)).join("")}</div>` : `<div class="hk-list">${vis.map((x) => rowHTML(k, x)).join("")}</div>`)
      : `<div class="hk-empty"><b>НИЧЕГО НЕ НАЙДЕНО</b><p>Слабьте фильтры или измените запрос</p><button class="hk-b solid" type="button" data-drop="all">СБРОСИТЬ ФИЛЬТРЫ</button></div>`);

    more.hidden = shown >= items.length;
    if (!more.hidden) more.querySelector("button").textContent = `ПОКАЗАТЬ ЕЩЁ ${Math.min(PAGE, items.length - shown)} · ОСТАЛОСЬ ${items.length - shown}`;
    measure();
  }

  function renderDetail(body) {
    const k = S.kind, d = DOM[k], x = byId(k, S.detail);
    if (!x) { S.detail = null; render(); return; }
    body.innerHTML = `<div class="hk-detail">
      <div>${photo(k, x, "hk-dphoto")}</div>
      <div>
        <div class="hk-dbrand">${esc(x.brand)}${x.popular ? " · ХИТ ПРОДАЖ" : ""}</div>
        <h2 class="hk-dtitle">${esc(d.name(x))}</h2>
        <div class="hk-dprice">${money(x.price)}</div>
        <div class="hk-dspecs">${d.specs(x).map(([a, v]) => `<div class="hk-spec"><span>${esc(a)}</span><b>${esc(v === undefined || v === "" ? "—" : v)}</b></div>`).join("")}</div>
        <p class="hk-ddesc">${esc(x.description || "Описание не заполнено.")}</p>
        <div class="hk-dacts">
          <button class="hk-b solid" type="button" data-copy="${esc(x.id)}">КОПИРОВАТЬ</button>
          <a class="hk-b" href="admin.html#${k}=${encodeURIComponent(x.id)}">РЕДАКТИРОВАТЬ</a>
          <button class="hk-b" type="button" data-back="1">← К СПИСКУ</button>
        </div>
      </div>
    </div>`;
    measure();
  }

  /* ================= CSV / КОПИРОВАНИЕ ================= */
  function exportCsv(items) {
    const k = S.kind, d = DOM[k];
    if (!items.length) return toast("Нечего выгружать");
    const head = ["Бренд", k === "hookahs" ? "Модель" : "Название", k === "hookahs" ? "Формат" : "Форма", "Материал", "Крепление", k === "hookahs" ? "Высота, см" : "Вместимость, г", "Цена", "Хит"];
    const rows = items.map((x) => [x.brand, d.name(x), k === "hookahs" ? x.type : x.form, x.material || "", k === "hookahs" ? x.port : x.mount, x[d.size] || 0, x.price || 0, x.popular ? "да" : "нет"]);
    const csv = "\uFEFF" + [head, ...rows].map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `vh-${k}-${items.length}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast(`Выгружено ${items.length}`);
  }
  async function copyItems(items) {
    const k = S.kind, d = DOM[k];
    const text = items.map((x) => `${d.label(x)} — ${money(x.price)} — ${d.meta(x)}`).join("\n");
    try { await navigator.clipboard.writeText(text); toast(`Скопировано ${items.length}`); }
    catch {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast(`Скопировано ${items.length}`); } catch { toast("Не удалось скопировать"); }
      ta.remove();
    }
  }

  /* ================= РАЗДЕЛ ================= */
  function buildSection() {
    if ($("hkRoot")) return;
    let sec = $(TAB);
    if (!sec) {
      sec = document.createElement("section");
      sec.id = TAB; sec.className = "page";
      const main = document.querySelector("main") || document.body;
      main.insertBefore(sec, $("training") || null);
    }
    sec.hidden = true;
    sec.innerHTML = "";
    const root = document.createElement("div");
    root.id = "hkRoot"; root.className = "hk-root";
    root.setAttribute("data-vh-keep", "1");
    root.innerHTML = `
      <div class="hk-bar" id="hkBar">
        <div class="hk-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg>
          <input id="hkQ" type="search" autocomplete="off" spellcheck="false">
          <button class="hk-clr" id="hkQC" type="button" hidden>✕</button>
        </div>
        <div class="hk-pills" id="hkKind"><button type="button" data-k="hookahs">КАЛЬЯНЫ</button><button type="button" data-k="bowls">ЧАШИ</button></div>
        <select class="hk-sel" id="hkSort"></select>
        <div class="hk-pills ic" id="hkView"><button type="button" data-v="grid">▦</button><button type="button" data-v="list">☰</button></div>
        <div class="hk-pills"><button type="button" id="hkCsv">CSV</button><button type="button" id="hkReset">СБРОС</button></div>
        <span class="hk-cnt" id="hkCnt"></span>
      </div>
      <div id="hkBody"></div>
      <div class="hk-more" id="hkMore" hidden><button class="hk-b solid" type="button"></button></div>
      <div class="hk-status">
        <span>© V&amp;H · КАЛЬЯННАЯ ПРОДУКЦИЯ</span>
        <span class="hk-live"><i></i>БАЗА АКТИВНА</span>
        <span id="hkTotal"></span><span id="hkUpd"></span>
      </div>`;
    sec.appendChild(root);

    let qT = 0;
    $("hkQ").addEventListener("input", (e) => {
      const v = e.target.value;
      clearTimeout(qT);
      qT = setTimeout(() => { S.q = v; S.limit = PAGE; S.detail = null; render(); }, 120);
    });
    $("hkQC").addEventListener("click", () => { S.q = ""; render(); $("hkQ").focus(); });
    $("hkKind").addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) { setKind(b.dataset.k); scrollTop(); } });
    $("hkSort").addEventListener("change", (e) => { S.sort = e.target.value; render(); });
    $("hkView").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; S.view = b.dataset.v; render(); });
    $("hkReset").addEventListener("click", () => { resetAll(); toast("Фильтры сброшены"); });
    $("hkCsv").addEventListener("click", () => exportCsv(S.sel.size ? list(S.kind).filter((x) => S.sel.has(x.id)) : filtered()));
    $("hkMore").querySelector("button").addEventListener("click", () => { S.limit += PAGE; render(); });

    root.addEventListener("input", (e) => {
      const r = e.target.closest("[data-range]");
      if (!r) return;
      const v = Number(r.value);
      if (r.dataset.range === "min") S.min = Math.min(v, S.max); else S.max = Math.max(v, S.min);
      S.limit = PAGE; render();
    });
    root.addEventListener("change", (e) => {
      const c = e.target.closest("[data-sel]");
      if (!c) return;
      c.checked ? S.sel.add(c.dataset.sel) : S.sel.delete(c.dataset.sel);
      render();
    });
    root.addEventListener("click", (e) => {
      const fa = e.target.closest("[data-facet]");
      if (fa) {
        const f = fa.dataset.facet, v = fa.dataset.val, cur = S.facets[f] || [];
        S.facets[f] = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
        S.limit = PAGE; render(); return;
      }
      const tg = e.target.closest("[data-toggle]");
      if (tg) { S.toggles[tg.dataset.toggle] = !S.toggles[tg.dataset.toggle]; S.limit = PAGE; render(); return; }
      const dr = e.target.closest("[data-drop]");
      if (dr) { drop(dr.dataset.drop); return; }
      const bu = e.target.closest("[data-bulk]");
      if (bu) {
        const items = list(S.kind).filter((x) => S.sel.has(x.id));
        if (bu.dataset.bulk === "copy") copyItems(items);
        else if (bu.dataset.bulk === "csv") exportCsv(items);
        else { S.sel.clear(); render(); }
        return;
      }
      const op = e.target.closest("[data-open]");
      if (op) { openDetail(op.dataset.open); return; }
      const cp = e.target.closest("[data-copy]");
      if (cp) { const x = byId(S.kind, cp.dataset.copy); if (x) copyItems([x]); return; }
      if (e.target.closest("[data-back]")) closeDetail();
    });
  }

  function drop(id) {
    if (id === "all") return resetAll();
    if (id === "q") S.q = "";
    else if (id === "price") syncBounds(true);
    else if (id.startsWith("toggle:")) S.toggles[id.slice(7)] = false;
    else if (id.startsWith("facet:")) {
      const [, f, ...rest] = id.split(":");
      const v = rest.join(":");
      S.facets[f] = (S.facets[f] || []).filter((x) => x !== v);
    }
    S.limit = PAGE; render();
  }
  function resetAll() {
    const view = S.view, kind = S.kind;
    S = { kind, q: "", sort: "az", view, facets: {}, toggles: {}, min: null, max: null, detail: null, limit: PAGE, sel: new Set() };
    syncBounds(true); render();
  }
  function scrollTop() {
    const R = $("hkRoot");
    const tabs = document.querySelector(".tabs");
    const th = tabs ? tabs.getBoundingClientRect().height : 0;
    const bar = $("hkBar");
    const bh = bar && !bar.hidden ? bar.getBoundingClientRect().height : 0;
    scrollTo({ top: Math.max(0, R.getBoundingClientRect().top + scrollY - th - bh - 12), behavior: "smooth" });
  }
  function openDetail(id) {
    S.detail = id; render();
    scrollTo({ top: 0, behavior: "smooth" });
    try { history.pushState({ hk: S.kind, id }, "", `#${S.kind === "hookahs" ? "hk" : "bl"}=${encodeURIComponent(id)}`); } catch {}
  }
  function closeDetail() {
    S.detail = null; render();
    try { history.replaceState({}, "", location.pathname + location.search); } catch {}
  }

  /* ================= ВКЛАДКА ================= */
  function buildTab() {
    const bar = document.querySelector(".tabs");
    if (!bar || bar.querySelector(`.tab[data-tab="${TAB}"]`)) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "tab"; b.dataset.tab = TAB;
    b.textContent = "Кальянная продукция";
    const train = bar.querySelector('.tab[data-tab="training"]');
    const sw = $("vhThemeSwitch");
    bar.insertBefore(b, train || (sw && sw.parentElement === bar ? sw : null));
  }
  function activate(name) {
    activeTab = name;
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
    document.querySelectorAll(".page").forEach((p) => { const on = p.id === name; p.classList.toggle("active", on); p.hidden = !on; });
    if (name === TAB) render();
    measure();
  }
  function installTabs() {
    document.addEventListener("click", (e) => {
      const t = e.target.closest(".tab");
      if (!t) return;
      const name = t.dataset.tab;
      if (name === TAB) { e.preventDefault(); e.stopPropagation(); activate(TAB); scrollTo({ top: 0, behavior: "smooth" }); return; }
      setTimeout(() => { activeTab = name; const s = $(TAB); if (s) { s.hidden = true; s.classList.remove("active"); } measure(); }, 0);
    }, true);
  }
  function measure() {
    const R = $("hkRoot");
    if (!R) return;
    const tabs = document.querySelector(".tabs");
    R.style.setProperty("--tabs", (tabs ? Math.round(tabs.getBoundingClientRect().height) : 0) + "px");
    const bar = $("hkBar");
    if (bar) R.style.setProperty("--bar", Math.round(bar.getBoundingClientRect().height) + "px");
    const tot = $("hkTotal"), upd = $("hkUpd");
    if (tot) tot.textContent = `ПОЗИЦИЙ: ${list("hookahs").length + list("bowls").length}`;
    if (upd) {
      const t = db.meta && db.meta.updatedAt ? new Date(db.meta.updatedAt) : null;
      upd.textContent = t && !isNaN(t) ? `ОБНОВЛЕНО ${t.toLocaleDateString("ru-RU")}` : "БАЗА ЛОКАЛЬНАЯ";
    }
  }

  /* ================= АДМИНКА ================= */
  const FIELDS = {
    hookahs: [
      { f: "brand", t: "Бренд", type: "text", ph: "Darkside" },
      { f: "model", t: "Модель", type: "text", ph: "Core" },
      { f: "type", t: "Формат", type: "select", opts: ["Классический", "Мини", "Портативный", "Дизайнерский"] },
      { f: "material", t: "Материал шахты", type: "select", opts: ["Нержавеющая сталь", "Алюминий", "Латунь", "Стекло", "Дерево"] },
      { f: "port", t: "Крепление чаши", type: "select", opts: ["Уплотнитель", "Шлиф", "Магнит", "Резьба"] },
      { f: "height", t: "Высота, см", type: "number", ph: "62" },
      { f: "price", t: "Цена, ₽", type: "number", ph: "12900" },
      { f: "image", t: "Фото · путь или ссылка", type: "text", ph: "images/hookahs/darkside-core.jpg" }
    ],
    bowls: [
      { f: "brand", t: "Бренд", type: "text", ph: "Upgrade Form" },
      { f: "name", t: "Название", type: "text", ph: "Classic" },
      { f: "material", t: "Материал", type: "select", opts: ["Глина", "Силикон", "Керамика", "Стекло", "Камень"] },
      { f: "form", t: "Форма", type: "select", opts: ["Классическая", "Турка", "Фуннель", "Прямоток", "Плоская"] },
      { f: "mount", t: "Крепление", type: "select", opts: ["Уплотнитель", "Шлиф", "Магнит", "Резьба"] },
      { f: "capacity", t: "Вместимость, г", type: "number", ph: "20" },
      { f: "price", t: "Цена, ₽", type: "number", ph: "1900" },
      { f: "image", t: "Фото · путь или ссылка", type: "text", ph: "images/bowls/uf-classic.jpg" }
    ]
  };
  const FLAGS = { hookahs: [["popular", "Хит продаж"], ["purge", "Продувка"], ["diffuser", "Диффузор"]], bowls: [["popular", "Хит продаж"], ["kaloud", "Под калауд"]] };
  const A = {};

  function buildAdmin(k) {
    const admin = $("admin");
    if (!admin || $("ha_" + k)) return;
    const d = DOM[k], p = "ha_" + k;
    const panel = document.createElement("div");
    panel.id = "ha_" + k; panel.className = "ha-panel";
    panel.innerHTML = `
      <div class="ha-top">
        <div><h2 class="ha-h">${k === "hookahs" ? "Кальяны" : "Чаши"} · база</h2>
        <p class="ha-sub">${k === "hookahs" ? "Шахта, формат, материал и посадка чаши. Позиция сразу появляется во вкладке «Кальянная продукция»." : "Материал, форма, загрузка и крепление. Позиция сразу появляется во вкладке «Кальянная продукция»."}</p></div>
        <span class="ha-chip" id="${p}_count"></span>
      </div>
      <div class="ha-grid">
        <div class="ha-f"><label for="${p}_sel">Редактировать позицию</label><select id="${p}_sel"></select></div>
        ${FIELDS[k].map((f) => `<div class="ha-f"><label for="${p}_${f.f}">${esc(f.t)}</label>${f.type === "select"
          ? `<select id="${p}_${f.f}">${f.opts.map((o) => `<option>${esc(o)}</option>`).join("")}</select>`
          : `<input id="${p}_${f.f}" type="${f.type}" placeholder="${esc(f.ph || "")}" ${f.type === "number" ? 'min="0" step="1"' : ""}>`}</div>`).join("")}
      </div>
      <div class="ha-row">${FLAGS[k].map(([f, t]) => `<label class="ha-ck"><input type="checkbox" id="${p}_${f}"><span>${esc(t)}</span></label>`).join("")}</div>
      <div class="ha-prev"><div id="${p}_prev"></div><p>Если путь к фото пустой, витрина рисует векторный силуэт по типу позиции — карточка никогда не остаётся пустой.</p></div>
      <div class="ha-f" style="margin-bottom:12px"><label for="${p}_desc">Описание</label><textarea id="${p}_desc" placeholder="Что важно знать продавцу: тяга, посадка, уход"></textarea></div>
      <div class="ha-acts">
        <button class="ha-b primary" id="${p}_save" type="button">Сохранить</button>
        <button class="ha-b" id="${p}_new" type="button">Новая позиция</button>
        <button class="ha-b" id="${p}_dup" type="button">Дублировать</button>
        <button class="ha-b" id="${p}_del" type="button">Удалить</button>
      </div>`;
    admin.appendChild(panel);

    A[k] = { editing: null };
    const g = (s) => $(p + s);

    function fillSelect() {
      const items = [...list(k)].sort((a, b) => d.label(a).localeCompare(d.label(b), "ru"));
      g("_sel").innerHTML = `<option value="">— новая позиция —</option>` + items.map((x) => `<option value="${esc(x.id)}">${esc(d.label(x))} · ${money(x.price)}</option>`).join("");
      g("_sel").value = A[k].editing || "";
      g("_count").textContent = cntU(items.length, k);
    }
    function readForm() {
      const o = { id: A[k].editing || uid(k === "hookahs" ? "hk" : "bl") };
      FIELDS[k].forEach((f) => {
        const el = g("_" + f.f);
        o[f.f] = f.type === "number" ? Number(el.value || 0) : String(el.value || "").trim();
      });
      FLAGS[k].forEach(([f]) => { o[f] = g("_" + f).checked; });
      o.description = g("_desc").value.trim();
      const prev = A[k].editing ? byId(k, A[k].editing) : null;
      o.tone = prev && prev.tone ? prev.tone : (k === "hookahs" ? "#2b3038" : "#8a6a52");
      return o;
    }
    function fillForm(x) {
      FIELDS[k].forEach((f) => {
        g("_" + f.f).value = x ? (x[f.f] ?? (f.type === "number" ? 0 : f.opts ? f.opts[0] : "")) : (f.opts ? f.opts[0] : "");
      });
      FLAGS[k].forEach(([f]) => { g("_" + f).checked = x ? !!x[f] : false; });
      g("_desc").value = x ? (x.description || "") : "";
      preview();
    }
    function preview() {
      const tmp = readForm();
      const path = g("_image").value.trim();
      const src = path ? imgUrl(path) : d.art(tmp);
      g("_prev").innerHTML = `<img src="${esc(src)}" alt="" onerror="this.onerror=null;this.src='${d.art(tmp)}'">`;
    }
    function persist(item, silent) {
      ensure();
      const arr = db[k], i = arr.findIndex((x) => x.id === item.id);
      if (i >= 0) arr[i] = Object.assign({}, arr[i], item); else arr.push(item);
      db.meta.updatedAt = new Date().toISOString();
      write(db);
      A[k].editing = item.id;
      fillSelect();
      if (S.kind === k) { syncBounds(); render(); }
      measure();
      if (!silent) toast(`Сохранено: ${d.label(item)}`);
    }

    g("_sel").addEventListener("change", () => { A[k].editing = g("_sel").value || null; fillForm(A[k].editing ? byId(k, A[k].editing) : null); });
    g("_image").addEventListener("input", preview);
    ["_type", "_material", "_form", "_height", "_capacity", "_port", "_mount"].forEach((s) => { const el = g(s); if (el) el.addEventListener("change", preview); });
    g("_save").addEventListener("click", () => {
      const o = readForm(), nf = k === "hookahs" ? "model" : "name";
      if (!o.brand || !o[nf]) return toast("Заполните бренд и название");
      persist(o);
    });
    g("_new").addEventListener("click", () => { A[k].editing = null; g("_sel").value = ""; fillForm(null); toast("Форма очищена"); });
    g("_dup").addEventListener("click", () => {
      const o = readForm(), nf = k === "hookahs" ? "model" : "name";
      o.id = uid(k === "hookahs" ? "hk" : "bl");
      o[nf] = (o[nf] || "Позиция") + " копия";
      persist(o);
    });
    g("_del").addEventListener("click", () => {
      if (!A[k].editing) return toast("Выберите позицию");
      ensure();
      const idx = db[k].findIndex((x) => x.id === A[k].editing);
      if (idx < 0) return;
      const removed = db[k][idx], name = d.label(removed);
      db[k].splice(idx, 1);
      db.meta.updatedAt = new Date().toISOString();
      write(db);
      A[k].editing = null; g("_sel").value = ""; fillForm(null); fillSelect();
      S.sel.delete(removed.id);
      if (S.detail === removed.id) S.detail = null;
      if (S.kind === k) { syncBounds(); render(); }
      measure();
      toast(`Удалено: ${name}`, {
        label: "Вернуть",
        fn: () => { ensure(); db[k].splice(Math.min(idx, db[k].length), 0, removed); db.meta.updatedAt = new Date().toISOString(); write(db); fillSelect(); if (S.kind === k) { syncBounds(); render(); } toast("Возвращено"); }
      });
    });

    A[k].fillSelect = fillSelect;
    A[k].fillForm = fillForm;
    fillSelect(); fillForm(null);
  }

  function openAdminFromHash() {
    const m = /^(hookahs|bowls)=(.+)$/.exec(location.hash.replace(/^#/, ""));
    if (!m) return;
    const k = m[1], id = decodeURIComponent(m[2]), x = byId(k, id);
    if (!x || !A[k]) return;
    A[k].editing = id; A[k].fillSelect(); A[k].fillForm(x);
    const panel = $("ha_" + k);
    if (panel) setTimeout(() => panel.scrollIntoView({ behavior: "smooth", block: "center" }), 280);
  }

  /* ================= ЦИКЛ ================= */
  let rT = 0;
  function refresh() {
    ensure();
    KEYS.forEach((k) => { if (A[k]) A[k].fillSelect(); });
    if (S.detail && !byId(S.kind, S.detail)) S.detail = null;
    S.sel = new Set([...S.sel].filter((id) => byId(S.kind, id)));
    syncBounds();
    render();
  }
  const queueRefresh = () => { clearTimeout(rT); rT = setTimeout(refresh, 160); };

  function boot() {
    styles();
    buildTab();
    buildSection();
    syncBounds(true);
    installTabs();
    if ($("admin")) { KEYS.forEach(buildAdmin); openAdminFromHash(); }
    const cur = document.querySelector(".tab.active");
    if (cur && cur.dataset.tab === TAB) activate(TAB);
    else { const s = $(TAB); if (s) { s.hidden = true; s.classList.remove("active"); } }
    render();
    const m = /^(hk|bl)=(.+)$/.exec(location.hash.replace(/^#/, ""));
    if (m && !/admin\.html/i.test(location.pathname)) {
      const k = m[1] === "hk" ? "hookahs" : "bowls", id = decodeURIComponent(m[2]);
      if (byId(k, id)) { S.kind = k; syncBounds(true); S.detail = id; activate(TAB); }
    }
    window.addEventListener("vh:db", queueRefresh);
    window.addEventListener("storage", (e) => { if (e.key === DB_KEY) queueRefresh(); });
    window.addEventListener("resize", measure);
    const bar = document.querySelector(".tabs");
    if (bar && window.ResizeObserver) new ResizeObserver(measure).observe(bar);
    window.addEventListener("popstate", () => {
      const mm = /^(hk|bl)=(.+)$/.exec(location.hash.replace(/^#/, ""));
      S.detail = null;
      if (mm) {
        const k = mm[1] === "hk" ? "hookahs" : "bowls", id = decodeURIComponent(mm[2]);
        if (byId(k, id)) { S.kind = k; syncBounds(true); S.detail = id; activate(TAB); return; }
      }
      render();
    });
    document.addEventListener("keydown", (e) => {
      if (activeTab !== TAB) return;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
      if (e.key === "Escape") {
        if (S.detail) { closeDetail(); return; }
        if (S.q) { S.q = ""; render(); return; }
        resetAll();
      }
      if (e.key === "/" && !typing) { e.preventDefault(); $("hkQ").focus(); $("hkQ").select(); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();

  window.VHHookah = { refresh, activate: () => activate(TAB), get db() { return db; } };
})();
