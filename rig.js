// Rig Wolf: heavy-truck mode inside Garage Wolf Pocket.
// Trucks use SAE J1939: each computer keeps broadcasting its active faults (the "DM1" message) about once a second.
// We only LISTEN. Nothing is ever sent to the truck's computers (read-only, always).
// Works with an ELM327-style BLE reader in J1939 mode through a 9-pin Deutsch to OBD2 cable, or a Rig Wolf board.
(function (root) {
  "use strict";
  const DM1 = 0xfeca, TP_CM = 0xec00, TP_DT = 0xeb00;

  // ---------- pure core (also runs in Node for the tests) ----------
  function idInfo(id) {
    const dp = (id >>> 24) & 1, pf = (id >>> 16) & 0xff, ps = (id >>> 8) & 0xff, sa = id & 0xff;
    return { pgn: (dp << 16) | (pf << 8) | (pf >= 0xf0 ? ps : 0), sa, ps };
  }

  // Lines from the reader: "18 FE CA 00 04 FF 6E 00 04 01 FF FF" (29-bit id then data), any spacing.
  function frames(text) {
    const out = [];
    for (let ln of String(text).replace(/\r/g, "\n").split("\n")) {
      ln = ln.trim().toUpperCase();
      if (!ln || /SEARCHING|STOPPED|BUFFER|OK|ELM|\?/.test(ln)) continue;
      const hex = ln.replace(/[^0-9A-F]/g, "");
      if (hex.length < 10 || hex.length % 2) continue;
      const id = parseInt(hex.slice(0, 8), 16), data = [];
      for (let i = 8; i < hex.length; i += 2) data.push(parseInt(hex.slice(i, i + 2), 16));
      out.push(Object.assign({ data }, idInfo(id)));
    }
    return out;
  }

  // DM1 payload -> lamps + faults
  function decodeDM1(bytes, sa) {
    const b0 = bytes[0] || 0, lamp = (s) => ((b0 >> s) & 3) === 1;
    const lamps = { mil: lamp(6), stop: lamp(4), warn: lamp(2), protect: lamp(0) };
    const faults = [];
    for (let i = 2; i + 3 < bytes.length; i += 4) {
      const [a, b, c, d] = bytes.slice(i, i + 4);
      if (a === 0xff && b === 0xff && c === 0xff) continue;
      const spn = a | (b << 8) | ((c >> 5) << 16), fmi = c & 0x1f, oc = d & 0x7f;
      if (spn === 0 && fmi === 0) continue;
      faults.push({ spn, fmi, oc, sa });
    }
    return { lamps, faults };
  }

  // All frames -> active faults per computer (single-frame DM1 and multi-frame BAM transport)
  function readDM1(text) {
    const bam = {}, byModule = {}, heard = {};
    const take = (sa, bytes) => { byModule[sa] = decodeDM1(bytes, sa); };
    for (const f of frames(text)) {
      heard[f.sa] = (heard[f.sa] || 0) + 1;
      if (f.pgn === DM1) take(f.sa, f.data);
      else if (f.pgn === TP_CM && f.data[0] === 0x20) {
        const pgn = f.data[5] | (f.data[6] << 8) | (f.data[7] << 16);
        if (pgn === DM1) bam[f.sa] = { size: f.data[1] | (f.data[2] << 8), n: f.data[3], got: {} };
      } else if (f.pgn === TP_DT && bam[f.sa]) {
        const m = bam[f.sa];
        m.got[f.data[0]] = f.data.slice(1, 8);
        if (Object.keys(m.got).length >= m.n) {
          let all = [];
          for (let k = 1; k <= m.n; k++) all = all.concat(m.got[k] || []);
          take(f.sa, all.slice(0, m.size));
          delete bam[f.sa];
        }
      }
    }
    const faults = [], lamps = { mil: false, stop: false, warn: false, protect: false };
    for (const sa of Object.keys(byModule)) {
      const m = byModule[sa];
      for (const k of Object.keys(lamps)) lamps[k] = lamps[k] || m.lamps[k];
      for (const x of m.faults) if (!faults.some((y) => y.spn === x.spn && y.fmi === x.fmi && y.sa === x.sa)) faults.push(x);
    }
    return { lamps, faults, modules: Object.keys(byModule).map(Number), heard: Object.keys(heard).map(Number) };
  }

  // Build DM1 frames (for the practice rig and the tests): same bytes a truck sends.
  function encodeDM1(sa, faults, lampByte) {
    const bytes = [lampByte == null ? 0x04 : lampByte, 0xff];
    for (const f of faults) bytes.push(f.spn & 0xff, (f.spn >> 8) & 0xff, (((f.spn >> 16) & 7) << 5) | (f.fmi & 0x1f), (f.oc || 1) & 0x7f);
    const hx = (n) => n.toString(16).toUpperCase().padStart(2, "0"), id = (p) => p + hx(sa);
    const line = (idh, data) => idh.match(/../g).join(" ") + " " + data.map(hx).join(" ");
    if (bytes.length <= 8) { while (bytes.length < 8) bytes.push(0xff); return [line(id("18FECA"), bytes)]; }
    const n = Math.ceil(bytes.length / 7), out = [line(id("1CECFF"), [0x20, bytes.length & 0xff, bytes.length >> 8, n, 0xff, 0xca, 0xfe, 0x00])];
    for (let k = 0; k < n; k++) { const chunk = bytes.slice(k * 7, k * 7 + 7); while (chunk.length < 7) chunk.push(0xff); out.push(line(id("1CEBFF"), [k + 1].concat(chunk))); }
    return out;
  }

  // Plain-English explanation of one fault from the library (Garage Wolf's own words).
  function explain(lib, spn, fmi, sa) {
    const s = (lib.spn || {})[spn], f = (lib.fmi || {})[fmi] || { text: "problem code " + fmi, kind: "real" };
    let rule = null;
    for (const r of lib.rules || []) {
      if ((r.spn || []).indexOf(spn) === -1) continue;
      if (r.fmi && r.fmi.indexOf(fmi) === -1) continue;
      rule = r; break;
    }
    const generic = { circuit: "generic-circuit", network: "generic-network", mech: "generic-mech" }[f.kind] || "generic-real";
    const causes = rule ? rule.causes : [{ job: generic, why: "Based on the kind of fault (" + f.text + ")." }];
    return {
      spn, fmi, sa,
      module: (lib.modules || {})[sa] || (sa == null ? "" : "Computer #" + sa),
      part: s ? s.name : "Fault number " + spn + " (not in Rig Wolf's library yet)",
      system: s ? s.system : "",
      what: f.text, kind: f.kind,
      title: rule ? rule.title : (s ? s.name + ": " + f.text : "Fault " + spn + ": " + f.text),
      drive: rule ? rule.drive : (f.kind === "real" ? "soon" : "ok"),
      note: rule ? rule.note || "" : "",
      causes: causes.map((c) => Object.assign({ job: c.job, why: c.why }, (lib.jobs || {})[c.job] || { title: c.job })),
      known: !!s,
    };
  }

  const PRACTICE = [
    { sa: 0, faults: [{ spn: 4364, fmi: 18, oc: 3 }, { spn: 3226, fmi: 2, oc: 1 }, { spn: 110, fmi: 15, oc: 2 }] },
    { sa: 61, faults: [{ spn: 3364, fmi: 1, oc: 2 }] },
    { sa: 11, faults: [{ spn: 168, fmi: 4, oc: 5 }] },
  ];

  const core = { frames, readDM1, decodeDM1, encodeDM1, explain, idInfo, PRACTICE };
  if (typeof module !== "undefined" && module.exports) module.exports = core;
  if (typeof window === "undefined") return;

  // ---------- screens (use Garage Wolf's own page, store and Bluetooth reader) ----------
  const W = () => window.GW, LIB = () => (window.GARAGE && window.GARAGE.rig) || {};
  const DRIVE = { ok: ["ok", "✅ OK to drive. Get it checked soon."], soon: ["warn", "⚠️ Fix within days. It may derate or get worse."],
    stop: ["stop", "🛑 Stop safely and shut down. Don't keep driving."] };

  // ---------- the "yet" engine: codes Rig Wolf doesn't know get logged, sent (with your OK) and added ----------
  // rig-extra.json sits next to this file. New codes go there (Garage Wolf's own words) and every phone picks them up.
  let extraTried = false;
  function loadExtra() {
    if (extraTried) return Promise.resolve(); extraTried = true;
    return fetch("rig-extra.json", { cache: "no-cache" }).then((r) => r.ok ? r.json() : null).then((x) => {
      if (!x || !window.GARAGE) return; const L = window.GARAGE.rig = window.GARAGE.rig || {};
      if (x.reportUrl) window.GARAGE.rigReportUrl = x.reportUrl;
      ["spn", "fmi", "modules", "jobs"].forEach((k) => { if (x[k]) L[k] = Object.assign({}, L[k] || {}, x[k]); });
      if (x.rules) L.rules = x.rules.concat(L.rules || []);
    }).catch(() => {});
  }
  const SEEN = "rigseen", OUTBOX = "rigoutbox";
  function logSeen(list, how) {
    const m = W().store.get(SEEN, {}), now = new Date().toISOString().slice(0, 10);
    list.forEach((x) => { const k = x.spn + "/" + x.fmi, o = m[k] || { spn: x.spn, fmi: x.fmi, n: 0, first: now };
      Object.assign(o, { sa: x.sa, module: x.module, known: x.known, last: now, how }); o.n++; m[k] = o; });
    W().store.set(SEEN, m);
  }
  function unknownSeen() { return Object.values(W().store.get(SEEN, {})).filter((o) => !o.known && !o.sent); }
  const REPORT_URL = () => (window.GARAGE && window.GARAGE.rigReportUrl) || "";
  function payload(o, f) {
    const last = W().store.get("rigscan", null);
    return { v: 1, app: "rig", spn: o.spn, fmi: o.fmi, sa: o.sa == null ? null : o.sa, module: o.module || "", known: !!o.known,
      truck: { make: f.make || "", year: f.year || "", engine: f.engine || "" }, dash: f.dash || "", fix: f.fix || "",
      others: last && last.label !== "Practice rig" ? last.faults.map((x) => x.spn + "/" + x.fmi) : [], when: new Date().toISOString(),
      lib: (window.GARAGE && window.GARAGE.version) || "" };
  }
  function asText(p) {
    return "🐺 Rig Wolf code report\nSPN " + p.spn + " · FMI " + p.fmi + (p.module ? " · " + p.module : "") + (p.known ? " (known)" : " (NOT in library yet)")
      + "\nTruck: " + [p.truck.year, p.truck.make, p.truck.engine].filter(Boolean).join(" ") + (p.dash ? "\nDash says: " + p.dash : "")
      + (p.fix ? "\nWhat fixed it: " + p.fix : "") + (p.others.length ? "\nOther active faults: " + p.others.join(", ") : "")
      + "\n\n" + JSON.stringify(p);
  }
  async function deliver(p) {   // send to Wolf HQ if set up; otherwise hand it to the phone's share sheet (Telegram, email, text)
    const url = REPORT_URL();
    if (url) {
      try { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) }); if (r.ok) return "sent"; } catch (e) {}
      const ob = W().store.get(OUTBOX, []); ob.push(p); W().store.set(OUTBOX, ob.slice(-50)); return "queued";
    }
    if (navigator.share) { try { await navigator.share({ title: "Rig Wolf code SPN " + p.spn + "/" + p.fmi, text: asText(p) }); return "shared"; } catch (e) { return "cancelled"; } }
    location.href = "mailto:?subject=" + encodeURIComponent("Rig Wolf code SPN " + p.spn + "/" + p.fmi) + "&body=" + encodeURIComponent(asText(p)); return "shared";
  }
  async function flushOutbox() { const url = REPORT_URL(), ob = W().store.get(OUTBOX, []); if (!url || !ob.length || !navigator.onLine) return;
    const left = []; for (const p of ob) { try { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) }); if (!r.ok) left.push(p); } catch (e) { left.push(p); } }
    W().store.set(OUTBOX, left); }
  const MAKES = ["Freightliner", "Peterbilt", "Kenworth", "International", "Volvo", "Mack", "Western Star", "Other"];
  const ENGINES = ["Cummins X15 / ISX", "Cummins X12 / L9 / B6.7", "Detroit DD13 / DD15 / DD16", "PACCAR MX-11 / MX-13", "Volvo D11 / D13", "Mack MP7 / MP8", "Navistar A26 / N13", "Other / not sure"];
  function reportForm(spn, fmi, fixOnly) {
    const e = W().esc, lib = LIB(), x = explain(lib, spn, fmi, null), t = W().store.get("rigtruck", {}), sel = (id, arr, v) => `<select id="${id}"><option value="">Pick one</option>${arr.map((o) => `<option${o === v ? " selected" : ""}>${e(o)}</option>`).join("")}</select>`;
    W().page(fixOnly ? "✅ What fixed it?" : "📮 Teach Rig Wolf this code", `
      <div class="card"><p class="muted">SPN ${spn} · FMI ${fmi}</p><p class="big">${e(x.title)}</p></div>
      <p>${fixOnly ? "Tell Rig Wolf what actually fixed it. Real fixes from real trucks are what make the advice better for every driver." : "Rig Wolf doesn't know this one yet. Send it in and it gets researched and added, then every Rig Wolf user gets it."}</p>
      <form id="rp"><label>Truck make</label>${sel("mk", MAKES, t.make)}
      <label>Year</label><input id="yr" inputmode="numeric" maxlength="4" placeholder="2019" value="${e(t.year || "")}">
      <label>Engine</label>${sel("en", ENGINES, t.engine)}
      ${fixOnly ? "" : `<label>What the dash says (optional)</label><input id="ds" maxlength="140" placeholder="e.g. 'Check DEF', derate to 55 mph">`}
      <label>${fixOnly ? "What fixed it" : "What fixed it, if you already know (optional)"}</label><textarea id="fx" rows="3" maxlength="400" style="width:100%;box-sizing:border-box;font:inherit;padding:10px;border-radius:10px" placeholder="e.g. replaced the NOx sensor wiring pigtail, chafed near the frame"></textarea>
      <p class="muted">Sends the fault number, truck make, year and engine, and your notes. Never your VIN, location or name.</p>
      <button class="go">${REPORT_URL() ? "📮 Send to Garage Wolf" : "📮 Send it (opens your share menu)"}</button></form><p id="rpst" class="muted"></p>`);
    W().$("#rp").onsubmit = async (ev) => { ev.preventDefault();
      const f = { make: W().$("#mk").value, year: W().$("#yr").value.replace(/\D/g, "").slice(0, 4), engine: W().$("#en").value, dash: W().$("#ds") ? W().$("#ds").value.trim() : "", fix: W().$("#fx").value.trim() };
      if (fixOnly && !f.fix) { W().$("#rpst").textContent = "Write what fixed it first."; return; }
      W().store.set("rigtruck", { make: f.make, year: f.year, engine: f.engine });
      const seen = W().store.get(SEEN, {})[spn + "/" + fmi] || { spn, fmi, sa: null, module: "", known: x.known };
      const res = await deliver(payload(seen, f));
      if (res === "cancelled") { W().$("#rpst").textContent = "Not sent."; return; }
      const m = W().store.get(SEEN, {}); if (m[spn + "/" + fmi]) { m[spn + "/" + fmi].sent = true; W().store.set(SEEN, m); }
      W().$("#rpst").innerHTML = res === "queued" ? "📦 No signal: saved, it sends next time you're online." : "✅ Thanks. Rig Wolf just got smarter.";
    };
  }
  function seenPage() {
    const e = W().esc, all = Object.values(W().store.get(SEEN, {})).sort((a, b) => (a.known - b.known) || (b.n - a.n));
    W().page("📮 Codes Rig Wolf is learning", `<p class="muted">Every truck fault you've scanned or looked up. The ones not in the library yet can be sent in to get added.</p>`
      + (all.length ? all.map((o) => `<div class="card"><p class="muted">SPN ${o.spn} · FMI ${o.fmi}${o.module ? " · " + e(o.module) : ""} · seen ${o.n}x · last ${e(o.last)}</p>
        <p><b>${o.known ? "✅ In the library" : o.sent ? "📮 Sent, being added" : "❓ Not in the library yet"}</b></p>
        <p><a href="#rigf/${o.spn}/${o.fmi}">See it</a> · ${o.known || o.sent ? "" : `<a href="#rigsend/${o.spn}/${o.fmi}">📮 Teach Rig Wolf</a> · `}<a href="#rigfix/${o.spn}/${o.fmi}">✅ What fixed it</a></p></div>`).join("")
      : `<p>No truck faults yet. Scan a rig or look up a fault.</p>`));
  }

  function home() {
    const last = W().store.get("rigscan", null), e = W().esc;
    W().page("🚛 Rig Wolf", `
      <p class="muted">Heavy-truck mode (J1939). Reads the faults your truck is broadcasting. Read-only: it never changes anything on the truck.</p>
      ${last ? `<p class="muted">Last scan ${e(last.when)}: ${last.faults.length ? last.faults.length + " fault(s)" : "no active faults"}</p>` : ""}
      <div class="grid">
        <a class="tile big" href="#rigscan">🔍 Scan my rig</a>
        <a class="tile" href="#rigdemo">🧪 Practice rig</a>
        <a class="tile" href="#rigcode">🔎 Look up a fault</a>
        <a class="tile" href="#righelp">🔌 Plug &amp; reader</a>
        <a class="tile" href="#rigseen">📮 Codes I've seen${unknownSeen().length ? " (" + unknownSeen().length + " to teach)" : ""}</a>
        <a class="tile" href="#">🚗 Car mode</a>
      </div>`);
  }

  function help() {
    W().page("🔌 Plug & reader", `
      <p><b>The truck's plug:</b> a round <b>9-pin Deutsch</b> connector under the dash, driver's side.
        <b>Black</b> = older trucks (250k); <b>green</b> = newer (can run 500k; a green port takes both cables).</p>
      <p><b>To test with a car reader:</b> a <b>9-pin Deutsch to OBD2 (16-pin) adapter cable</b> + a BLE ELM327 reader
        (like the Vgate iCar Pro BT3.0/BLE4.0). Not every reader's J1939 mode works: if the scan hears nothing, that reader can't do trucks.</p>
      <p><b>Power:</b> most US trucks are 12-volt. On a 24-volt truck, use a reader rated for 24 V (or the Rig Wolf board).</p>
      <p class="warn">Rig Wolf only listens. Never let any tool "write" or "program" a truck module unless you know exactly what it does.</p>`);
  }

  function codeForm() {
    W().page("🔎 Look up a truck fault", `<form id="rf">
      <label for="spn">SPN (the part)</label><input id="spn" inputmode="numeric" placeholder="3226" required>
      <label for="fmi">FMI (what's wrong)</label><input id="fmi" inputmode="numeric" placeholder="4" required>
      <button class="go">Explain it</button></form>
      <p class="muted">Dash screens often show faults like "SPN 3226 FMI 4".</p>`);
    W().$("#rf").onsubmit = (ev) => { ev.preventDefault(); location.hash = "#rigf/" + parseInt(W().$("#spn").value, 10) + "/" + parseInt(W().$("#fmi").value, 10); };
  }

  function faultHTML(x, open) {
    const e = W().esc, d = DRIVE[x.drive] || DRIVE.soon;
    return `<div class="card"><p class="muted">${e(x.module ? x.module + " · " : "")}SPN ${x.spn} · FMI ${x.fmi}${x.oc ? " · seen " + x.oc + "x" : ""}</p>
      <p class="big">${e(x.title)}</p>
      <p>${e(x.part)}: ${e(x.what)}.</p>
      <p class="${d[0]}">${d[1]}</p>${x.note ? `<p>${e(x.note)}</p>` : ""}
      <details${open ? " open" : ""}><summary>What to check, cheapest first</summary><ol>
      ${x.causes.map((c) => `<li><b>${e(c.title)}</b>${c.diy ? ` <span class="muted">(${c.diy >= 5 ? "shop job" : "DIY level " + c.diy + "/5"})</span>` : ""}<br>${e(c.why)}
        ${c.steps ? `<ul>${c.steps.map((s) => `<li>${e(s)}</li>`).join("")}</ul>` : ""}</li>`).join("")}
      </ol></details>${x.known ? "" : `<p class="muted">This fault number isn't in Rig Wolf's library <b>yet</b>. The advice above is based on the kind of fault.</p>
      <a class="tile big" href="#rigsend/${x.spn}/${x.fmi}">📮 Teach Rig Wolf this code</a>`}
      <p class="muted"><a href="#rigfix/${x.spn}/${x.fmi}">✅ Fixed it? Tell Rig Wolf what worked</a></p></div>`;
  }

  function lampsHTML(l) {
    let h = "";
    if (l.stop) h += `<p class="stop">🛑 Red STOP lamp is on: pull over safely and shut the engine down.</p>`;
    if (l.protect) h += `<p class="warn">⚠️ Engine protection lamp is on: the engine may cut power.</p>`;
    if (l.warn) h += `<p class="warn">⚠️ Amber warning lamp is on.</p>`;
    if (l.mil) h += `<p class="warn">⚠️ Emissions (check engine) lamp is on.</p>`;
    return h;
  }

  // What Rig Wolf actually heard, so "no faults" is never a mystery.
  function heardHTML(r, lib, nFaults) {
    const name = (sa) => (lib.modules || {})[sa] || "Computer #" + sa, heard = r.heard || [];
    const talk = heard.length ? heard.map(name).join(", ") : "none";
    const reported = r.modules.map(name).join(", ");
    let h = `<div class="card">👂 <b>Heard from ${heard.length} computer(s):</b> ${W().esc(talk)}<br>`
      + (r.modules.length ? `📋 Sent a fault report: ${W().esc(reported)}` : `📋 None of them sent a fault report while I listened.`) + `</div>`;
    if (!nFaults) h += `<div class="banner">Dash showing a warning (like <b>Check Trans</b>) but this says clear? Some computers, often older transmissions, report on a second line (J1587) or only when asked, and Rig Wolf can't hear those yet. The warning is still real.<br><a href="#rigscan/long">🔁 Listen longer (30 seconds)</a></div>`;
    return h;
  }

  function showResult(r, label, log) {
    const lib = LIB(), list = r.faults.map((f) => explain(lib, f.spn, f.fmi, f.sa));
    const order = { stop: 0, soon: 1, ok: 2 };
    list.sort((a, b) => order[a.drive] - order[b.drive]);
    W().store.set("rigscan", { when: new Date().toLocaleString(), faults: r.faults, label });
    if (label !== "Practice rig") logSeen(list, "scan");
    W().page("🚛 " + label, (list.length ? `<p>${list.length} active fault(s) from ${r.modules.length} computer(s).</p>` : `<p class="big">✅ No active faults.</p>`)
      + (label === "My rig" ? heardHTML(r, lib, list.length) : "")
      + lampsHTML(r.lamps) + list.map((x, i) => faultHTML(x, i === 0)).join("")
      + `<p class="muted">Rig Wolf is a repair guide, not a guarantee. Safety-critical faults (brakes, steering) go to a qualified shop.</p>`
      + (log ? `<details><summary class="muted">What the reader said</summary><pre style="white-space:pre-wrap;font-size:12px">${W().esc(log.join("\n"))}</pre></details>` : ""));    if (W().shareBar) W().shareBar(label === "Practice rig" ? "Practice rig scan" : "Truck scan");
  }

  async function scan(practice, ms) {
    ms = ms || 6000;
    if (practice) {
      const text = PRACTICE.map((m) => encodeDM1(m.sa, m.faults).join("\n")).join("\n");
      return showResult(readDM1(text), "Practice rig");
    }
    W().page("🔍 Scan my rig", `<p>Plug in the reader (9-pin adapter), key ON, then tap Connect.${ms > 6000 ? ` <b>Long listen: ${ms / 1000} seconds per try.</b>` : ""}</p><button class="go" id="go">Connect</button><p id="st" class="muted"></p>`);
    W().$("#go").onclick = async () => {
      const st = W().$("#st"), rd = new (W().BleReader)(), log = [], clip = (t) => String(t || "(nothing)").replace(/\s+/g, " ").trim().slice(0, 240);
      const say = async (c) => { const a = await rd.ask(c, 3000); log.push(c + " → " + clip(a)); return a || ""; };
      try {
        st.textContent = "Connecting…"; await rd.open();
        st.textContent = "Setting up truck mode…";
        await say("ATZ"); await say("ATI"); for (const c of ["ATE0", "ATL0", "ATS1", "ATH1", "ATJHF0"]) await say(c);
        // Trucks talk at 250k (most) or 500k (many 2016+ green-port trucks). Try both.
        const speeds = [["250k", ["ATSPA"]], ["500k", ["ATPB4201", "ATSPB"]]];
        let text = "", noJ1939 = false;
        for (const [name, cmds] of speeds) {
          let bad = false; for (const c of cmds) if (/\?/.test(await say(c))) bad = true;
          if (bad) { if (name === "250k") noJ1939 = true; continue; }
          st.textContent = `Listening to the truck (${name} speed)…`;
          text = await rd.listen("ATDM1", ms); log.push(`ATDM1 @${name} → ` + clip(text));
          if (!frames(text).length) { text = await rd.listen("ATMA", ms); log.push(`ATMA @${name} → ` + clip(text)); }
          if (frames(text).length) break;
        }
        rd.close(); W().store.set("rigdebug", { when: new Date().toLocaleString(), log });
        if (!frames(text).length) {
          st.innerHTML = (noJ1939 ? "❌ This reader doesn't speak truck (J1939). It works on cars, but a truck needs a J1939 reader."
            : "Heard nothing from the truck at either speed. Check: key ON, adapter pushed in all the way. If both are fine, this reader can't hear trucks.")
            + `<details style="margin-top:10px"><summary>What the reader said</summary><pre style="white-space:pre-wrap;font-size:12px">${W().esc(log.join("\n"))}</pre></details>`
            + `<p><button class="plain" id="dbg">📤 Send this to Rig Wolf</button></p>`;
          W().$("#dbg").onclick = async () => { const t = "Rig Wolf reader log\n" + new Date().toLocaleString() + "\n\n" + log.join("\n");
            try { if (navigator.share) return await navigator.share({ title: "Rig Wolf reader log", text: t }); } catch (e) { return; }
            try { await navigator.clipboard.writeText(t); alert("Copied. Paste it in a message."); } catch (e) {} };
          return;
        }
        log.push(`Heard ${frames(text).length} message(s)`);
        W().store.set("rigdebug", { when: new Date().toLocaleString(), log });
        showResult(readDM1(text), "My rig", log);
      } catch (err) { rd.close(); st.textContent = "❌ " + (err.message || err); }
    };
  }

  root.RigWolf = Object.assign({}, core, {
    route(a, b, c) {
      return loadExtra().then(() => { flushOutbox();
        const sp = parseInt(b, 10), fm = parseInt(c, 10);
        if (a === "rigf") { const x = explain(LIB(), sp, fm, null); logSeen([x], "lookup"); W().page("🚛 Truck fault", faultHTML(x, true)); if (W().shareBar) W().shareBar("Truck code SPN " + sp + " FMI " + fm); return; }
        if (a === "rigsend") return reportForm(sp, fm, false);
        if (a === "rigfix") return reportForm(sp, fm, true);
        return ({ rig: home, rigscan: () => scan(false, b === "long" ? 30000 : 6000), rigdemo: () => scan(true), rigcode: codeForm, righelp: help, rigseen: seenPage }[a] || home)(); });
    },
    handles: (a) => ["rig", "rigscan", "rigdemo", "rigcode", "righelp", "rigf", "rigsend", "rigfix", "rigseen"].indexOf(a) !== -1,
  });
})(typeof window !== "undefined" ? window : globalThis);
