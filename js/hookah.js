(() => {
  "use strict";
  if (window.VHHookah) return;

  const DB_KEY = "vape_academy_catalog_v6";
  const $ = (id) => document.getElementById(id);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m]));
  const norm = (s) => String(s || "").toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();
  const money = (n) => { const v = Number(n || 0); return v ? `${v.toLocaleString("ru-RU")} ₽` : "ЦЕНА НЕ УКАЗАНА"; };
  const uid = (p) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const WH = ["кальян", "кальяна", "кальяну", "кальяном", "кальяне", "кальяны", "кальянов"];
  const WB = ["чаша", "чаши", "чаше", "чашей", "чаше", "чаши", "чаш"];
  function fi(n) {
    const v = Math.abs(Math.trunc(Number(n) || 0)), a = v % 100, b = v % 10;
    if (a > 10 && a < 20) return 6;
    if (b === 1) return 0;
    if (b > 1 && b < 5) return 1;
    return 6;
  }
  const cntU = (n, w) => `${Number(n) || 0} ${w[fi(n)]}`.toUpperCase();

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

  function ensure() {
    const db = read() || {};
    db.devices = Array.isArray(db.devices) ? db.devices : [];
    db.coils = Array.isArray(db.coils) ? db.coils : [];
    db.meta = db.meta || {};
    let dirty = false;
    if (!Array.isArray(db.hookahs) || !Array.isArray(db.bowls)) {
      if (!db.meta.hookahSeeded) {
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
      }
      db.hookahs = db.hookahs || []; db.bowls = db.bowls || [];
      dirty = true;
    }
    (db.hookahs || []).forEach((h) => { h.price = Number(h.price || 0); h.height = Number(h.height || 0); if ("bowls" in h) { delete h.bowls; dirty = true; } });
    (db.bowls || []).forEach((b) => { b.price = Number(b.price || 0); b.capacity = Number(b.capacity || 0); if ("hookahs" in b) { delete b.hookahs; dirty = true; } });
    if (dirty) write(db);
    return db;
  }
  ensure();

  /* ================= ПРОВАЙДЕРЫ ДЛЯ КАТАЛОГА ================= */
  window.VHKinds = {
    hookahs: {
      pill: "КАЛЬЯНЫ", unitNom: "КАЛЬЯНЫ", unitGen: "КАЛЬЯНОВ", abbr: "ШАХТ",
      cnt: (n) => cntU(n, WH),
      make: (x) => ({
        title: x.model || "", type: [x.type, x.material].filter(Boolean).join(" · "),
        badge: [x.height ? `${x.height} СМ` : "", x.port].filter(Boolean).join(" · ") || "БЕЗ ПАРАМЕТРОВ",
        rel: "", art: hookahArt(x.height >= 60 ? "tall" : x.height && x.height < 40 ? "mini" : x.material === "Стекло" ? "glass" : "std", x.tone),
        hay: [x.type, x.material, x.port, x.height].join(" "), open: true
      }),
      sorts: [{ v: "big", t: "ВЫШЕ", cmp: (a, b) => (b.height || 0) - (a.height || 0) || a.key.localeCompare(b.key, "ru") }]
    },
    bowls: {
      pill: "ЧАШИ", unitNom: "ЧАШИ", unitGen: "ЧАШ", abbr: "ФОРМ",
      cnt: (n) => cntU(n, WB),
      make: (x) => ({
        title: x.name || "", type: [x.form, x.material].filter(Boolean).join(" · "),
        badge: [x.capacity ? `${x.capacity} Г` : "", x.mount].filter(Boolean).join(" · ") || "БЕЗ ПАРАМЕТРОВ",
        rel: "", art: bowlArt(x.form, x.tone),
        hay: [x.form, x.material, x.mount, x.capacity].join(" "), open: true
      }),
      sorts: [{ v: "big", t: "ВМЕСТИТЕЛЬНЕЕ", cmp: (a, b) => (b.capacity || 0) - (a.capacity || 0) || a.key.localeCompare(b.key, "ru") }]
    }
  };
  window.VHKindsRev = (window.VHKindsRev || 0) + 1;

  /* ================= КАРТОЧКА ПОВЕРХ СПИСКА ================= */
  const SPECS = {
    hookahs: (x) => [["Бренд", x.brand], ["Формат", x.type], ["Материал шахты", x.material], ["Крепление чаши", x.port], ["Высота", x.height ? `${x.height} см` : "—"], ["Продувка", x.purge ? "есть" : "нет"], ["Диффузор", x.diffuser ? "есть" : "нет"], ["Цена", money(x.price)]],
    bowls: (x) => [["Бренд", x.brand], ["Материал", x.material], ["Форма", x.form], ["Крепление", x.mount], ["Вместимость", x.capacity ? `${x.capacity} г` : "—"], ["Калауд", x.kaloud ? "подходит" : "не заявлен"], ["Хит продаж", x.popular ? "да" : "нет"], ["Цена", money(x.price)]]
  };
  const ART = { hookahs: (x) => hookahArt(x.height >= 60 ? "tall" : x.height && x.height < 40 ? "mini" : x.material === "Стекло" ? "glass" : "std", x.tone), bowls: (x) => bowlArt(x.form, x.tone) };
  const NAME = { hookahs: (x) => x.model || "", bowls: (x) => x.name || "" };

  function styles() {
    if ($("vhkStyles")) return;
    const st = document.createElement("style");
    st.id = "vhkStyles";
    st.textContent = `
      .vhk-ov{position:fixed;inset:0;z-index:9600;display:flex;align-items:flex-start;justify-content:center;
        padding:5vh 18px 18px;background:rgba(4,5,7,.72);backdrop-filter:blur(6px);overflow-y:auto;
        scrollbar-width:thin;scrollbar-color:#fff #000}
      .vhk-ov::-webkit-scrollbar{width:12px}
      .vhk-ov::-webkit-scrollbar-track{background:#000}
      .vhk-ov::-webkit-scrollbar-thumb{background:#fff;border:3px solid #000}
      :root[data-theme="light"] .vhk-ov{background:rgba(240,242,245,.78);scrollbar-color:#000 #fff}
      :root[data-theme="light"] .vhk-ov::-webkit-scrollbar-track{background:#fff}
      :root[data-theme="light"] .vhk-ov::-webkit-scrollbar-thumb{background:#000;border:3px solid #fff}
      .vhk-box{width:min(980px,100%);border:2px solid #fff;background:#000;color:#fff;
        display:grid;grid-template-columns:minmax(0,380px) minmax(0,1fr);gap:0;animation:vhkIn .28s cubic-bezier(.2,.8,.25,1)}
      :root[data-theme="light"] .vhk-box{border-color:#000;background:#fff;color:#000}
      @keyframes vhkIn{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
      .vhk-photo{background:#fff;display:flex;align-items:center;justify-content:center;min-height:380px;border-right:2px solid #000}
      :root[data-theme="light"] .vhk-photo{border-right-color:#000}
      .vhk-photo img{width:100%;height:100%;max-height:460px;object-fit:contain;padding:24px}
      .vhk-main{padding:24px}
      .vhk-brand{font-size:10px;font-weight:900;letter-spacing:.2em;text-transform:uppercase;opacity:.6}
      .vhk-title{margin:9px 0 10px;font-size:clamp(26px,4.4vw,44px);font-weight:900;line-height:.92;letter-spacing:-.045em;text-transform:uppercase;overflow-wrap:anywhere}
      .vhk-price{font-size:26px;font-weight:900;margin-bottom:16px;font-variant-numeric:tabular-nums}
      .vhk-specs{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:16px}
      .vhk-spec{padding:10px 12px;border:2px solid currentColor}
      .vhk-spec span{display:block;font-size:8.5px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;opacity:.55;margin-bottom:5px}
      .vhk-spec b{font-size:12.5px;overflow-wrap:anywhere}
      .vhk-desc{font-size:13px;line-height:1.75;opacity:.72;margin:0 0 18px;white-space:pre-wrap}
      .vhk-acts{display:flex;flex-wrap:wrap;gap:9px}
      .vhk-b{padding:12px 18px;border:2px solid currentColor;background:transparent;color:inherit;
        font-size:11.5px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;transition:.14s;text-decoration:none;display:inline-block}
      .vhk-b:hover{background:currentColor}
      .vhk-b:hover span{mix-blend-mode:difference;color:#fff}
      .vhk-b.solid{background:currentColor}
      .vhk-b.solid span{mix-blend-mode:difference;color:#fff}
      .vhk-x{position:absolute;top:14px;right:14px;width:44px;height:44px;border:2px solid currentColor;background:transparent;
        color:inherit;font-size:18px;font-weight:900;cursor:pointer;transition:.14s}
      .vhk-x:hover{background:currentColor}
      .vhk-x:hover span{mix-blend-mode:difference;color:#fff}
      @media (max-width:860px){.vhk-box{grid-template-columns:1fr}.vhk-photo{min-height:260px;border-right:0;border-bottom:2px solid #000}}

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
    `;
    document.head.appendChild(st);
  }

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

  /* ================= ОВЕРЛЕЙ ================= */
  let ov = null, lastFocus = null;
  function closeOv() {
    if (!ov) return;
    ov.remove(); ov = null;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
    try { history.replaceState(history.state, "", location.pathname + location.search + (location.hash && !/^#(hk|bl)=/.test(location.hash) ? location.hash : "")); } catch {}
  }
  function openOv(kind, id) {
    const db2 = read() || {};
    const x = (db2[kind] || []).find((y) => y.id === id);
    if (!x) return;
    closeOv();
    lastFocus = document.activeElement;
    ov = document.createElement("div");
    ov.className = "vhk-ov";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    const src = x.image ? imgUrl(x.image) : ART[kind](x);
    ov.innerHTML = `
      <div class="vhk-box">
        <button class="vhk-x" type="button" aria-label="Закрыть"><span>✕</span></button>
        <div class="vhk-photo"><img src="${esc(src)}" alt="${esc(NAME[kind](x))}" onerror="this.onerror=null;this.src='${ART[kind](x)}'"></div>
        <div class="vhk-main">
          <div class="vhk-brand">${esc(x.brand)}${x.popular ? " · ХИТ ПРОДАЖ" : ""}</div>
          <h2 class="vhk-title">${esc(NAME[kind](x))}</h2>
          <div class="vhk-price">${money(x.price)}</div>
          <div class="vhk-specs">${SPECS[kind](x).map(([a, v]) => `<div class="vhk-spec"><span>${esc(a)}</span><b>${esc(v === undefined || v === "" ? "—" : v)}</b></div>`).join("")}</div>
          <p class="vhk-desc">${esc(x.description || "Описание не заполнено.")}</p>
          <div class="vhk-acts">
            <button class="vhk-b solid" type="button" data-a="copy"><span>КОПИРОВАТЬ</span></button>
            <a class="vhk-b" href="admin.html#${kind}=${encodeURIComponent(x.id)}"><span>РЕДАКТИРОВАТЬ</span></a>
            <button class="vhk-b" type="button" data-a="close"><span>ЗАКРЫТЬ</span></button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(ov);
    document.body.style.overflow = "hidden";
    ov.addEventListener("click", (e) => {
      if (e.target === ov || e.target.closest(".vhk-x") || e.target.closest('[data-a="close"]')) return closeOv();
      const cp = e.target.closest('[data-a="copy"]');
      if (cp) {
        const text = `${x.brand} ${NAME[kind](x)} — ${money(x.price)} — ${SPECS[kind](x).map(([a, v]) => `${a}: ${v}`).join(", ")}`;
        navigator.clipboard?.writeText(text).then(() => toast("Скопировано"), () => toast("Не удалось скопировать"));
      }
    });
    ov.querySelector(".vhk-x").focus();
    try { history.replaceState(history.state, "", `#${kind === "hookahs" ? "hk" : "bl"}=${encodeURIComponent(id)}`); } catch {}
  }
  window.addEventListener("vh:open", (e) => {
    const d = e.detail || {};
    if (SPECS[d.kind]) openOv(d.kind, d.id);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && ov) closeOv(); });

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
    const p = "ha_" + k;
    const panel = document.createElement("div");
    panel.id = "ha_" + k; panel.className = "ha-panel";
    panel.innerHTML = `
      <div class="ha-top">
        <div><h2 class="ha-h">${k === "hookahs" ? "Кальяны" : "Чаши"} · база</h2>
        <p class="ha-sub">Позиции появляются в каталоге на вкладке «Каталог» в переключателе «${k === "hookahs" ? "КАЛЬЯНЫ" : "ЧАШИ"}» сразу после сохранения.</p></div>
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
    const label = (x) => `${x.brand || ""} ${NAME[k](x)}`.trim();

    function fillSelect() {
      const db2 = read() || {};
      const items = [...(db2[k] || [])].sort((a, b) => label(a).localeCompare(label(b), "ru"));
      g("_sel").innerHTML = `<option value="">— новая позиция —</option>` + items.map((x) => `<option value="${esc(x.id)}">${esc(label(x))} · ${money(x.price)}</option>`).join("");
      g("_sel").value = A[k].editing || "";
      g("_count").textContent = cntU(items.length, k === "hookahs" ? WH : WB);
    }
    function readForm() {
      const o = { id: A[k].editing || uid(k === "hookahs" ? "hk" : "bl") };
      FIELDS[k].forEach((f) => {
        const el = g("_" + f.f);
        o[f.f] = f.type === "number" ? Number(el.value || 0) : String(el.value || "").trim();
      });
      FLAGS[k].forEach(([f]) => { o[f] = g("_" + f).checked; });
      o.description = g("_desc").value.trim();
      const prev = A[k].editing ? (read() || {})[k]?.find((x) => x.id === A[k].editing) : null;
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
      const tmp = readForm();
      const path = g("_image").value.trim();
      const src = path ? imgUrl(path) : ART[k](tmp);
      g("_prev").innerHTML = `<img src="${esc(src)}" alt="" onerror="this.onerror=null;this.src='${ART[k](tmp)}'">`;
    }
    function persist(item, silent) {
      const db2 = ensure();
      const arr = db2[k] = db2[k] || [];
      const i = arr.findIndex((x) => x.id === item.id);
      if (i >= 0) arr[i] = Object.assign({}, arr[i], item); else arr.push(item);
      db2.meta = db2.meta || {};
      db2.meta.updatedAt = new Date().toISOString();
      write(db2);
      A[k].editing = item.id;
      fillSelect();
      window.dispatchEvent(new Event("vh:kinds"));
      if (!silent) toast(`Сохранено: ${label(item)}`);
    }

    g("_sel").addEventListener("change", () => {
      A[k].editing = g("_sel").value || null;
      const db2 = read() || {};
      fillForm(A[k].editing ? (db2[k] || []).find((x) => x.id === A[k].editing) : null);
    });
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
      const db2 = ensure();
      const idx = (db2[k] || []).findIndex((x) => x.id === A[k].editing);
      if (idx < 0) return;
      const removed = db2[k][idx], name = label(removed);
      db2[k].splice(idx, 1);
      db2.meta.updatedAt = new Date().toISOString();
      write(db2);
      A[k].editing = null; g("_sel").value = ""; fillForm(null); fillSelect();
      window.dispatchEvent(new Event("vh:kinds"));
      toast(`Удалено: ${name}`, {
        label: "Вернуть",
        fn: () => {
          const d3 = ensure();
          d3[k].splice(Math.min(idx, d3[k].length), 0, removed);
          d3.meta.updatedAt = new Date().toISOString();
          write(d3); fillSelect();
          window.dispatchEvent(new Event("vh:kinds"));
          toast("Возвращено");
        }
      });
    });

    A[k].fillSelect = fillSelect;
    A[k].fillForm = fillForm;
    fillSelect(); fillForm(null);
  }

  function openAdminFromHash() {
    const m = /^(hookahs|bowls)=(.+)$/.exec(location.hash.replace(/^#/, ""));
    if (!m) return;
    const k = m[1], id = decodeURIComponent(m[2]);
    const db2 = read() || {};
    const x = (db2[k] || []).find((y) => y.id === id);
    if (!x || !A[k]) return;
    A[k].editing = id; A[k].fillSelect(); A[k].fillForm(x);
    const panel = $("ha_" + k);
    if (panel) setTimeout(() => panel.scrollIntoView({ behavior: "smooth", block: "center" }), 280);
  }

  function boot() {
    styles();
    if ($("admin")) { ["hookahs", "bowls"].forEach(buildAdmin); openAdminFromHash(); }
    const m = /^(hk|bl)=(.+)$/.exec(location.hash.replace(/^#/, ""));
    if (m && !/admin\.html/i.test(location.pathname)) {
      const k = m[1] === "hk" ? "hookahs" : "bowls";
      setTimeout(() => openOv(k, decodeURIComponent(m[2])), 400);
    }
    window.addEventListener("vh:db", () => { ["hookahs", "bowls"].forEach((k) => { if (A[k]) A[k].fillSelect(); }); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();

  window.VHHookah = { open: openOv, close: closeOv, refresh: () => window.dispatchEvent(new Event("vh:kinds")) };
})();
