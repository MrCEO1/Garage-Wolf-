// Garage Wolf Pocket: the car repair helper on your phone. Same rules as the Baby Wolf pup, all offline.
// Free: look up any code and get the first fix. Key: Bluetooth reader, every fix, quote checks, repair log.
(function () {
  "use strict";
  const G = window.GARAGE, $ = (s) => document.querySelector(s), app = $("#app");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (x) => "$" + Math.round(x).toLocaleString("en-US");
  const rng = (r) => (Math.round(r[0]) === Math.round(r[1]) ? money(r[0]) : money(r[0]) + "–" + money(r[1]));
  // ---------- your data, encrypted (AES-256-GCM) ----------
  // Everything about you (car, VIN, scans, repairs, key) lives in one encrypted blob. The key is a
  // non-extractable browser key kept in IndexedDB: code can use it, but nobody can copy it out.
  // Public data (NHTSA lookups) stays plain. No secure context (plain http)? Falls back to plain storage.
  const VAULT = { mem: {}, key: null, on: false, saving: null };
  const b64 = (u8) => btoa(String.fromCharCode.apply(null, Array.from(u8)));
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  function idb() {
    return new Promise((res, rej) => { const r = indexedDB.open("garage-wolf-vault", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("k"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  }
  async function vaultKey() {
    const db = await idb();
    const got = await new Promise((res) => { const q = db.transaction("k").objectStore("k").get("aes"); q.onsuccess = () => res(q.result); q.onerror = () => res(null); });
    if (got) return got;
    const k = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    await new Promise((res, rej) => { const t = db.transaction("k", "readwrite"); t.objectStore("k").put(k, "aes"); t.oncomplete = res; t.onerror = () => rej(t.error); });
    return k;
  }
  async function vaultOpen() {
    try {
      if (!(window.isSecureContext && crypto.subtle && window.indexedDB)) return;
      VAULT.key = await vaultKey();
      const blob = localStorage.getItem("gw.vault");
      if (blob) {
        const [iv, ct] = blob.split(".").map(unb64);
        VAULT.mem = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode("garage-wolf") }, VAULT.key, ct)));
      }
      VAULT.on = true;
      let moved = false;                                   // lock any data from before the upgrade
      for (const k of Object.keys(localStorage)) {
        if (k.startsWith("gw.") && k !== "gw.vault" && !k.startsWith("gw.net.")) {
          try { VAULT.mem[k.slice(3)] = JSON.parse(localStorage.getItem(k)); } catch (e) {}
          localStorage.removeItem(k); moved = true;
        }
      }
      if (moved) await vaultSave();
    } catch (e) { VAULT.on = false; }
  }
  function vaultSave() {
    VAULT.saving = (VAULT.saving || Promise.resolve()).then(async () => {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode("garage-wolf") },
        VAULT.key, new TextEncoder().encode(JSON.stringify(VAULT.mem))));
      try { localStorage.setItem("gw.vault", b64(iv) + "." + b64(ct)); } catch (e) {}
    });
    return VAULT.saving;
  }
  const store = {
    get(k, d) {
      if (VAULT.on && !k.startsWith("net.")) return k in VAULT.mem && VAULT.mem[k] !== null ? JSON.parse(JSON.stringify(VAULT.mem[k])) : d;
      try { const v = localStorage.getItem("gw." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set(k, v) {
      if (VAULT.on && !k.startsWith("net.")) { VAULT.mem[k] = v; vaultSave(); return; }
      try { localStorage.setItem("gw." + k, JSON.stringify(v)); } catch (e) {}
    },
    del(k) { if (VAULT.on) { delete VAULT.mem[k]; vaultSave(); } try { localStorage.removeItem("gw." + k); } catch (e) {} },
  };
  const DIY = G.rules.diy_words, DRIVE = G.rules.drive_words, SHOP = G.rules.shop;

  // ---------- license (Pack HQ keys, checked offline) ----------
  const b64d = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));
  const hex = (h) => Uint8Array.from(h.match(/../g).map((x) => parseInt(x, 16)));
  async function checkKey(key) {
    const p = String(key || "").trim().split(".");
    if (p.length !== 3 || p[0] !== "BW1") throw new Error("That doesn't look like a key (it starts with BW1.)");
    if (G.publicKey.includes("__")) throw new Error("This copy isn't set up for keys yet.");
    let body, sig; try { body = b64d(p[1]); sig = b64d(p[2]); } catch (e) { throw new Error("That key is incomplete. Copy the whole thing."); }
    if (!(await window.Ed25519.verify(hex(G.publicKey), body, sig))) throw new Error("That key isn't genuine.");
    const pl = JSON.parse(new TextDecoder().decode(body)), pups = pl.pups || [];
    if (!pups.includes("*") && !G.unlocks.some((u) => pups.includes(u))) throw new Error("That key is for a different product.");
    return pl;
  }
  let PAID = false;
  async function loadLicense() { const k = store.get("key"); PAID = false; if (k) { try { await checkKey(k); PAID = true; } catch (e) {} } }

  // ---------- knowledge (same YAML as the pup) ----------
  // ---------- known-problem packs (same YAML as the pup) ----------
  function myPacks() { const c = store.get("carid", null); if (!c || !c.make) return [];
    const mk = norm({ CHEVY: "Chevrolet", VW: "Volkswagen" }[norm(c.make)] || c.make); return (G.known || []).filter((p) => (p.makes || []).some((m) => norm(m) === mk)); }
  function knownFor(code) {
    const c = store.get("carid", null); if (!c || !c.year || !myPacks().length) return [];
    const year = +c.year, model = norm(c.model), engTxt = `${c.engine || ""} ${store.get("car", "")}`, have = [...engTxt.matchAll(/\b(\d\.\d)\s*L?\b/g)].map((m) => m[1]), out = [];
    for (const p of myPacks()) for (const e of p.entries || []) {
      if (code && !(e.codes || []).includes(code)) continue;
      const [lo, hi] = e.years || [0, 9999]; if (year < lo || year > hi) continue;
      const ms = (e.models || []).map(norm); if (ms.length && !ms.some((m) => m === model || (m.length > 2 && (m.includes(model) || model.includes(m))))) continue;
      let ifEngine = ""; if (e.engine) { if (have.length && !have.some((x) => e.engine.includes(x))) continue; if (!have.length) ifEngine = e.engine.map((x) => x + "L").join(" or "); }
      out.push({ ...e, ifEngine });
    }
    return out;
  }
  function rankCauses(causes, known) {
    causes = causes.slice();
    const order = { first: 0, "after-cheap": 1 };
    known.slice().sort((a, b) => (order[b.rank || "first"] ?? 2) - (order[a.rank || "first"] ?? 2)).forEach((k) => {
      const rank = k.rank || "first"; if (rank === "note") return;
      const item = { job: k.job, why: "Known on your car" + (k.ifEngine ? ` (if ${k.ifEngine})` : "") + ": " + k.pattern, known: true };
      causes = causes.filter((c) => c.job !== k.job); causes.splice(rank === "first" || !causes.length ? 0 : 1, 0, item); });
    return causes;
  }
  function knownHTML(k) {
    const c = store.get("carid", {}) || {}, sure = { high: "Widely reported", medium: "Often reported" }[k.confidence] || "Reported";
    return `<div class="card">🚗 <b>Known on your ${esc(c.year + " " + c.make + " " + c.model)}${k.ifEngine ? ` (if yours has the ${esc(k.ifEngine)} engine)` : ""}</b> <span class="lvl">${sure}</span><br>${esc(k.pattern)}<br>👉 ${esc(k.check || "")}</div>`;
  }
  function lookup(code) {
    code = code.toUpperCase().trim();
    const e = baseLookup(code), known = knownFor(code);
    if (known.length) { e.known = known; e.causes = rankCauses(e.causes, known); }
    return e;
  }
  function baseLookup(code) {
    for (const p of myPacks()) { const mc = (p.codes || {})[code]; if (mc) return JSON.parse(JSON.stringify({ ...mc, code })); }
    for (const e0 of G.codes) {
      const m = code.match(new RegExp("^(?:" + e0.match + ")$"));
      if (!m) continue;
      const e = JSON.parse(JSON.stringify(e0));
      let bank = "";
      if (["P0174", "P0175", "P0430"].includes(code)) bank = " (bank 2, the other side of a V engine)";
      else if (["P0171", "P0172"].includes(code)) bank = " (bank 1)";
      e.title = e.title.replace("{bank}", bank).replace("{1}", m[1] || "");
      e.code = code; return e;
    }
    const sys = { P: "engine or transmission", C: "chassis (brakes, steering, suspension)", B: "body (airbags, seats, lights)", U: "communication between the car's computers" }[code[0]] || "car";
    const kind = "02".includes(code[1]) ? "standard (same meaning on every car)" : "maker-specific";
    return { code, generic: true, drive: "soon", title: ("aeiou".includes(sys[0]) ? "An " : "A ") + sys + " code (" + kind + ")",
      causes: [{ job: "wiring-check", why: "Start with the wiring and plug of the part named in the code." },
               { job: "shop-only", why: "Look up this exact code for your car, or get a written diagnosis." }] };
  }
  const rate = () => Number(store.get("rate", SHOP.labor_rate));
  function costs(jid) {
    const j = G.jobs[jid], lo = j.parts.reduce((a, p) => a + p.price[0], 0), hi = j.parts.reduce((a, p) => a + p.price[1], 0);
    return { diy: [lo, hi], shop: [lo * SHOP.parts_markup + j.hours * rate(), hi * SHOP.parts_markup + j.hours * rate()] };
  }
  const carName = () => store.get("car", "");
  const hybrid = () => /hybrid|electric|\bev\b|prius|leaf|plug-in|phev|tesla|bolt|ioniq/i.test(carName());
  const validCode = (c) => /^[PCBU][0-9A-F]{4}$/i.test(String(c || "").trim());

  // ---------- your exact car: free NHTSA data (VIN, recalls, complaints) + the carmaker bulletin library ----------
  const TR = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
  const VW = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
  function vinProblem(v) {
    v = String(v || "").toUpperCase().trim();
    if (v.length !== 17) return `A VIN has 17 characters; that one has ${v.length}.`;
    if (/[IOQ]/.test(v)) return "VINs never use the letters I, O or Q. Check for 1s and 0s.";
    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(v)) return "A VIN only has letters and numbers.";
    if ("12345".includes(v[0])) { let t = 0; for (let i = 0; i < 17; i++) t += (/\d/.test(v[i]) ? +v[i] : TR[v[i]]) * VW[i];
      if (v[8] !== (t % 11 === 10 ? "X" : String(t % 11))) return "That VIN's check digit doesn't match. One character is probably mistyped."; }
    return "";
  }
  const norm = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const carId = () => store.get("carid", null);
  async function getJSON(url, key) {
    const old = store.get("net." + key, null);
    if (old && Date.now() - old.at < 14 * 864e5) return old.data;
    try { const r = await fetch(url); if (!r.ok) throw new Error("HTTP " + r.status); const data = await r.json();
      store.set("net." + key, { at: Date.now(), data }); return data; }
    catch (e) { if (old) return old.data; throw e; }
  }
  const lk = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k.toLowerCase(), v]));
  async function decodeVin(vin) {
    const d = await getJSON(`${G.vpic}/DecodeVinValues/${vin}?format=json`, "vin." + vin), r = lk((d.Results || [])[0]);
    if (!r.make || !r.model || !r.modelyear) throw new Error(r.errortext || "NHTSA didn't recognize that VIN.");
    const eng = [r.displacementl ? (+r.displacementl).toFixed(1) + "L" : "", r.enginecylinders ? r.enginecylinders + "-cyl" : "", r.enginemodel || ""].filter(Boolean).join(" ");
    const make = r.make.charAt(0) + r.make.slice(1).toLowerCase();
    return { vin, year: String(r.modelyear), make, model: r.model, trim: r.trim || "", engine: eng };
  }
  async function getRecalls() {
    const c = carId(); if (!c) return null;
    const q = new URLSearchParams({ make: c.make, model: c.model, modelYear: c.year });
    const d = await getJSON(`${G.api}/recalls/recallsByVehicle?${q}`, `rec.${c.year}.${norm(c.make)}.${norm(c.model)}`);
    return (d.results || d.Results || []).map(lk).map((r) => ({ id: r.nhtsacampaignnumber, component: r.component || "", summary: r.summary || "",
      remedy: r.remedy || "", park: !!r.parkit, outside: !!r.parkoutside }));
  }
  async function getComplaints() {
    const c = carId(); if (!c) return null;
    const q = new URLSearchParams({ make: c.make, model: c.model, modelYear: c.year });
    const d = await getJSON(`${G.api}/complaints/complaintsByVehicle?${q}`, `cmp.${c.year}.${norm(c.make)}.${norm(c.model)}`);
    const rows = (d.results || d.Results || []).map(lk), parts = {};
    rows.forEach((r) => String(r.components || "Unknown").split(",").forEach((x) => { x = x.trim(); x = x.charAt(0) + x.slice(1).toLowerCase(); parts[x] = (parts[x] || 0) + 1; }));
    return { count: rows.length, top: Object.entries(parts).sort((a, b) => b[1] - a[1]).slice(0, 6) };
  }
  const DTCRX = /\b([PCBU][0-3][0-9A-F]{3})\b/g;
  async function getBulletins(code) {
    const c = carId(); if (!c) return [];
    let idx; try { const r = await fetch(`bulletins/${norm(c.make)}.json`); if (!r.ok) return []; idx = await r.json(); } catch (e) { return []; }
    const out = (idx.by[`${norm(c.model)}|${c.year}`] || []).map((i) => { const [id, date, type, comps, summary] = idx.items[i];
      const codes = [...new Set(summary.toUpperCase().match(DTCRX) || [])]; return { id, date, type, comps, summary, codes, match: !!code && codes.includes(code) }; })
      .filter((b) => !code || b.match || b.type === "Warranty Program / Extension");
    return out.sort((a, b) => (b.date > a.date ? 1 : -1)).sort((a, b) => (b.match - a.match) || ((b.type === "Warranty Program / Extension") - (a.type === "Warranty Program / Extension")));
  }
  const shortTxt = (t, n) => { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, "") + "…"; };
  const WARR = "Warranty Program / Extension";
  async function onYourCar(code) {
    const c = carId();
    if (!c) return `<p class="muted">Tip: <a href="#car">add your VIN</a> and I'll check this code against your exact car's recalls and carmaker bulletins.</p>`;
    let h = "";
    const b = await getBulletins(code);
    const hits = b.filter((x) => x.match), warr = b.filter((x) => x.type === WARR);
    if (hits.length) h += PAID ? hits.slice(0, 2).map((x) => `<div class="card">🎯 <b>The carmaker put out a bulletin about ${code} on your ${esc(c.model)}</b> (${esc(x.id)})<br>${esc(shortTxt(x.summary, 240))}</div>`).join("")
      : `<div class="banner">🎯 There's a carmaker bulletin about ${code} for your ${esc(c.year + " " + c.model)}. <a href="#unlock">Unlock to read it</a></div>`;
    if (warr.length) h += `<div class="card">🛡️ ${warr.length} warranty extension(s) on your car${PAID ? ": " + esc(warr[0].comps || "") : ""}. These can make a repair free. <a href="#bulletins">See them</a></div>`;
    const words = { P: ["engine", "fuel", "power train", "emission", "exhaust"], C: ["brake", "steering", "suspension", "wheel"], B: ["air bag", "seat belt", "electrical"], U: ["electrical"] }[code[0]] || [];
    try { const rel = (await getRecalls() || []).filter((r) => words.some((w) => r.component.toLowerCase().includes(w)));
      if (rel.length) h += `<div class="card">🛡️ ${rel.length} recall(s) on your model touch this system (${esc(rel[0].component)}). Recall repairs are free. <a href="#recalls">See recalls</a></div>`; } catch (e) {}
    return h ? `<h2>On your ${esc(c.year + " " + c.make + " " + c.model)}</h2>` + h : "";
  }

  // ---------- the OBD-II reader over Bluetooth Low Energy ----------
  const SERVICES = ["0000fff0-0000-1000-8000-00805f9b34fb", "0000ffe0-0000-1000-8000-00805f9b34fb",
    "e7810a71-73ae-499d-8c15-faa9aef0c3f2", "000018f0-0000-1000-8000-00805f9b34fb"];
  const enc = new TextEncoder(), dec = new TextDecoder();
  class BleReader {
    constructor() { this.buf = ""; this.waiters = []; }
    async open() {
      const Cap = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BluetoothLe;
      if (Cap) return this.openCap(Cap);
      if (!navigator.bluetooth) throw new Error(G.noBluetooth);
      const dev = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: SERVICES });
      const gatt = await dev.gatt.connect(); this.dev = dev;
      for (const s of await gatt.getPrimaryServices()) {
        for (const ch of await s.getCharacteristics()) {
          if (!this.rx && (ch.properties.notify || ch.properties.indicate)) this.rx = ch;
          if (!this.tx && (ch.properties.write || ch.properties.writeWithoutResponse)) this.tx = ch;
        }
        if (this.rx && this.tx) break;
      }
      if (!this.rx || !this.tx) throw new Error("That device isn't an OBD reader I can talk to.");
      await this.rx.startNotifications();
      this.rx.addEventListener("characteristicvaluechanged", (ev) => this.feed(dec.decode(ev.target.value)));
      this.send = (s) => (this.tx.properties.writeWithoutResponse ? this.tx.writeValueWithoutResponse(enc.encode(s)) : this.tx.writeValue(enc.encode(s)));
    }
    async openCap(B) { // store app (Capacitor + @capacitor-community/bluetooth-le)
      await B.initialize({});
      const d = await B.requestDevice({ optionalServices: SERVICES }); this.id = d.deviceId;
      await B.connect({ deviceId: this.id });
      const { services } = await B.getServices({ deviceId: this.id });
      let rx, tx;
      for (const s of services) for (const c of s.characteristics) {
        if (!rx && (c.properties.notify || c.properties.indicate)) rx = [s.uuid, c.uuid];
        if (!tx && (c.properties.write || c.properties.writeWithoutResponse)) tx = [s.uuid, c.uuid, c.properties.writeWithoutResponse];
      }
      if (!rx || !tx) throw new Error("That device isn't an OBD reader I can talk to.");
      const toTxt = (h) => String(h).trim().split(/\s+/).map((x) => String.fromCharCode(parseInt(x, 16))).join("");
      await B.addListener(`notification|${this.id}|${rx[0]}|${rx[1]}`, (ev) => this.feed(toTxt(ev.value)));
      await B.startNotifications({ deviceId: this.id, service: rx[0], characteristic: rx[1] });
      const toHex = (s) => Array.from(enc.encode(s)).map((b) => b.toString(16).padStart(2, "0")).join(" ");
      this.send = (s) => B[tx[2] ? "writeWithoutResponse" : "write"]({ deviceId: this.id, service: tx[0], characteristic: tx[1], value: toHex(s) });
      this.capClose = () => B.disconnect({ deviceId: this.id });
    }
    feed(t) { if (this.cap != null) this.cap += t; this.buf += t; if (this.buf.includes(">")) { const out = this.buf.replace(/>/g, ""); this.buf = ""; const w = this.waiters.shift(); if (w) w(out); } }
    ask(cmd, ms = 4000) {
      return new Promise((res) => { const t = setTimeout(() => { this.waiters = this.waiters.filter((x) => x !== f); res(""); }, ms);
        const f = (out) => { clearTimeout(t); res(out.replace(/\r/g, "\n").trim()); }; this.waiters.push(f); this.send(cmd + "\r"); });
    }
    async listen(cmd, ms) { // stream mode (truck monitors): collect everything for ms, then stop the reader
      this.cap = ""; this.buf = ""; this.send(cmd + "\r");
      await new Promise((r) => setTimeout(r, ms));
      const stop = this.ask("", 3000); await stop;
      const out = this.cap; this.cap = null; return out;
    }
    close() { try { if (this.capClose) this.capClose(); else if (this.dev) this.dev.gatt.disconnect(); } catch (e) {} }
  }
  class DemoReader { // practice car: same answers as the pup's demo
    constructor() { const d = store.get("demo", null); this.stored = d ? d.stored : ["P0302", "P0171"]; this.pending = d ? d.pending : ["P0420"]; this.cleared = !!(d && d.cleared); }
    async open() {}
    static enc(c) { return (("PCBU".indexOf(c[0]) << 2) | Number(c[1])).toString(16).toUpperCase() + c.slice(2); }
    async ask(c) {
      c = c.toUpperCase().replace(/\s/g, "");
      if (c.startsWith("AT")) return { ATZ: "ELM327 v1.5", ATDPN: "A6", ATRV: "14.1V" }[c] || "OK";
      if (c === "0100") return "4100BE3FA813";
      if (c === "0101") return "4101" + ((this.stored.length ? 0x80 : 0) | this.stored.length).toString(16).padStart(2, "0").toUpperCase() + "0765" + (this.cleared ? "25" : "00");
      if (/^02[0-9A-F]{2}00$/.test(c) && this.stored.length) { const ff = { "02": DemoReader.enc(this.stored[0]), "0C": "3200", "05": "80", "0D": "50", "04": "B3", "06": "84", "07": "86" }[c.slice(2, 4)];
        return ff ? "42" + c.slice(2, 4) + "00" + ff : "NO DATA"; }
      if (c === "06A0") return "46A0F8000000";
      if (/^06A[2-5]$/.test(c)) { const n = parseInt(c[3], 16) - 1, mis = this.stored.some((x) => x.startsWith("P030"));
        const [now, avg] = mis ? (n === 2 ? [142, 80] : [n - 1, 1]) : [0, 0], h = (v) => v.toString(16).toUpperCase().padStart(4, "0");
        return `46${c.slice(2)}0B24${h(avg)}0000FFFF${c.slice(2)}0C24${h(now)}0000FFFF`; }
      if (c === "03" || c === "07") { const l = c === "03" ? this.stored : this.pending; return (c === "03" ? "43" : "47") + l.length.toString(16).padStart(2, "0") + l.map(DemoReader.enc).join(""); }
      if (c === "04") { this.stored = []; this.pending = []; this.cleared = true; store.set("demo", { stored: [], pending: [], cleared: true }); return "44"; }
      return { "010C": "410C0C80", "0105": "41055A", "0106": "41068C", "0107": "410799", "010D": "410D00" }[c] || "NO DATA";
    }
    close() {}
  }
  function hexRows(resp) {
    const rows = [];
    for (let ln of String(resp).split("\n")) {
      ln = ln.trim().replace(/\s/g, "").toUpperCase();
      if (!ln || ln.startsWith("SEARCHING") || ln.startsWith("BUS")) continue;
      ln = ln.replace(/^[0-9A-F]:/, "");
      if (/^[0-9A-F]{3}$/.test(ln)) continue;
      if (/^[0-9A-F]+$/.test(ln)) rows.push(ln);
    }
    return rows;
  }
  function dtc(h) { if (h === "0000" || h.length !== 4) return null; const f = parseInt(h[0], 16); return "PCBU"[f >> 2] + (f & 3) + h.slice(1); }
  function parseCodes(resp, mode, can) {
    const head = mode === "03" ? "43" : "47", out = [], rows = hexRows(resp);
    if (can) { const b = rows.join(""); let i = b.indexOf(head);
      while (i !== -1) { const n = parseInt(b.slice(i + 2, i + 4) || "0", 16); for (let k = 0; k < n; k++) { const c = dtc(b.slice(i + 4 + k * 4, i + 8 + k * 4)); if (c) out.push(c); } i = b.indexOf(head, i + 4 + n * 4); } }
    else for (const r of rows) if (r.startsWith(head)) for (let k = 2; k < r.length - 3; k += 4) { const c = dtc(r.slice(k, k + 4)); if (c) out.push(c); }
    return [...new Set(out)];
  }
  async function pid(rd, p) {
    for (const r of hexRows(await rd.ask("01" + p))) { const i = r.indexOf("41" + p); if (i !== -1) { const v = []; for (let j = i + 4; j < r.length - 1; j += 2) v.push(parseInt(r.slice(j, j + 2), 16)); return v; } }
    return null;
  }
  // ---------- deeper reads: freeze frame (mode 02), misfire counters (mode 06), readiness ----------
  const blob = (resp) => hexRows(resp).join("");
  function freezeVal(resp, p) { const b = blob(resp), i = b.indexOf("42" + p + "00"); if (i < 0) return null; const v = []; for (let j = i + 6; j < b.length - 1 && v.length < 4; j += 2) v.push(parseInt(b.slice(j, j + 2), 16)); return v; }
  async function readFreeze(rd) {
    const ff = {}, P = { "02": "code", "0C": "rpm", "05": "coolant", "0D": "speed", "04": "load", "06": "stft", "07": "ltft" };
    for (const [p, n] of Object.entries(P)) { const v = freezeVal(await rd.ask("02" + p + "00"), p); if (!v || !v.length) continue;
      if (n === "code") { const h = v.slice(0, 2).map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase(); ff.code = h === "0000" ? null : dtc(h); }
      else if (n === "rpm") ff.rpm = (v[0] * 256 + (v[1] || 0)) / 4; else if (n === "coolant") ff.coolant = v[0] - 40; else if (n === "speed") ff.speed = v[0];
      else if (n === "load") ff.load = Math.round(v[0] * 100 / 255); else ff[n] = Math.round((v[0] - 128) * 100 / 128); }
    return ff.code || Object.keys(ff).length > 1 ? ff : {};
  }
  async function readMisfires(rd) {
    const b = blob(await rd.ask("06A0", 6000)), i = b.indexOf("46A0"); if (i < 0) return {};
    const bits = parseInt(b.slice(i + 4, i + 12) || "0", 16), out = {};
    for (let n = 1; n <= 12; n++) { if (!(Math.floor(bits / 2 ** (31 - n)) & 1)) continue;
      const mid = (0xA1 + n).toString(16).toUpperCase(), r = blob(await rd.ask("06" + mid, 6000)), j = r.indexOf("46" + mid); if (j < 0) continue;
      const m = {}; for (let k = j + 2; r.slice(k, k + 2) === mid && r.length >= k + 18; k += 18) { const tid = r.slice(k + 2, k + 4), val = parseInt(r.slice(k + 6, k + 10), 16);
        if (tid === "0B") m.recent = val; if (tid === "0C") m.now = val; }
      if (Object.keys(m).length) out[n] = m; }
    return out;
  }
  function readiness(st) {
    if (!st || st.length < 4) return null; const [, b, c, d] = st, diesel = !!(b & 8), ok = [], wait = [];
    [[0, "Misfire"], [1, "Fuel system"], [2, "Engine parts"]].forEach(([bit, n]) => { if (b >> bit & 1) (b >> (bit + 4) & 1 ? wait : ok).push(n); });
    (diesel ? [[0, "NMHC catalyst"], [1, "NOx / SCR"], [3, "Boost pressure"], [5, "Exhaust gas sensor"], [6, "Particulate filter"], [7, "EGR / VVT"]]
      : [[0, "Catalytic converter"], [1, "Heated catalyst"], [2, "Fuel vapor (EVAP)"], [3, "Secondary air"], [4, "A/C system"], [5, "Oxygen sensors"], [6, "Oxygen sensor heaters"], [7, "EGR / VVT"]])
      .forEach(([bit, n]) => { if (c >> bit & 1) (d >> bit & 1 ? wait : ok).push(n); });
    return { ok, wait };
  }
  function describeFreeze(ff) {
    const b = []; if (!ff) return "";
    if ("rpm" in ff) b.push(ff.rpm < 1000 && (ff.speed || 0) < 5 ? "idling" : Math.round(ff.rpm) + " rpm");
    if ((ff.speed || 0) >= 5) b.push(Math.round(ff.speed * 0.621) + " mph");
    if ("load" in ff) b.push(ff.load + "% load");
    if ("coolant" in ff) b.push((ff.coolant < 60 ? "cold engine" : ff.coolant < 105 ? "warm engine" : "HOT engine") + ` (${Math.round(ff.coolant * 9 / 5 + 32)} °F)`);
    if ("ltft" in ff) b.push(`long-term fuel trim ${ff.ltft > 0 ? "+" : ""}${ff.ltft}%`);
    return b.join(", ");
  }
  function clues(code, ff, mis) {
    const first = [], out = []; code = code || ""; ff = ff || {}; mis = mis || {};
    const has = Object.keys(ff).length, idle = has && (ff.rpm ?? 9999) < 1000 && (ff.speed || 0) < 5, load = ff.load || 0, cold = has && (ff.coolant ?? 90) < 60, lt = (ff.ltft || 0) + (ff.stft || 0);
    if (["P0171", "P0174"].includes(code) && has) { if (idle) out.push(["Lean while idling: extra air sneaking in matters most at idle. That points to a VACUUM LEAK.", "vacuum-leak"]);
      else if (load >= 60 || (ff.rpm || 0) > 2500) out.push(["Lean under load: the engine needed more fuel than it got. That points to a weak FUEL PUMP or clogged filter, or a dirty MAF.", "fuel-pump-check"]); }
    if (["P0172", "P0175"].includes(code) && idle) out.push(["Rich at idle: check the MAF sensor first, then for a leaking injector.", "maf-clean"]);
    if (/^P030\d$/.test(code) && has) { if (load >= 60 || (ff.rpm || 0) > 3000) out.push(["Misfire under hard load: weak ignition coils break down when the engine works hardest.", "ignition-coil"]);
      else if (cold) out.push(["Misfire on a cold engine that may clear up when warm: worn plugs or a leaking injector are common.", "spark-plugs"]);
      else if (idle && lt > 10) out.push(["Misfire at idle with lean fuel trims: a vacuum leak can cause it.", "vacuum-leak"]); }
    if (code === "P0128" && "coolant" in ff) out.push([`When it set, the engine was only ${Math.round(ff.coolant * 9 / 5 + 32)} °F after driving. A thermostat stuck open is very likely.`, "thermostat"]);
    if (Object.keys(mis).length && (!code || /^P030\d$/.test(code))) {
      const now = {}, rec = {}; for (const [n, m] of Object.entries(mis)) { now[n] = m.now || 0; rec[n] = m.recent || 0; }
      const use = Object.values(now).some(Boolean) ? now : rec, total = Object.values(use).reduce((a, x) => a + x, 0);
      if (total) { const worst = Object.keys(use).reduce((a, k) => (use[k] > use[a] ? k : a)), others = Object.keys(use).filter((n) => n !== worst && use[n] && use[n] >= 0.25 * use[worst]);
        if (use[worst] / total >= 0.6) first.push([`The car's own counters say cylinder ${worst} is doing most of the misfiring (${use[worst]} of ${total}). Start there: swap cylinder ${worst}'s coil with a neighbor's.`, "coil-swap-test"]);
        else if (others.length) first.push([`Misfires are spread over cylinders ${[worst, ...others].sort().join(", ")}. Several cylinders at once points to something they share: plugs, a vacuum leak or fuel pressure.`, "spark-plugs"]); }
    }
    return first.concat(out);
  }
  function misfireHTML(mis) {
    const ks = Object.keys(mis || {}); if (!ks.length) return "";
    const top = Math.max(1, ...ks.map((k) => Math.max(mis[k].now || 0, mis[k].recent || 0)));
    return `<h2>🔥 Misfire counters</h2>` + ks.map((k) => { const v = mis[k].now ?? mis[k].recent ?? 0;
      return `<div class="row"><span>Cylinder ${k}</span><span style="flex:1;margin:0 8px;height:12px;border-radius:6px;background:linear-gradient(90deg,#ff8c42 ${Math.round(100 * v / top)}%,transparent 0);border:1px solid var(--edge)"></span><span>${mis[k].now || 0} now · ${mis[k].recent || 0} avg</span></div>`; }).join("");
  }
  const readyHTML = (r) => !r ? "" : r.wait.length ? `<div class="banner">🟡 Emissions test: ${r.wait.length} self-test(s) not finished (${esc(r.wait.join(", "))}). <a href="#ready">What this means</a></div>`
    : `<p class="ok">✅ Emissions test: all self-tests complete.</p>`;
  function clueJob(code) {
    const sc = store.get("scan", null) || store.get("demoscan", null); if (!sc) return [null, ""];
    let ff = sc.ff || {}; if (ff.code && ff.code !== code && !(sc.mis && /^P030\d$/.test(code))) ff = {};
    const h = clues(code, ff, sc.mis || {}); return h.length ? [h[0][1], h[0][0]] : [null, ""];
  }

  async function connect(demo) {
    const rd = demo ? new DemoReader() : new BleReader();
    await rd.open();
    await rd.ask("ATZ", 3000); for (const c of ["ATE0", "ATL0", "ATS0", "ATH0", "ATSP0"]) await rd.ask(c);
    const first = await rd.ask("0100", 12000);
    if (/UNABLE|ERROR/.test(first) || !hexRows(first).length) { rd.close(); throw new Error("The reader is on, but the car didn't answer. Turn the key to ON and try again."); }
    rd.can = "6789ABC".includes((await rd.ask("ATDPN")).trim().toUpperCase().replace(/^A/, "").slice(-1) || "0");
    return rd;
  }

  // ---------- screens ----------
  const page = (title, body, back = true) => { app.innerHTML = `<header>${back ? '<a class="back" href="#">‹ Home</a>' : ""}<h1>${esc(title)}</h1></header>${body}`; window.scrollTo(0, 0); };
  const lockNote = (what) => `<div class="banner">🔒 ${esc(what)} comes with Garage Wolf. <a href="#unlock">Unlock it</a></div>`;
  function driveLine(e) {
    const cls = { ok: "ok", soon: "warn", stop: "stop" }[e.drive];
    let h = `<p class="${cls}"><b>${esc(DRIVE[e.drive])}</b></p>`;
    if (e.flash_stop) h += `<p class="warn">⚠️ If the check-engine light is FLASHING, stop driving: unburned fuel can melt the catalytic converter.</p>`;
    if (e.airbag) h += `<p class="stop">⚠️ Airbag light on means the airbags may not work in a crash.</p>`;
    if (e.brakes) h += `<p class="warn">⚠️ ABS light on: normal brakes work, but no anti-lock. Leave extra stopping room.</p>`;
    if (hybrid()) h += `<p class="stop">⚡ Hybrid/electric car: NEVER touch orange cables or the high-voltage battery.</p>`;
    return h;
  }

  function home() {
    const scan = store.get("scan", null), log = store.get("log", []), saved = log.reduce((a, x) => a + x.saved, 0);
    page("🐺 Garage Wolf", `
      ${carName() ? `<p class="muted">🚗 ${esc(carName())}</p>` : ""}
      ${saved ? `<div class="headline"><div class="muted">Kept vs shop prices</div><div class="big">${money(saved)}</div></div>` : ""}
      ${scan ? `<p class="muted">Last scan ${esc(scan.when)}: ${scan.codes.length ? scan.codes.length + " code(s)" : "all clear"}</p>` : ""}
      <div class="grid">
        <a class="tile big" href="#scan">🔍 Scan my car</a>
        <a class="tile" href="#ask">💬 Ask Garage Wolf</a>
        <a class="tile" href="#code">🔎 Look up a code</a>
        <a class="tile" href="#demo">🧪 Practice car</a>
        <a class="tile" href="#quote">💵 Check a quote</a>
        <a class="tile" href="#live">📟 Live readings</a>
        <a class="tile" href="#misfires">🔥 Misfires</a>
        <a class="tile" href="#ready">🧪 Inspection ready?</a>
        <a class="tile" href="#log">📒 My repairs</a>
        <a class="tile" href="#car">🚗 My car</a>
        <a class="tile" href="#recalls">🛡️ Recalls</a>
        <a class="tile" href="#bulletins">📣 Bulletins</a>
        <a class="tile" href="#complaints">🗣️ What breaks</a>
        <a class="tile" href="#known">🚗 Known problems</a>
        <a class="tile" href="#rig">🚛 Rig mode (trucks)</a>
      </div>
      ${PAID ? "" : `<p><a href="#unlock">🔓 Unlock Garage Wolf</a> · <a href="#reader">Which reader do I need?</a></p>`}
      <p class="muted">${esc(G.disclaimer)}</p>`, false);
  }

  function codeForm(prefill) {
    page("Look up a code", `<form id="f"><label for="c">Code from the reader or parts store</label>
      <input id="c" placeholder="P0420" autocapitalize="characters" value="${esc(prefill || "")}" required><button class="go">Explain it</button></form>
      <p class="muted">No reader? Most auto parts stores read codes for free.</p>`);
    $("#f").onsubmit = (ev) => { ev.preventDefault(); const c = $("#c").value.trim().toUpperCase(); if (validCode(c)) location.hash = "#c/" + c; else alert("Codes look like P0420: a letter and 4 digits."); };
  }

  function explain(code) {
    const e = lookup(code);
    let h = `<p class="big">${esc(e.title)}</p>${driveLine(e)}`;
    if (e.known) h += PAID ? e.known.map(knownHTML).join("") : `<div class="banner">🚗 ${e.known.length} known problem(s) on your car match this code. <a href="#unlock">Unlock to see them</a></div>`;
    h += `<h2>Likely causes, cheapest first</h2>`;
    e.causes.forEach((c, i) => {
      const j = G.jobs[c.job], k = costs(c.job), locked = !PAID && i > 0;
      h += `<div class="cause ${locked ? "lock" : ""}"><b>${i + 1}. ${esc(j.title)}</b><span class="lvl">${esc(DIY[j.diy])}</span><br>
        <span class="muted">${esc(c.why)}</span><br>${j.diy < 5 ? `DIY ${rng(k.diy)} · shop about ${rng(k.shop)}` : "Shop job"}<br>
        ${locked ? "🔒" : `<a href="#job/${e.code}/${i + 1}">🛠️ Show me how</a>`}</div>`;
    });
    if (!PAID && e.causes.length > 1) h += lockNote("Every fix, step by step,");
    const [cj, why] = clueJob(e.code), ci = e.causes.findIndex((c) => c.job === cj);
    if (why && (PAID || store.get("demoscan", null))) h = `<div class="card">🔎 <b>Your car's own data:</b> ${esc(why)}${ci >= 0 ? ` <a href="#job/${e.code}/${ci + 1}">That's cause ${ci + 1}</a>` : ""}</div>` + h;
    page(e.code, `<div id="oyc"></div>` + h);
    onYourCar(e.code).then((x) => { const el = $("#oyc"); if (el) el.innerHTML = x; });
  }

  function jobCard(code, k, jidOverride) {
    const e = code === "-" ? { title: "", causes: [{ job: jidOverride }] } : lookup(code);
    k = Math.min(Number(k) || 1, e.causes.length);
    if (!PAID && k > 1) return page("Locked", lockNote("This fix"));
    const jid = e.causes[k - 1].job, j = G.jobs[jid], c = costs(jid);
    store.set("job", { code, job: jid, cause: k });
    const keep = (c.shop[0] + c.shop[1]) / 2 - (c.diy[0] + c.diy[1]) / 2;
    let h = `${code !== "-" ? `<p class="muted">For ${esc(code)}: ${esc(e.title)}</p>` : ""}
      <p><span class="lvl">${esc(DIY[j.diy])}</span>${j.minutes ? ` <span class="lvl">about ${j.minutes} min</span>` : ""}</p>
      ${j.diy < 5 ? `<div class="card">DIY ${rng(c.diy)} vs shop about ${rng(c.shop)}<br><b>You keep about ${money(keep)}</b></div>` : ""}
      ${j.tools.length ? `<p><b>Tools:</b> ${esc(j.tools.join(", "))}</p>` : ""}
      <ol class="steps">${j.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      <p>✔️ <b>Done when:</b> ${esc(j.check)}</p>${j.note ? `<p class="muted">Note: ${esc(j.note)}</p>` : ""}
      ${PAID ? (e.known || []).filter((x) => x.job === jid).map((x) => `<div class="card">🚗 <b>On your car:</b> ${esc(x.check || "")}${x.note ? "<br>" + esc(x.note) : ""}</div>`).join("") : ""}`;
    if (j.parts.length) {
      h += `<h2>Parts</h2>` + j.parts.map((p) => `<div class="row"><span>${esc(p.name)}</span><span>${rng(p.price)}</span></div>`).join("");
      h += `<p class="muted">At the counter say: "${esc(carName() || "YEAR MAKE MODEL ENGINE")}, I need: ${esc(j.parts.map((p) => p.name.split(" (")[0]).join("; "))}."</p>`;
      if (j.used === true) h += `<p>♻️ A used part from a salvage yard is a fair choice here. Ask about a warranty and match the part number.</p>`;
      if (j.used === false) h += `<p>Buy this one new.</p>`;
    }
    if (code !== "-" && e.causes.length > k) h += `<p><a href="#job/${code}/${k + 1}">Didn't fix it? Try cause ${k + 1}: ${esc(G.jobs[e.causes[k].job].title)}</a></p>`;
    h += PAID ? `<a class="tile big" href="#fixed">✅ I fixed it</a>` : lockNote("The repair log and savings counter");
    page(j.title, h);
  }

  async function scan(demo) {
    if (!PAID && !demo) return page("Scan my car", lockNote("Reading your car with a Bluetooth reader") + readerHelp());
    page(demo ? "Practice car" : "Scanning…", `<p class="muted">${demo ? "A pretend car so you can see how it works." : "Plug in the reader, turn the key to ON, then pick your reader in the list."}</p><p>⏳ Talking to the car…</p>`);
    let rd;
    try {
      rd = await connect(demo);
      const st = await pid(rd, "01"), stored = parseCodes(await rd.ask("03", 6000), "03", rd.can), pending = parseCodes(await rd.ask("07", 6000), "07", rd.can);
      const ff = stored.length ? await readFreeze(rd) : {}, mis = rd.can && [...stored, ...pending].some((c) => /^P030\d$/.test(c)) ? await readMisfires(rd) : {};
      rd.close();
      const mil = !!(st && st[0] & 0x80), codes = [...stored, ...pending.filter((c) => !stored.includes(c))], ready = readiness(st);
      store.set(demo ? "demoscan" : "scan", { when: new Date().toLocaleDateString(), codes, pending: pending.filter((c) => !stored.includes(c)), ff, mis });
      let h = `<p>Check-engine light: <b>${mil ? "ON" : "off"}</b> · ${stored.length} code(s)${pending.length ? ` + ${pending.length} pending` : ""}</p>`;
      if (!codes.length) h += `<p class="big ok">✅ No trouble codes.</p>`;
      codes.forEach((c) => { const e = lookup(c), [cj] = (PAID || demo) ? clueJob(c) : [null], k = Math.max(0, e.causes.findIndex((x) => x.job === cj)), j = G.jobs[e.causes[k].job];
        h += `<div class="card"><b>${c}</b>${pending.includes(c) && !stored.includes(c) ? " (pending)" : ""}: ${esc(e.title)}${driveLine(e)}${e.known && (PAID || demo) ? `🚗 Known on your car: ${esc(shortTxt(e.known[0].pattern, 140))}<br>` : ""}${k ? "Your car's data points to" : "Most likely fix"}: ${esc(j.title)} <span class="lvl">${esc(DIY[j.diy])}</span><br><a href="#c/${c}">See all causes</a> · <a href="#job/${c}/${k + 1}">🛠️ Show me how</a></div>`; });
      const main = ff.code || stored[0];
      if (Object.keys(ff).length) h += `<div class="card">🧊 <b>When ${esc(main || "the code")} was set:</b> ${esc(describeFreeze(ff))}</div>`;
      h += misfireHTML(mis);
      if (PAID || demo) h += clues(main, ff, mis).map(([t]) => `<div class="card">🔎 ${esc(t)}</div>`).join("");
      else if (clues(main, ff, mis).length) h += lockNote("What your car's own data points to");
      h += readyHTML(ready);
      h += `<a class="tile big" href="#ask">💬 At the shop? Ask Garage Wolf</a>`;
      if (codes.length) h += `<button class="plain" id="clr">🧹 Clear the codes (after a repair)</button>`;
      if (demo) h += `<p><button class="plain" id="reset">Reset the practice car</button></p>`;
      page(demo ? "🧪 Practice car" : "Scan results", h);
      const clr = $("#clr"); if (clr) clr.onclick = async () => {
        if (!confirm("Only clear codes after a repair. Clearing also resets the emissions self-tests. Clear now?")) return;
        const r2 = await connect(demo); const ok = hexRows(await r2.ask("04", 6000)).join("").includes("44"); r2.close();
        alert(ok ? "Codes cleared. Drive normally for 2-3 days, then scan again. Clearing also resets the emissions self-tests, so check 'Ready for inspection?' before a test." : "The car didn't accept it. Key ON, engine OFF, then try again."); location.hash = demo ? "#demo" : "#scan"; route(); };
      const rs = $("#reset"); if (rs) rs.onclick = () => { store.del("demo"); route(); };
    } catch (err) { if (rd) rd.close(); page("Couldn't scan", `<div class="banner">${esc(err.message)}</div>` + readerHelp()); }
  }

  async function live() {
    if (!PAID) return page("Live readings", lockNote("Live readings"));
    page("Live readings", "<p>⏳ Talking to the car…</p>");
    try {
      const rd = await connect(false), L = G.rules.live;
      const rpm = await pid(rd, "0C"), t = await pid(rd, "05"), st = await pid(rd, "06"), lt = await pid(rd, "07"), volts = await rd.ask("ATRV"); rd.close();
      const r = rpm ? (rpm[0] * 256 + rpm[1]) / 4 : 0, running = r > 300; let h = "";
      if (rpm) h += `<div class="row"><span>Engine</span><span>${r.toFixed(0)} rpm${running ? "" : " (off)"}</span></div>`;
      if (t) { const c = t[0] - 40; h += `<div class="row"><span>Coolant</span><span>${(c * 9 / 5 + 32).toFixed(0)} °F · ${c >= L.coolant_hot_c ? '<b class="stop">HOT, pull over</b>' : c >= 80 ? "normal" : "warming up"}</span></div>`; }
      const v = parseFloat((volts.match(/\d+\.\d/) || [])[0]);
      if (v) h += `<div class="row"><span>Battery</span><span>${v.toFixed(1)} V · ${running ? (v < L.charging_low_v ? '<b class="warn">not charging well</b>' : v > L.charging_high_v ? '<b class="warn">overcharging</b>' : "charging OK") : (v > L.battery_weak_v ? "OK" : '<b class="warn">weak, get it tested</b>')}</span></div>`;
      if (st && lt) { const l = (lt[0] - 128) * 100 / 128; h += `<div class="row"><span>Fuel trim</span><span>${l > 0 ? "+" : ""}${l.toFixed(0)}% · ${l > L.trim_warn_pct ? '<b class="warn">running lean (air leak, dirty MAF)</b>' : l < -L.trim_warn_pct ? '<b class="warn">running rich</b>' : "normal"}</span></div>`; }
      page("📟 Live readings", h || "<p>The car didn't send readings.</p>");
    } catch (err) { page("Couldn't connect", `<div class="banner">${esc(err.message)}</div>` + readerHelp()); }
  }

  const STOP = new Set(["replace", "the", "and", "with", "check", "test", "find", "your", "from", "have", "before", "after", "take", "trust",
    "for", "fix", "new", "need", "needs", "they", "say", "says", "said", "told", "want", "wants", "car", "clean", "bad", "this", "that", "sensor",
    "sensors", "valve", "job", "part", "parts", "real", "work", "done", "shop", "also", "just", "them", "there", "what", "when", "will", "into"]);
  function jobFromText(t) {
    t = t.toLowerCase(); let best = null, score = 0;
    for (const [jid, j] of Object.entries(G.jobs)) { if (jid === "shop-only") continue;
      const words = new Set((jid + " " + j.title).toLowerCase().match(/[a-z0-9]{4,}/g).filter((w) => !STOP.has(w)));
      const s = [...words].filter((w) => new RegExp("\\b" + w + "s?\\b").test(t)).length; if (s > score) { best = jid; score = s; } }
    return best;
  }
  function quote() {
    if (!PAID) return page("Check a quote", lockNote("Checking shop quotes"));
    page("💵 Check a shop quote", `<form id="f"><label for="p">What did they quote?</label><input id="p" inputmode="decimal" placeholder="1850" required>
      <label for="w">For what? (the job or the code)</label><input id="w" placeholder="catalytic converter  or  P0420" required><button class="go">Is it fair?</button></form><div id="out"></div>`);
    $("#f").onsubmit = (ev) => { ev.preventDefault();
      const price = parseFloat($("#p").value.replace(/[$,]/g, "")), what = $("#w").value, cm = what.toUpperCase().match(/\b[PCBU][0-9A-F]{4}\b/);
      let jid = jobFromText(what);
      if (!jid && cm) jid = [...lookup(cm[0]).causes].reverse().map((c) => c.job).find((x) => x !== "shop-only");
      if (!jid) { $("#out").innerHTML = `<div class="card">I don't know that job well enough to judge it. Ask for parts and labor hours written separately.</div>`; return; }
      const j = G.jobs[jid], c = costs(jid), hi = c.shop[1] * SHOP.fair_slack;
      let h = `<div class="card"><b>${money(price)} · ${esc(j.title)}</b><br>Typical shop price: ${rng(c.shop)} (${j.hours} h labor at ${money(rate())}/h + parts)<br>Doing it yourself: ${rng(c.diy)} · ${esc(DIY[j.diy])}<br>`;
      if (price > hi) h += `<p class="stop"><b>🚩 That's high: about ${money(price - c.shop[1])} over the normal range.</b></p>Ask them: Which part number? How many labor hours? Can I see the old part? Then get a second quote.`;
      else if (price < c.shop[0] * 0.7) h += `<p class="warn">🤔 Unusually low. Make sure it's the full job: parts, labor and tax.</p>`;
      else h += `<p class="ok"><b>✅ That's within the normal range.</b></p>`;
      if (jid === "catalytic-converter") h += `<p>Before paying for a cat: did they check for exhaust leaks, the O2 sensors and misfires?</p>`;
      if (j.diy <= 2) h += `<p>💪 You can do this one. <a href="#jobname/${jid}">Show me how</a></p>`;
      $("#out").innerHTML = h + "</div>"; };
  }

  // ---------- 💬 Ask Garage Wolf (at the shop) ----------
  // Rules-first answers built from YOUR scan: works offline, never invents a diagnosis.
  const ALIASES = [
    [/\b(cat|cats|catalytic|converter)\b/, "catalytic-converter"], [/\b(o2|oxygen|a\/?f|air[- ]fuel)\s*sensor/, "o2-upstream"],
    [/\bdownstream\b|\bafter the cat\b|\bsensor 2\b/, "o2-downstream"], [/\bcoil|coil ?pack/, "ignition-coil"],
    [/\bspark ?plug|\btune[- ]?up/, "spark-plugs"], [/\btiming (chain|belt)|\btiming\b/, "timing-check"],
    [/\bthrottle body|\bthrottle\b/, "throttle-clean"], [/\bfuel pump/, "fuel-pump-check"], [/\binjector/, "injector"],
    [/\bbrake/, "brake-check"], [/\bbattery\b(?!.*hybrid)/, "battery"], [/\bhybrid battery/, "hybrid-battery"], [/\balternator/, "alternator"],
    [/\bpurge/, "evap-purge-valve"], [/\bvent (valve|solenoid)/, "evap-vent-valve"], [/\bsmoke test|\bevap\b/, "evap-smoke-test"],
    [/\bmass air|\bmaf\b/, "maf-clean"], [/\bvacuum/, "vacuum-leak"], [/\bpcv\b/, "pcv-valve"], [/\begr valve/, "egr-valve"], [/\begr\b/, "egr-clean"],
    [/\bcarbon|\bwalnut/, "carbon-clean"], [/\blifter/, "lifter-check"], [/\bthermostat/, "thermostat"], [/\bgas cap/, "gas-cap"],
    [/\bexhaust leak|\bmanifold gasket/, "exhaust-leak"], [/\bcam(shaft)? sensor|\bcrank(shaft)? sensor/, "cam-crank-sensor"],
    [/\bvvt|\bvariable valve|\bphaser|\boil control valve/, "vvt-solenoid"], [/\bwheel speed|\babs sensor/, "wheel-speed-sensor"],
    [/\bcoolant|\bantifreeze|\bflush/, "coolant-check"], [/\bvalve cover/, "valve-cover-pcv"], [/\bair pump|\bsecondary air/, "air-pump"],
  ];
  const NOT_COVERED = /\b(head gasket|transmission|trans\b|cv (axle|joint)|axle|strut|shock|control arm|ball joint|tie rod|wheel bearing|ac\b|a\/c|compressor|water pump|radiator|rack|steering|alignment|tires?)\b/;
  // near-misses ("alternative" -> alternator, "catalitic", "sparkplug"): typos and voice slips at the counter
  const TERMS = { alternator: "alternator", catalytic: "catalytic-converter", converter: "catalytic-converter", thermostat: "thermostat",
    injector: "injector", injectors: "injector", sparkplug: "spark-plugs", sparkplugs: "spark-plugs", battery: "battery", throttle: "throttle-clean",
    oxygen: "o2-upstream", ignition: "ignition-coil", coilpack: "ignition-coil", camshaft: "cam-crank-sensor", crankshaft: "cam-crank-sensor",
    vacuum: "vacuum-leak", exhaust: "exhaust-leak", purge: "evap-purge-valve", brakes: "brake-check", lifters: "lifter-check", coolant: "coolant-check" };
  function lev(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length]; }
  function fuzzyJob(q) {
    const words = q.replace(/[^a-z ]/g, " ").split(/\s+/).filter((w) => w.length >= 5);
    const joined = q.replace(/[^a-z]/g, "");
    for (const k of ["sparkplug", "coilpack"]) if (joined.includes(k)) return { jid: TERMS[k], heard: k };
    let best = null;
    for (const w of words) for (const [term, jid] of Object.entries(TERMS)) {
      let pre = 0; while (pre < w.length && pre < term.length && w[pre] === term[pre]) pre++;
      const d = lev(w, term);
      if ((pre >= 6 || d <= Math.max(1, Math.floor(term.length / 4))) && (!best || d < best.d)) best = { jid, heard: w, term, d };
    }
    return best && G.jobs[best.jid] ? best : null;
  }
  function askJob(q) {
    for (const [rx, jid] of ALIASES) if (rx.test(q) && G.jobs[jid]) return jid;
    if (NOT_COVERED.test(q)) return null;                      // "transmission", "struts"…: not something the engine computer reports
    return jobFromText(q) || (fuzzyJob(q) || {}).jid || null;
  }
  function lastScan() {
    const real = store.get("scan", null), demo = store.get("demoscan", null);
    return real && real.codes ? { ...real, demo: false } : demo && demo.codes ? { ...demo, demo: true } : null;
  }
  const isMisfire = (c) => /^P030\d$/.test(c);
  function askAnswer(q0) {
    const q = " " + String(q0 || "").toLowerCase() + " ", sc = lastScan(), out = [], asks = [];
    if (window.RigWolf && /\b(truck|rig|semi|def|dpf|nox|scr|regen|derate|doser|spn)\b/.test(q)) {
      const r = window.RigWolf.answer(q0); if (r) return { html: r, rig: true };
    }
    if (!sc) return { html: `<div class="card">I need a scan first, so I can answer from <b>your car's</b> data. <a href="#scan">Scan my car</a> (or try the <a href="#demo">practice car</a>).</div>` };
    const codes = sc.codes || [], info = codes.map((c) => ({ c, e: lookup(c) })), worst = ["stop", "soon", "ok"].find((d) => info.some((x) => x.e.drive === d)) || "ok";
    const priceM = q.match(/\$\s?(\d[\d,]*(\.\d+)?)|(\d[\d,]{2,})\s*(dollars|bucks)/), price = priceM ? parseFloat((priceM[1] || priceM[3]).replace(/,/g, "")) : 0;
    const named = (q.toUpperCase().match(/\b[PCBU][0-9A-F]{4}\b/g) || []);
    const jid = askJob(q);
    const head = `<p class="muted">From your ${sc.demo ? "practice-car" : ""} scan${sc.when ? " (" + esc(sc.when) + ")" : ""}: ${codes.length ? codes.map(esc).join(", ") : "no trouble codes"}</p>`;
    if (/\bsafe\b|\bdrive it\b|\bdrivable|\bdriveable|\btow\b|\bcan i drive/.test(q)) {
      out.push(`<p class="${{ stop: "stop", soon: "warn", ok: "ok" }[worst]}"><b>${esc(DRIVE[worst])}</b></p>`);
      if (codes.some(isMisfire)) out.push(`<p class="warn">⚠️ If the check-engine light starts FLASHING, stop driving: a heavy misfire can ruin the catalytic converter.</p>`);
    }
    if (/\btoday\b|\bright now\b|\bright away\b|\burgent|\bimmediately|\bwait\b/.test(q))
      out.push(`<p>${worst === "stop" ? "🛑 Your scan has a <b>stop-driving</b> code, so yes, deal with it now." : worst === "soon" ? "⚠️ Nothing on your scan says <b>today</b>, but don't let it sit for weeks." : "✅ Nothing on your scan is urgent. You have time to get a second opinion."}</p>`);
    if (jid && jid !== "shop-only") {
      const j = G.jobs[jid], k = costs(jid), hits = info.map((x) => ({ ...x, i: x.e.causes.findIndex((cz) => cz.job === jid) })).filter((x) => x.i >= 0);
      const fz = !ALIASES.some(([rx]) => rx.test(q)) && !jobFromText(q) && fuzzyJob(q);
      out.push(`<h2>"${esc(j.title)}"</h2>` + (fz ? `<p class="muted">I read "${esc(fz.heard)}" as ${esc(j.title.toLowerCase())}. If that's not it, type the part again.</p>` : ""));
      if (hits.length) {
        const h0 = hits.sort((a, b) => a.i - b.i)[0];
        out.push(`<p>✅ That <b>is</b> a real possibility for <b>${esc(h0.c)}</b> (${esc(h0.e.title)}). It's cause <b>#${h0.i + 1}</b> on the cheapest-first list.</p>`);
        const before = h0.e.causes.slice(0, h0.i).filter((cz) => cz.job !== "shop-only");
        if (before.length) {
          out.push(`<p>🤔 But these are cheaper or more common and come first:</p><ul>${before.map((cz) => { const bj = G.jobs[cz.job], bk = costs(cz.job); return `<li><b>${esc(bj.title)}</b>: shop about ${rng(bk.shop)}${bj.diy <= 2 ? " (or DIY " + rng(bk.diy) + ")" : ""}</li>`; }).join("")}</ul>`);
          asks.push(`"Did you already rule out: ${before.map((cz) => G.jobs[cz.job].title.split(" (")[0].toLowerCase()).slice(0, 3).join("; ")}?"`);
        }
        if ((sc.pending || []).includes(h0.c)) out.push(`<p class="muted">Note: ${esc(h0.c)} is only pending (not confirmed yet).</p>`);
      } else if (codes.length) {
        out.push(`<p>🚩 Your scan <b>doesn't point to this</b>. None of your codes (${codes.map(esc).join(", ")}) list "${esc(j.title.toLowerCase())}" as a likely cause.</p>`);
        asks.push(`"What test or reading shows I need this? Can you show me?"`);
      } else {
        out.push(`<p>Your scan shows <b>no engine codes</b>, so the engine computer isn't asking for this. That doesn't rule out problems it can't see (noises, leaks, wear), so ask what they found.</p>`);
        asks.push(`"What did you see or measure that shows it's needed?"`);
      }
      if (jid === "catalytic-converter" && codes.some(isMisfire)) {
        out.push(`<div class="card stop">🔥 <b>You have a misfire code.</b> A misfire makes a good converter look bad AND can damage a new one. <b>Fix the misfire first</b>, clear the codes, drive a few days and re-check before buying a converter.</div>`);
        asks.push(`"Can we fix the misfire first and re-test the converter after?"`);
      }
      if (["catalytic-converter", "o2-downstream", "o2-upstream"].includes(jid)) asks.push(`"Did you check for exhaust leaks and look at the O2 sensor readings?"`);
      out.push(`<p>💵 Typical shop price: <b>${rng(k.shop)}</b> (${j.hours} h labor at ${money(rate())}/h + parts)${j.diy < 5 ? ` · DIY ${rng(k.diy)} (${esc(DIY[j.diy])})` : ""}</p>`);
      if (price) {
        const hi = k.shop[1] * SHOP.fair_slack;
        out.push(price > hi ? `<p class="stop"><b>🚩 ${money(price)} is high: about ${money(price - k.shop[1])} over the normal range.</b></p>`
          : price < k.shop[0] * 0.7 ? `<p class="warn">🤔 ${money(price)} is unusually low. Make sure it's the full job: parts, labor and tax.</p>`
          : `<p class="ok">✅ ${money(price)} is within the normal range.</p>`);
      }
      asks.push(`"Can I get parts and labor hours written separately, and keep the old part?"`);
      out.push(`<p><a href="#jobname/${jid}">🛠️ See how this job is done</a></p>`);
    } else if (NOT_COVERED.test(q)) {
      out.push(`<p>That's outside what the engine computer reports (Garage Wolf reads engine and emissions codes). I can't confirm or deny it from your scan.</p>`);
      asks.push(`"Can you show me the part or the measurement that shows it's worn?"`, `"How urgent is it: safety now, or can it wait?"`);
    }
    for (const c of named.filter((c) => !codes.includes(c))) {
      const e = lookup(c);
      out.push(`<div class="card"><b>${esc(c)}</b>: ${esc(e.title)}${driveLine(e)}Most likely first: ${esc(G.jobs[e.causes[0].job].title)}. <a href="#c/${c}">All causes</a><br><span class="muted">This code isn't on your scan.</span></div>`);
    }
    if (!out.length && price) {
      out.push(`<p>💵 I see a price (${money(price)}) but not which part it's for, so I can't judge it yet. Type the part name, like "${money(price)} for a new alternator".</p>`);
      asks.push(`"Can you write down the part name and the labor hours for that ${money(price)}?"`);
    }
    if (!out.length) {
      out.push(`<p>I couldn't match that to a specific part. Here's what your scan says:</p>` + (info.length ? info.map((x) => `<div class="card"><b>${esc(x.c)}</b>: ${esc(x.e.title)}${driveLine(x.e)}Start with: ${esc(G.jobs[x.e.causes[0].job].title)} · <a href="#c/${x.c}">all causes</a></div>`).join("") : `<p class="ok">✅ No trouble codes.</p>`)
        + `<p class="muted">Tip: name the part they mentioned ("they say I need a new O2 sensor") or ask "is it safe to drive?"</p>`);
      asks.push(`"Which code or test result is this repair for?"`);
    }
    if (asks.length) out.push(`<div class="card"><b>🗣️ Ask your mechanic:</b><ul>${[...new Set(asks)].map((a) => `<li>${esc(a)}</li>`).join("")}</ul></div>`);
    return { html: head + out.join(""), job: jid };
  }
  function askScreen() {
    const sc = lastScan();
    const canTalk = "webkitSpeechRecognition" in window || "SpeechRecognition" in window;
    page("💬 Ask Garage Wolf", `<p class="muted">At the shop? Type (or say) what the mechanic told you. I answer from ${sc ? "your scan" : "your scan (do one first)"}.</p>
      <form id="af"><textarea id="q" rows="3" placeholder="They say I need a new catalytic converter for $1,800" required></textarea>
      <div class="grid"><button class="go">Ask</button>${canTalk ? `<button type="button" class="plain" id="mic">🎤 Say it</button>` : ""}</div></form>
      <p class="muted">Try: "Is it safe to drive?" · "They want $400 for spark plugs" · "Do I need it today?" · "What is P0420?"</p><div id="ans"></div>`);
    const go = () => { const r = askAnswer($("#q").value); $("#ans").innerHTML = r.html; };
    $("#af").onsubmit = (ev) => { ev.preventDefault(); go(); };
    const mic = $("#mic"); if (mic) mic.onclick = () => {
      const R = window.SpeechRecognition || window.webkitSpeechRecognition, r = new R(); r.lang = "en-US"; mic.textContent = "🎤 Listening…";
      r.onresult = (e) => { $("#q").value = e.results[0][0].transcript; go(); }; r.onend = () => { mic.textContent = "🎤 Say it"; }; r.start(); };
  }

  function fixed() {
    const job = store.get("job", null);
    if (!PAID || !job) return home();
    const j = G.jobs[job.job];
    page("✅ I fixed it", `<p>${esc(j.title)}</p><form id="f"><label for="c">What did you spend?</label><input id="c" inputmode="decimal" placeholder="45">
      <label for="n">Notes (optional)</label><input id="n" placeholder="used coil from the yard"><button class="go">Log it</button></form>`);
    $("#f").onsubmit = (ev) => { ev.preventDefault(); const c = costs(job.job), cost = parseFloat($("#c").value) || (c.diy[0] + c.diy[1]) / 2;
      const saved = j.diy < 5 ? Math.max(0, Math.round((c.shop[0] + c.shop[1]) / 2 - cost)) : 0, log = store.get("log", []);
      log.push({ date: new Date().toLocaleDateString(), code: job.code, job: job.job, cost, saved, note: $("#n").value, car: carName() });
      store.set("log", log); store.set("job", null);
      page("Nice work 🐺", `<div class="headline"><div class="muted">You kept about</div><div class="big">${money(saved)}</div></div><p>Total kept: <b>${money(log.reduce((a, x) => a + x.saved, 0))}</b></p><p>Next: clear the codes, drive 2-3 days, then scan again to make sure they stay gone.</p>`); };
  }

  function logScreen() {
    if (!PAID) return page("My repairs", lockNote("The repair log"));
    const log = store.get("log", []);
    page("📒 My repairs", log.length ? log.slice().reverse().map((x) => `<div class="row"><span>${esc(x.date)} · ${esc(G.jobs[x.job].title)}${x.note ? `<br><span class="muted">${esc(x.note)}</span>` : ""}</span><span>${money(x.cost)}<br><span class="ok">kept ${money(x.saved)}</span></span></div>`).join("")
      + `<p><b>Total kept: ${money(log.reduce((a, x) => a + x.saved, 0))}</b></p>` : "<p>No repairs yet. Finish a job and tap “I fixed it”.</p>");
  }

  function carScreen() {
    const c = carId();
    page("🚗 My car", `${c ? `<div class="card"><b>${esc(carName())}</b><br><span class="muted">VIN ${esc(c.vin || "not added")}</span></div>` : ""}
      <form id="v"><label for="vin">VIN (best: I'll know your exact car)</label><input id="vin" autocapitalize="characters" placeholder="1HGFB2F5XEA000000" value="${esc((c && c.vin) || "")}">
      <p class="muted">On the dashboard by the windshield (driver's side), the door jamb sticker, or your insurance card.</p><button class="go">Look up my car</button></form><p id="vmsg"></p>
      <form id="f"><label for="c">…or type year, make, model</label><input id="c" value="${esc(carName())}" placeholder="2014 Honda Civic">
      <label for="r">Shop labor rate where you live ($/hour)</label><input id="r" inputmode="decimal" value="${rate()}"><button class="go">Save</button></form>`);
    $("#v").onsubmit = async (ev) => { ev.preventDefault(); const vin = $("#vin").value.trim().toUpperCase(), bad = vinProblem(vin);
      if (bad) { $("#vmsg").textContent = "🤔 " + bad; return; }
      $("#vmsg").textContent = "⏳ Looking it up…";
      try { const car = await decodeVin(vin); store.set("carid", car); store.set("car", [car.year, car.make, car.model, car.trim, car.engine].filter(Boolean).join(" ")); location.hash = "#recalls"; }
      catch (err) { $("#vmsg").textContent = "Couldn't look that up right now. Check your signal and try again."; } };
    $("#f").onsubmit = (ev) => { ev.preventDefault(); const t = $("#c").value.trim(); store.set("car", t); store.set("rate", parseFloat($("#r").value) || SHOP.labor_rate);
      const m = t.match(/\b(19[89]\d|20[0-4]\d)\s+([A-Za-z-]+)\s+([A-Za-z0-9-]+)/);
      if (m) store.set("carid", { year: m[1], make: m[2], model: m[3] }); location.hash = ""; };
  }

  function knownScreen() {
    const c = carId(); if (!c) return carScreen();
    if (!PAID) return page("🚗 Known problems", lockNote("Known problems for your exact car"));
    if (!myPacks().length) return page("🚗 Known problems", `<p>No known-problem pack for ${esc(c.make)} yet. Codes still get the full cheapest-first list, recalls and bulletins.</p>`);
    const ks = knownFor(null);
    page("🚗 Known problems", ks.length ? ks.map((k) => knownHTML(k) + `<p class="muted" style="margin-top:-4px">Codes: ${esc(k.codes.join(", "))}</p>`).join("") + `<p class="muted">Patterns reported by owners and mechanics, not guarantees. Your car's own data (Scan) comes first.</p>`
      : `<p>Nothing on the known-problem list for the ${esc(c.year + " " + c.make + " " + c.model)}. Good news.</p>`);
  }

  async function readyScreen() {
    if (!PAID) return page("🧪 Ready for inspection?", lockNote("The emissions readiness check"));
    page("🧪 Ready for inspection?", "<p>⏳ Talking to the car…</p>");
    try { const rd = await connect(false), r = readiness(await pid(rd, "01")); rd.close();
      if (!r) return page("🧪 Ready for inspection?", "<p>The car didn't report its self-tests.</p>");
      page("🧪 Ready for inspection?", r.ok.map((n) => `<div class="row"><span>${esc(n)}</span><span class="ok">✅ done</span></div>`).join("") + r.wait.map((n) => `<div class="row"><span>${esc(n)}</span><span class="warn">⏳ not finished</span></div>`).join("")
        + (r.wait.length ? `<p>These finish on their own with normal driving, usually 3-7 days of mixed city and highway. They reset whenever codes are cleared or the battery is disconnected, so don't clear codes right before a test. Many states allow 1 unfinished (2000 and older: 2). Check yours.</p>`
          : `<p class="big ok">All done. With no check-engine light, the car is ready for an emissions test.</p>`)); }
    catch (err) { page("Couldn't connect", `<div class="banner">${esc(err.message)}</div>` + readerHelp()); }
  }

  async function misfiresScreen() {
    if (!PAID) return page("🔥 Misfire counters", lockNote("Misfire counters"));
    page("🔥 Misfire counters", "<p>⏳ Talking to the car…</p>");
    try { const rd = await connect(false);
      if (!rd.can) { rd.close(); return page("🔥 Misfire counters", `<p>Misfire counters need a 2008-or-newer car. The <a href="#jobname/coil-swap-test">coil swap test</a> works on any car.</p>`); }
      const mis = await readMisfires(rd); rd.close();
      if (!Object.keys(mis).length) return page("🔥 Misfire counters", `<p>This car doesn't share misfire counters (some brands don't). The <a href="#jobname/coil-swap-test">coil swap test</a> still works.</p>`);
      const sc = store.get("scan", {}) || {}; sc.mis = mis; store.set("scan", sc);
      page("🔥 Misfire counters", misfireHTML(mis) + clues(null, {}, mis).map(([t]) => `<div class="card">🔎 ${esc(t)}</div>`).join("") + `<p class="muted">Drive 10-15 minutes first. Counters fill up while driving.</p>`); }
    catch (err) { page("Couldn't connect", `<div class="banner">${esc(err.message)}</div>` + readerHelp()); }
  }

  async function recallsScreen() {
    const c = carId(); if (!c) return carScreen();
    page("🛡️ Recalls", "<p>⏳ Checking NHTSA…</p>");
    let rec; try { rec = await getRecalls(); } catch (e) {
      return page("🛡️ Recalls", `<div class="banner">Couldn't reach NHTSA from here. Check on their site: <a href="https://www.nhtsa.gov/recalls" target="_blank" rel="noopener">nhtsa.gov/recalls</a> (type your VIN).</div>`); }
    let h = `<p class="muted">${esc(carName())}</p>`;
    if (!rec.length) h += `<p class="big ok">✅ No safety recalls on record for this model.</p>`;
    rec.sort((a, b) => (b.park || b.outside) - (a.park || a.outside)).forEach((r) => {
      h += `<div class="card">${r.park ? '<p class="stop"><b>🔴 DON\'T DRIVE until this is fixed.</b></p>' : r.outside ? '<p class="stop"><b>🔴 PARK OUTSIDE until fixed (fire risk).</b></p>' : ""}
        <b>${esc(r.component)}</b> <span class="muted">${esc(r.id)}</span><br>${esc(shortTxt(r.summary, 300))}<br><span class="muted">Fix: ${esc(shortTxt(r.remedy, 220))}</span></div>`; });
    if (rec.length) h += `<p><b>Recall repairs are FREE at any dealer of that brand</b>, no matter how old the car is or who owns it.</p>
      <p>Were yours already done? <a href="https://www.nhtsa.gov/recalls" target="_blank" rel="noopener">Check your VIN at nhtsa.gov/recalls</a>.</p>`;
    page("🛡️ Recalls", h);
  }

  async function bulletinsScreen() {
    const c = carId(); if (!c) return carScreen();
    if (!PAID) return page("📣 Carmaker bulletins", lockNote("Carmaker bulletins and warranty extensions for your car"));
    const b = await getBulletins(null);
    page("📣 Carmaker bulletins", `<p class="muted">${esc(carName())}: ${b.length} notice(s) that name a trouble code, plus warranty extensions and service campaigns.</p>`
      + (b.length ? b.slice(0, 30).map((x) => `<div class="card">${x.type === WARR ? "🛡️ <b>Warranty extension</b> (may be free) · " : ""}<b>${esc(x.comps || x.type)}</b> <span class="muted">${esc(x.date.slice(0, 4))}</span><br>${esc(shortTxt(x.summary, 300))}<br><span class="muted">Ask for bulletin ${esc(x.id)}${x.codes.length ? " · codes " + esc(x.codes.join(", ")) : ""}</span></div>`).join("")
        : "<p>No notices on file for this car.</p>") + `<p class="muted">Show the bulletin number to the dealer or your mechanic.</p>`);
  }

  async function complaintsScreen() {
    const c = carId(); if (!c) return carScreen();
    if (!PAID) return page("🗣️ What breaks on my car", lockNote("Owner complaints for your car"));
    page("🗣️ What breaks on my car", "<p>⏳ Checking NHTSA…</p>");
    try { const d = await getComplaints();
      page("🗣️ What breaks on my car", d.count ? `<p>${d.count} owner complaints to NHTSA for the ${esc(c.year + " " + c.make + " " + c.model)}. Most about:</p>`
        + d.top.map(([n, k]) => `<div class="row"><span>${esc(n)}</span><span>${k}</span></div>`).join("") + `<p class="muted">Near the top of this list? It's a known weak spot for this car, not bad luck.</p>` : "<p>No owner complaints on file.</p>"); }
    catch (e) { page("🗣️ What breaks on my car", `<div class="banner">Couldn't reach NHTSA from here right now.</div>`); }
  }

  function readerHelp() {
    return `<h2>Which reader do I need?</h2><p>A <b>Bluetooth Low Energy (BLE)</b> OBD-II reader, usually sold as “works with iPhone and Android”, about $20–40.</p>
      <p class="muted">${esc(G.noBluetoothShort)}</p><p>The port is under the dashboard on the driver's side. Plug it in and turn the key to ON.</p>`;
  }

  function unlock() {
    page("🔓 Unlock Garage Wolf", `<p>One price, no subscription: the Bluetooth reader, every fix step by step, live readings, quote checks, and your repair log with money kept.</p>
      ${G.buyUrl ? `<a class="tile big" href="${esc(G.buyUrl)}" target="_blank" rel="noopener">Get a key on our website</a>` : ""}
      <form id="f"><label for="key">Paste your key (from your purchase email)</label><input id="key" placeholder="BW1.…" autocomplete="off" required><button class="go">Unlock</button></form><p id="msg"></p>`);
    $("#f").onsubmit = async (ev) => { ev.preventDefault();
      try { await checkKey($("#key").value); store.set("key", $("#key").value.trim()); await loadLicense(); page("Unlocked 🐺", "<p>Garage Wolf is fully unlocked on this phone.</p>"); }
      catch (err) { $("#msg").textContent = "❌ " + err.message; } };
  }

  async function route() {
    await loadLicense();
    const h = decodeURIComponent(location.hash.slice(1)), [a, b, c] = h.split("/");
    if (a === "c" && validCode(b)) return explain(b);
    if (a === "job" && validCode(b)) return jobCard(b.toUpperCase(), c);
    if (a === "jobname" && G.jobs[b]) return jobCard("-", 1, b);
    if (window.RigWolf && window.RigWolf.handles(a)) return window.RigWolf.route(a, b, c);
    const r = { code: () => codeForm(), scan: () => scan(false), demo: () => scan(true), live, quote, fixed, log: logScreen, ask: askScreen, car: carScreen, unlock, recalls: recallsScreen, ready: readyScreen, misfires: misfiresScreen, known: knownScreen, bulletins: bulletinsScreen, complaints: complaintsScreen,
      reader: () => page("The reader", readerHelp()) }[a];
    return r ? r() : home();
  }
  window.addEventListener("hashchange", route);
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    const hadOld = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js").then((reg) => reg.update()).catch(() => {});
    navigator.serviceWorker.addEventListener("controllerchange", () => {            // a new version just finished downloading
      if (!hadOld || document.getElementById("upd")) return;
      const b = document.createElement("button"); b.id = "upd"; b.className = "go";
      b.style.cssText = "position:fixed;left:12px;right:12px;bottom:16px;z-index:99";
      b.textContent = "🐺 New version of Garage Wolf ready. Tap to update";
      b.onclick = () => location.reload(); document.body.appendChild(b);
    });
  }
  window.GW = { page, esc, store, $, BleReader }; // shared with Rig Wolf (rig.js)
  window.GarageTest = { askAnswer, vault: VAULT, knownFor, rankCauses, lookup, parseCodes, dtc, costs, jobFromText, vinProblem, getBulletins, clues, readiness, describeFreeze }; // for the tests
  vaultOpen().then(route);
})();
