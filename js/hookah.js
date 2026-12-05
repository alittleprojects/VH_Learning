(() => {
  "use strict";
  if (window.VHHookah) return;

  const DB_KEY = "vape_academy_catalog_v6";
  const $ = (id) => document.getElementById(id);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m]));
  const norm = (s) => String(s || "").toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();
  const money = (n) => { const v = Number(n || 0); return v ? `${v.toLocaleString("ru-RU")} ₽` : "ЦЕНА НЕ УКАЗАНА"; };
  const uid = (p) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const W = {
    hookahs: ["кальян", "кальяна", "кальяну", "кальяном", "кальяне", "кальяны", "кальянов"],
    bowls: ["чаша", "чаши", "чаше", "чашей", "чаше", "чаши", "чаш"]
  };
  function fi(n) {
    const v = Math.abs(Math.trunc(Number(n) || 0)), a = v % 100, b = v % 10;
    if (a > 10 && a < 20) return 6;
    if (b === 1) return 0;
    if (b > 1 && b < 5) return 1;
    return 6;
  }
  const word = (n, k) => (W[k] || W.hookahs)[fi(n)];
  const cntU = (n, k) => `${Number(n) || 0} ${word(n, k)}`.toUpperCase();

  function imgUrl(src) {
    if (!src) return "";
    if (/^(https?:|data:|blob:)/i.test(src)) return src;
    try { return new URL(src, document.baseURI).href; } catch { return src; }
  }
  const uri = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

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

  const DOM = {
    hookahs: {
      key: "hookahs", title: "КАЛЬЯНЫ",
      name: (x) => x.model || "", label: (x) => `${x.brand || ""} ${x.model || ""}`.trim(),
      facets: [{ f: "brand", t: "Бренд" }, { f: "type", t: "Формат" }, { f: "material", t: "Материал шахты" }, { f: "port", t: "Крепление" }],
      toggles: [{ f: "purge", t: "Продувка" }, { f: "diffuser", t: "Диффузор" }],
      size: "height", unit: "см", sizeSort: "ВЫШЕ",
      meta: (x) => [x.type, x.material, x.height ? `${x.height} см` : ""].filter(Boolean).join(" · "),
      badge: (x) => [x.height ? `${x.height} СМ` : "", x.port].filter(Boolean).join(" · "),
      specs: (x) => [["Бренд", x.brand], ["Формат", x.type], ["Материал шахты", x.material], ["Крепление чаши", x.port], ["Высота", x.height ? `${x.height} см` : "—"], ["Продувка", x.purge ? "есть" : "нет"], ["Диффузор", x.diffuser ? "есть" : "нет"], ["Хит продаж", x.popular ? "да" : "нет"]],
      art: (x) => hookahArt(x.height >= 60 ? "tall" : x.height && x.height < 40 ? "mini" : x.material === "Стекло" ? "glass" : "std", x.tone)
    },
    bowls: {
      key: "bowls", title: "ЧАШИ",
      name: (x) => x.name || "", label: (x) => `${x.brand || ""} ${x.name || ""}`.trim(),
      facets: [{ f: "brand", t: "Бренд" }, { f: "form", t: "Форма" }, { f: "material", t: "Материал" }, { f: "mount", t: "Крепление" }],
      toggles: [{ f: "kaloud", t: "Под калауд" }],
      size: "capacity", unit: "г", sizeSort: "ВМЕСТИТЕЛЬНЕЕ",
      meta: (x) => [x.form, x.material, x.capacity ? `${x.capacity} г` : ""].filter(Boolean).join(" · "),
      badge: (x) => [x.capacity ? `${x.capacity} Г` : "", x.mount].filter(Boolean).join(" · "),
      specs: (x) => [["Бренд", x.brand], ["Материал", x.material], ["Форма", x.form], ["Крепление", x.mount], ["Вместимость", x.capacity ? `${x.capacity} г` : "—"], ["Калауд", x.kaloud ? "подходит" : "не заявлен"], ["Хит продаж", x.popular ? "да" : "нет"], ["Цена", money(x.price)]],
      art: (x) => bowlArt(x.form, x.tone)
    }
  };
  const KEYS = ["hookahs", "bowls"];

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

  /* ================= ТОСТ ================= */
  let tT = 0;
  function toast(text, action) {
    let n = $("hkToast");
    if (!n) {
      n = document.createElement("div"); n.id = "hkToast";
      n.style.cssText = "position:fixed;left:50%;bottom:26px;transform:translate(-50%,20px);opacity:0;pointer-events:none;z-index:9999;display:flex;gap:14px;align-items:center;padding:14px 18px;border:2px solid #fff;background:#000;color:#fff;font:900 11.5px/1.4 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;transition:.22s;max-width:min(92vw,470px)";
      document.body.appendChild(n);
    }
    const light = document.documentElement.getAttribute("data-theme") === "light";
    n.style.background = light ? "#000" : "#fff";
    n.style.color = light ? "#fff" : "#000";
    n.style.borderColor = light ? "#000" : "#fff";
    n.innerHTML = `<span>${esc(text)}</span>` + (action ? `<button type="button" style="padding:8px 12px;border:0;background:${light ? "#fff" : "#000"};color:${light ? "#000" : "#fff"};font:900 11px/1 inherit;letter-spacing:.1em;cursor:pointer">${esc(action.label)}</button>` : "");
    if (action) n.querySelector("button").addEventListener("click", () => { action.fn(); n.style.opacity = "0"; });
    n.style.opacity = "1"; n.style.transform = "translate(-50%,0)"; n.style.pointerEvents = action ? "auto" : "none";
    clearTimeout(tT);
    tT = setTimeout(() => { n.style.opacity = "0"; n.style.transform = "translate(-50%,20px)"; }, action ? 7000 : 2400);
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

  function styles() {
    if ($("hkAdminStyles")) return;
    const st = document.createElement("style");
    st.id = "hkAdminStyles";
    st.textContent = `
      .ha-panel{border:1px solid var(--border,#2b3037);border-radius:var(--radius-lg,20px);background:var(--card,#121418);padding:18px;margin-bottom:18px}
      .ha-top{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:14px}
      .ha-h{margin:0;font-size:17px;font-weight:900}
      .ha-sub{margin:5px 0 0;font-size:12.5px;line-height:1.55;color:var(--muted,#8b929b);max-width:74ch}
      .ha-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:12px}
      .ha-f label{display:block;font-size:10px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#8b929b);margin-bottom:6px}
      .ha-f input,.ha-f select,.ha-f textarea{width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--border,#2b3037);background:var(--bg,#08090b);color:var(--text,#f4f6f8);font:inherit;font-size:13px}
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
      .ha-chip{padding:7px 11px;border-radius:999px;border:1px solid var(--border-strong,#454c55);color:var(--muted,#8b929b);font:800 10.5px/1 inherit;letter-spacing:.06em;text-transform:uppercase}
      @media (max-width:560px){.ha-acts .ha-b{flex:1 1 46%}}
    `;
    document.head.appendChild(st);
  }

  function buildAdmin(k) {
    const admin = $("admin");
    if (!admin || $("ha_" + k)) return;
    const d = DOM[k], p = "ha_" + k;
    const panel = document.createElement("div");
    panel.id = "ha_" + k; panel.className = "ha-panel";
    panel.innerHTML = `
      <div class="ha-top">
        <div><h2 class="ha-h">${k === "hookahs" ? "Кальяны" : "Чаши"} · база</h2>
        <p class="ha-sub">Позиция сразу появляется в каталоге на переключателе «${d.title}».</p></div>
        <span class="ha-chip" id="${p}_count"></span>
      </div>
      <div class="ha-grid">
        <div class="ha-f"><label for="${p}_sel">Редактировать позицию</label><select id="${p}_sel"></select></div>
        ${FIELDS[k].map((f) => `<div class="ha-f"><label for="${p}_${f.f}">${esc(f.t)}</label>${f.type === "select"
          ? `<select id="${p}_${f.f}">${f.opts.map((o) => `<option>${esc(o)}</option>`).join("")}</select>`
          : `<input id="${p}_${f.f}" type="${f.type}" placeholder="${esc(f.ph || "")}" ${f.type === "number" ? 'min="0" step="1"' : ""}>`}</div>`).join("")}
      </div>
      <div class="ha-row">${FLAGS[k].map(([f, t]) => `<label class="ha-ck"><input type="checkbox" id="${p}_${f}"><span>${esc(t)}</span></label>`).join("")}</div>
      <div class="ha-prev"><div id="${p}_prev"></div><p>Если путь к фото пустой, каталог рисует векторный силуэт по типу позиции — карточка никогда не остаётся пустой.</p></div>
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
      FIELDS[k].forEach((f) => { g("_" + f.f).value = x ? (x[f.f] ?? (f.type === "number" ? 0 : f.opts ? f.opts[0] : "")) : (f.opts ? f.opts[0] : ""); });
      FLAGS[k].forEach(([f]) => { g("_" + f).checked = x ? !!x[f] : false; });
      g("_desc").value = x ? (x.description || "") : "";
      preview();
    }
    function preview() {
      const tmp = readForm(), path = g("_image").value.trim();
      const src = path ? imgUrl(path) : d.art(tmp);
      g("_prev").innerHTML = `<img src="${esc(src)}" alt="" onerror="this.onerror=null;this.src='${d.art(tmp)}'">`;
    }
    function persist(item) {
      ensure();
      const arr = db[k], i = arr.findIndex((x) => x.id === item.id);
      if (i >= 0) arr[i] = Object.assign({}, arr[i], item); else arr.push(item);
      db.meta.updatedAt = new Date().toISOString();
      write(db);
      A[k].editing = item.id;
      fillSelect();
      toast(`Сохранено: ${d.label(item)}`);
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
      toast(`Удалено: ${name}`, {
        label: "Вернуть",
        fn: () => { ensure(); db[k].splice(Math.min(idx, db[k].length), 0, removed); db.meta.updatedAt = new Date().toISOString(); write(db); fillSelect(); toast("Возвращено"); }
      });
    });

    A[k].fillSelect = fillSelect;
    A[k].fillForm = fillForm;
    fillSelect(); fillForm(null);
  }

  function openFromHash() {
    const m = /^(hookahs|bowls)=(.+)$/.exec(location.hash.replace(/^#/, ""));
    if (!m) return;
    const k = m[1], id = decodeURIComponent(m[2]), x = byId(k, id);
    if (!x || !A[k]) return;
    A[k].editing = id; A[k].fillSelect(); A[k].fillForm(x);
    const panel = $("ha_" + k);
    if (panel) setTimeout(() => panel.scrollIntoView({ behavior: "smooth", block: "center" }), 280);
  }

  function boot() {
    if ($("admin")) { styles(); KEYS.forEach(buildAdmin); openFromHash(); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();

  window.addEventListener("vh:db", () => { ensure(); KEYS.forEach((k) => { if (A[k]) A[k].fillSelect(); }); });
  window.addEventListener("storage", (e) => { if (e.key === DB_KEY) { ensure(); KEYS.forEach((k) => { if (A[k]) A[k].fillSelect(); }); } });

  window.VHHookah = { DOM, KEYS, ensure, list, byId, imgUrl, get db() { return db; } };
})();
