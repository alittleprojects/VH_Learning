(() => {
  "use strict";
  const key = "vape_academy_catalog_v6";
  const valid = d => Array.isArray(d?.devices) && Array.isArray(d?.coils)
    && ["devices", "coils", "bowls", "hookahs"].every(k =>
      d[k] === undefined || (Array.isArray(d[k]) && d[k].every(x => x && typeof x === "object" && !Array.isArray(x))));
  const bundled = window.CATALOG_DATA;
  function local() {
    try {
      const d = JSON.parse(localStorage.getItem(key));
      return valid(d) ? d : null;
    } catch { return null; }
  }
  function read() {
    return local() || JSON.parse(JSON.stringify(bundled || { devices: [], coils: [] }));
  }
  const dirtyKey = key + "_pending";
  function pending() { try { return localStorage.getItem(dirtyKey); } catch { return null; } }
  function mark(base) {
    if (base === null) localStorage.removeItem(dirtyKey);
    else localStorage.setItem(dirtyKey, base);
  }
  function write(d, source) {
    if (!valid(d)) throw new Error("Неверная структура каталога");
    if (source !== "remote") {
      window.VHParts?.stamp(d);
      window.VHPhotoFix?.normalizeDb(d);
      d.meta ||= {};
      d.meta.updatedAt = new Date().toISOString();
    }
    const base = pending() ?? read().meta?.updatedAt ?? "";
    const data = JSON.stringify(d);
    const firstEdit = source !== "remote" && pending() === null;
    if (firstEdit) mark(base);
    try { localStorage.setItem(key, data); }
    catch (err) { if (firstEdit) mark(null); throw err; }
    if (source === "remote") mark(null);
    window.dispatchEvent(new CustomEvent("vh:change", { detail: source }));
  }
  // Old builds initialized an empty device catalog before catalog.js ran.
  const old = local();
  if (valid(bundled) && old?.meta?.hookahSeeded && !old.meta.updatedAt &&
      !old.devices.length && !old.coils.length && old.bowls?.length === 14 &&
      old.bowls.every(x => /^bl-17950005/.test(x.id)) && bundled.devices.length) {
    try { localStorage.setItem(key, JSON.stringify(bundled)); } catch {}
  }
  window.VHStore = { read, write, valid, local, pending, mark };
})();
