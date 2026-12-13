(() => {
  "use strict";

  const STORAGE_KEY = "vape_academy_catalog_v6";

  const $ = (id) => document.getElementById(id);
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[m]));
  const money = (n) => {
    const v = Number(n || 0);
    return v ? `${v.toLocaleString("ru-RU")} ₽` : "цена не указана";
  };
  const uid = (p) => `${p}-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`;
  document.addEventListener("click", e => {
    const link = e.target.closest("a[data-catalog]");
    if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const nav = window.navigation;
    if (nav?.entries().some(entry => entry.index === nav.currentEntry?.index - 1 && entry.url === link.href)) {
      e.preventDefault();
      history.back();
    }
  });
  const itemUrl = (kind, id) => `item.html?type=${kind}&id=${encodeURIComponent(id)}`;

  /* Пути к фото резолвятся от текущей страницы — работает на любом аккаунте GitHub */
  function toFullUrl(src) {
    if (!src) return "";
    if (/^(https?:|data:|blob:)/i.test(src)) return src;
    try { return new URL(src, document.baseURI).href; } catch { return src; }
  }

  const resistanceNum = (c) => {
    const m = String(c.resistance || "").match(/\d+(?:\.\d+)?/);
    return m ? parseFloat(m[0]) : 999;
  };

  const fmtRes = (r) => {
    const s = String(r || "").trim();
    if (!s) return "";
    if (/Ω/.test(s)) return s;
    if (/ω|ом|ohm/i.test(s)) return s.replace(/ω|ом|ohm/gi, "Ω");
    const m = s.match(/\d+(?:\.\d+)?/);
    if (!m) return s;
    const n = parseFloat(m[0]);
    const num = Number.isInteger(n) ? n.toFixed(1) : String(parseFloat(n.toFixed(2)));
    return s.replace(m[0], num) + "Ω";
  };

  function sortCoils(arr) {
    return [...arr].sort((a, b) =>
      String(a.brand).localeCompare(String(b.brand), "ru") ||
      String(a.name).localeCompare(String(b.name), "ru") ||
      resistanceNum(a) - resistanceNum(b) ||
      String(a.id).localeCompare(String(b.id))
    );
  }
  function sortDevices(arr) {
    return [...arr].sort((a, b) =>
      Number(b.popular) - Number(a.popular) ||
      String(a.brand).localeCompare(String(b.brand), "ru") ||
      String(a.model).localeCompare(String(b.model), "ru")
    );
  }

  function normalize(data) {
    data = data || {};
    data.meta = data.meta || {};
    data.coils = Array.isArray(data.coils) ? data.coils : [];
    data.devices = Array.isArray(data.devices) ? data.devices : [];
    data.coils.forEach((c) => {
      c.id ||= uid("coil");
      c.brand ||= ""; c.name ||= ""; c.resistance ||= "";
      c.type ||= "картридж"; c.price = Number(c.price || 0);
      c.image ||= ""; c.description ||= "";
    });
    data.devices.forEach((d) => {
      d.id ||= uid("dev");
      d.brand ||= ""; d.model ||= ""; d.type ||= "POD";
      d.price = Number(d.price || 0); d.image ||= "";
      d.popular = Boolean(d.popular);
      d.coils = Array.isArray(d.coils) ? d.coils : [];
      d.description ||= "";
    });
    return data;
  }

  const db = normalize(window.VHStore.read());
  const coilById = (id) => db.coils.find((c) => c.id === id);
  const deviceById = (id) => db.devices.find((d) => d.id === id);
  const coilLabel = (c) => c ? `${c.brand} ${c.name} ${fmtRes(c.resistance)}`.trim() : "Картридж";
  const deviceLabel = (d) => d ? `${d.brand} ${d.model}`.trim() : "Устройство";
  const compatibleCoils = (d) => (d.coils || []).map(coilById).filter(Boolean);
  const compatibleDevices = (c) => db.devices.filter((d) => (d.coils || []).includes(c.id));

  const params = new URLSearchParams(location.search);
  let kind = params.get("type");
  const id = params.get("id");

  const extra = kind === "bowls" || kind === "hookahs";
  const hk = window.VHHookah;
  let item = null;
  if (extra) item = (db[kind] || []).find(x => x.id === id);
  else if (kind === "device") item = deviceById(id);
  else if (kind === "coil") item = coilById(id);
  else {
    item = deviceById(id) || coilById(id);
    kind = deviceById(id) ? "device" : (coilById(id) ? "coil" : null);
  }

  let toastTimer = null;
  function toast(message) {
    let node = $("vaToast");
    if (!node) {
      node = document.createElement("div");
      node.id = "vaToast";
      node.className = "toast";
      document.body.appendChild(node);
    }
    node.innerHTML = `<span>${esc(message)}</span>`;
    node.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove("show"), 2400);
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
    }
    toast("Ссылка скопирована");
  }

  function openLightbox(src) {
    const lb = $("lightbox");
    const img = $("lightboxImg");
    if (!lb || !img) return;
    img.src = src;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    const lb = $("lightbox");
    if (!lb) return;
    lb.hidden = true;
    document.body.style.overflow = "";
  }
  $("lightboxClose")?.addEventListener("click", closeLightbox);
  $("lightbox")?.addEventListener("click", (e) => { if (e.target === $("lightbox")) closeLightbox(); });

  const root = $("itemRoot");
  const crumbs = $("crumbs");

  function render() {
    if (!root) return;
    if (!item || !kind) return renderNotFound();

    const isDevice = kind === "device";
    const title = extra ? hk.names[kind](item) : isDevice ? item.model : `${item.name} ${fmtRes(item.resistance)}`.trim();
    const fullTitle = `${item.brand} ${title}`.trim();
    const related = extra ? [] : isDevice
      ? sortCoils(compatibleCoils(item))
      : sortDevices(compatibleDevices(item));
    const relatedKind = isDevice ? "coil" : "device";
    const images = extra ? hk.photos(item).map(toFullUrl) : [];
    const imageSrc = extra ? images[0] || hk.art[kind](item) : toFullUrl(item.image);
    const category = kind === "bowls" ? "Чаши" : kind === "hookahs" ? "Кальяны" : isDevice ? "Устройства" : "Испарители / картриджи";
    const nav = window.navigation;
    const previous = nav?.entries().find(entry => entry.index === nav.currentEntry?.index - 1);
    const fromCatalog = previous?.url && ["./", "index.html"].some(path =>
      new URL(previous.url).pathname === new URL(path, location.href).pathname);
    const catalogUrl = fromCatalog ? previous.url : extra ? "index.html#k=" + kind : "index.html";

    document.title = `${fullTitle} — V&H`;

    if (crumbs) {
      crumbs.innerHTML = `
        <a data-catalog href="${esc(catalogUrl)}">Каталог</a><span>/</span>
        <span>${category}</span><span>/</span>
        <b>${esc(fullTitle)}</b>`;
    }

    const specs = extra ? hk.specs[kind](item) : isDevice ? [
      ["Бренд", item.brand],
      ["Тип", item.type || "POD"],
      ["Совместимо", `${related.length} картриджей`],
      ["Цена", money(item.price)]
    ] : [
      ["Бренд", item.brand],
      ["Сопротивление", fmtRes(item.resistance) || "—"],
      ["Тип", item.type || "картридж"],
      ["Подходит к", `${related.length} устройствам`]
    ];

    root.innerHTML = `
      <section class="item-hero">
        <div class="stage reveal">
          ${(extra || isDevice) && item.popular ? `<span class="stage-badge">ХИТ продаж</span>` : ""}
          ${imageSrc
            ? `<img id="stageImg" ${extra ? 'data-pf-skip="1"' : ""} src="${esc(imageSrc)}" alt="${esc(fullTitle)}" fetchpriority="high" />`
            : `<div class="stage-empty"><b>${esc(title)}</b><span>Фото не добавлено</span></div>`}
          ${images.length > 1 ? `<div class="photo-nav"><button id="prevPhoto" aria-label="Предыдущее фото">←</button><span id="photoCount" aria-live="polite"></span><button id="nextPhoto" aria-label="Следующее фото">→</button></div>` : ""}
          ${imageSrc ? `<button id="zoomBtn" class="zoom-hint" type="button">🔍 Увеличить</button>` : ""}
        </div>

        <aside class="info-panel reveal d1">
          <div class="eyebrow">${esc(item.brand)}</div>
          <h1 class="item-title">${esc(title)}</h1>
          <div class="tag-row">
            <span class="tag">${esc(extra ? item.form || item.type || category : isDevice ? (item.type || "POD") : (item.type || "картридж"))}</span>
            ${!isDevice && item.resistance ? `<span class="tag">${esc(fmtRes(item.resistance))}</span>` : ""}
            <span class="tag tag-id">ID: ${esc(item.id)}</span>
          </div>
          <div class="price-big">${money(item.price)}</div>
          <p class="item-desc ${item.description ? "" : "muted"}">${esc(item.description || "Описание пока не заполнено.")}</p>

          <div class="spec-grid">
            ${specs.map(([k, v]) => `<div class="spec"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}
          </div>

          <div class="action-row">
            <button id="copyLink" class="primary-btn" type="button">🔗 Скопировать ссылку</button>
            <a class="ghost-btn" href="admin.html#${kind}=${encodeURIComponent(item.id)}">✏️ Редактировать</a>
            <a class="ghost-btn" data-catalog href="${esc(catalogUrl)}">← Каталог</a>
          </div>
        </aside>
      </section>

      ${extra ? "" : `<section class="compat-block reveal d2">
        <div class="section-head">
          <h2>${isDevice ? "Совместимые картриджи и испарители" : "Подходит к устройствам"}</h2>
          <span class="count-pill">${related.length}</span>
        </div>
        ${related.length
          ? `<div class="compat-grid">${related.map((r) => miniCard(relatedKind, r)).join("")}</div>`
          : `<div class="empty-panel">Совместимость не заполнена. Добавь её в админке.</div>`}
      </section>`}

      ${pagerHTML(kind, item)}
      ${brandStripHTML(kind, item)}
    `;

    $("copyLink")?.addEventListener("click", () => copyText(location.href));
    const img = $("stageImg");
    const zoom = () => { if (img) openLightbox(img.src); };
    img?.addEventListener("click", zoom);
    $("zoomBtn")?.addEventListener("click", zoom);
    if (extra && images.length) {
      let index = 0, start;
      function show(delta) {
        index = (index + delta + images.length) % images.length;
        const urls = window.VHPhotoFix?.candidates(images[index]) || [images[index]];
        let i = 0;
        img.onerror = () => {
          if (i < urls.length) img.src = urls[i++];
          else {
            img.onerror = null;
            img.src = hk.art[kind](item);
          }
        };
        img.src = urls[i++];
        if ($("photoCount")) $("photoCount").textContent = (index + 1) + " / " + images.length;
      }
      show(0);
      if (images.length < 2) return;
      $("prevPhoto").onclick = () => show(-1);
      $("nextPhoto").onclick = () => show(1);
      img.addEventListener("touchstart", e => { start = e.touches[0]; }, { passive: true });
      img.addEventListener("touchend", e => {
        if (!start) return;
        const end = e.changedTouches[0], dx = end.clientX - start.clientX;
        if (Math.abs(dx) > Math.max(45, Math.abs(end.clientY - start.clientY))) show(dx < 0 ? 1 : -1);
        start = null;
      });
    }
  }

  function miniCard(k, obj) {
    const isDev = k === "device";
    const title = extra ? hk.names[k](obj) : isDev ? obj.model : `${obj.name} ${fmtRes(obj.resistance)}`.trim();
    const sub = extra ? [obj.form || obj.type, obj.material].filter(Boolean).join(" · ") : isDev ? (obj.type || "POD") : `${obj.type || "картридж"} · ${fmtRes(obj.resistance) || "—"}`;
    const src = extra ? toFullUrl(hk.photos(obj)[0]) || hk.art[k](obj) : obj.image ? toFullUrl(obj.image) : "";
    return `
      <a class="mini-card" href="${itemUrl(k, obj.id)}">
        <div class="mini-photo ${src ? "has" : ""}">
          ${src ? `<img src="${esc(src)}" alt="${esc(title)}" loading="lazy"
            onerror="this.closest('.mini-photo').classList.remove('has');this.remove();">` : ""}
          <b>${esc(title)}</b>
        </div>
        <div class="mini-body">
          <span class="mini-brand">${esc(obj.brand)}</span>
          <b class="mini-title">${esc(title)}</b>
          <span class="mini-sub">${esc(sub)}</span>
          <span class="mini-price">${money(obj.price)}</span>
        </div>
      </a>`;
  }

  function sortedList(k) {
    if (extra) return [...db[k]].sort((a,b) => (a.brand + hk.names[k](a)).localeCompare(b.brand + hk.names[k](b), "ru"));
    return k === "device" ? sortDevices(db.devices) : sortCoils(db.coils);
  }

  function pagerHTML(k, current) {
    const list = sortedList(k);
    if (list.length < 2) return "";
    const i = list.findIndex((x) => x.id === current.id);
    if (i === -1) return "";
    const prev = list[(i - 1 + list.length) % list.length];
    const next = list[(i + 1) % list.length];
    const name = (o) => extra ? o.brand + " " + hk.names[k](o) : k === "device" ? deviceLabel(o) : coilLabel(o);
    return `
      <nav class="pager reveal d3" aria-label="Другие товары">
        <a class="pager-link prev" href="${itemUrl(k, prev.id)}">
          <span class="pager-dir">← Предыдущий</span>
          <span class="pager-name">${esc(name(prev))}</span>
        </a>
        <a class="pager-link next" href="${itemUrl(k, next.id)}">
          <span class="pager-dir">Следующий →</span>
          <span class="pager-name">${esc(name(next))}</span>
        </a>
      </nav>`;
  }

  function brandStripHTML(k, current) {
    const source = sortedList(k);
    const list = source
      .filter((x) => x.brand === current.brand && x.id !== current.id)
      .slice(0, 8);
    if (!list.length) return "";
    return `
      <section class="brand-block reveal d3">
        <div class="section-head">
          <h2>Ещё от ${esc(current.brand)}</h2>
          <span class="count-pill">${list.length}</span>
        </div>
        <div class="strip">${list.map((x) => miniCard(k, x)).join("")}</div>
      </section>`;
  }

  function renderNotFound() {
    document.title = "Товар не найден — V&H";
    if (crumbs) crumbs.innerHTML = `<a href="index.html">Каталог</a><span>/</span><b>Не найдено</b>`;
    root.innerHTML = `
      <div class="not-found reveal">
        <div class="nf-icon">🔎</div>
        <h1>Карточка не найдена</h1>
        <p>Возможно, товар был удалён или ссылка устарела. Если товар только что добавлен на другом устройстве — экспортируй <code>catalog.js</code> из админки и загрузи его на GitHub.</p>
        <a class="primary-btn" href="index.html">Вернуться в каталог</a>
      </div>`;
  }

  document.addEventListener("keydown", (e) => {
    if ($("lightbox") && !$("lightbox").hidden) {
      if (e.key === "Escape") closeLightbox();
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if ($("photoCount")) {
      if (e.key === "ArrowLeft") $("prevPhoto").click();
      if (e.key === "ArrowRight") $("nextPhoto").click();
      return;
    }
    if (e.key === "ArrowLeft") document.querySelector(".pager-link.prev")?.click();
    if (e.key === "ArrowRight") document.querySelector(".pager-link.next")?.click();
  });

  window.addEventListener("vh:change", e => {
    if (e.detail !== "remote") return;
    const updated = window.VHStore.read();
    const group = extra ? kind : kind + "s";
    const next = updated[group]?.find(x => x.id === id);
    if (JSON.stringify(next) !== JSON.stringify(item)) location.reload();
  });
  render();
})();
