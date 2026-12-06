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
    const bam = {}, byModule = {};
    const take = (sa, bytes) => { byModule[sa] = decodeDM1(bytes, sa); };
    for (const f of frames(text)) {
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
    return { lamps, faults, modules: Object.keys(byModule).map(Number) };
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
        <a class="tile" href="#ask">💬 Ask Garage Wolf</a>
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
      </ol></details>${x.known ? "" : `<p class="muted">This fault number isn't in Rig Wolf's library yet. The advice is based on the kind of fault.</p>`}</div>`;
  }

  function lampsHTML(l) {
    let h = "";
    if (l.stop) h += `<p class="stop">🛑 Red STOP lamp is on: pull over safely and shut the engine down.</p>`;
    if (l.protect) h += `<p class="warn">⚠️ Engine protection lamp is on: the engine may cut power.</p>`;
    if (l.warn) h += `<p class="warn">⚠️ Amber warning lamp is on.</p>`;
    if (l.mil) h += `<p class="warn">⚠️ Emissions (check engine) lamp is on.</p>`;
    return h;
  }

  function showResult(r, label) {
    const lib = LIB(), list = r.faults.map((f) => explain(lib, f.spn, f.fmi, f.sa));
    const order = { stop: 0, soon: 1, ok: 2 };
    list.sort((a, b) => order[a.drive] - order[b.drive]);
    W().store.set("rigscan", { when: new Date().toLocaleString(), faults: r.faults, label });
    W().page("🚛 " + label, (list.length ? `<p>${list.length} active fault(s) from ${r.modules.length} computer(s).</p>` : `<p class="big">✅ No active faults.</p>`)
      + lampsHTML(r.lamps) + list.map((x, i) => faultHTML(x, i === 0)).join("")
      + `<a class="tile big" href="#ask">💬 At the shop? Ask Garage Wolf</a><p class="muted">Rig Wolf is a repair guide, not a guarantee. Safety-critical faults (brakes, steering) go to a qualified shop.</p>`);
  }

  async function scan(practice) {
    if (practice) {
      const text = PRACTICE.map((m) => encodeDM1(m.sa, m.faults).join("\n")).join("\n");
      return showResult(readDM1(text), "Practice rig");
    }
    W().page("🔍 Scan my rig", `<p>Plug in the reader (9-pin adapter), key ON, then tap Connect.</p><button class="go" id="go">Connect</button><p id="st" class="muted"></p>`);
    W().$("#go").onclick = async () => {
      const st = W().$("#st"), rd = new (W().BleReader)();
      try {
        st.textContent = "Connecting…"; await rd.open();
        st.textContent = "Setting up truck mode…";
        for (const c of ["ATZ", "ATE0", "ATL0", "ATS1", "ATH1", "ATJHF0", "ATSPA"]) await rd.ask(c, 3000);
        st.textContent = "Listening to the truck for 6 seconds…";
        let text = await rd.listen("ATDM1", 6000);
        if (/\?/.test(text) || !frames(text).length) text = await rd.listen("ATMA", 6000);    // reader without ATDM1: listen to everything
        rd.close();
        if (!frames(text).length) { st.textContent = "Heard nothing from the truck. Check: key ON, adapter cable seated, and that this reader supports J1939 (protocol A)."; return; }
        showResult(readDM1(text), "My rig");
      } catch (err) { rd.close(); st.textContent = "❌ " + (err.message || err); }
    };
  }

  // 💬 Ask, truck edition: "they say I need a new DPF" -> is it on the list for YOUR faults, and what comes first?
  const RIG_ALIASES = [[/\bdpf\b.*\b(replace|new|clean)|\b(replace|new|clean).*\bdpf\b/, "dpf-clean"], [/\bregen/, "dpf-regen"],
    [/\bnox\b/, "nox-sensor"], [/\bdoser|\bdef (injector|nozzle)/, "def-doser-replace"], [/\bscr\b|\bcatalyst/, "scr-catalyst"],
    [/\begr cooler/, "egr-cooler"], [/\begr\b/, "egr-clean"], [/\bturbo actuator|\bvgt/, "turbo-actuator"], [/\bturbo/, "turbo"],
    [/\binjector/, "injector-replace"], [/\bdef\b.*\b(sensor|quality)/, "def-quality-sensor"], [/\bdef\b/, "def-drain-refill"],
    [/\bwater pump/, "water-pump"], [/\bthermostat/, "thermostat"], [/\bfan clutch/, "fan-clutch"], [/\bair dryer/, "air-dryer"],
    [/\bcompressor|\bgovernor/, "compressor-governor"], [/\bbatter/, "battery-test"], [/\balternator/, "alternator-test"], [/\bfuel filter/, "fuel-filters"]];
  function answer(q0) {
    const q = String(q0 || "").toLowerCase(), e = W().esc, last = W().store.get("rigscan", null), lib = LIB();
    if (!last) return null;
    const list = last.faults.map((f) => explain(lib, f.spn, f.fmi, f.sa));
    let jid = null; for (const [rx, j] of RIG_ALIASES) if (rx.test(q) && (lib.jobs || {})[j]) { jid = j; break; }
    let h = `<p class="muted">From your truck scan (${e(last.when)}): ${list.length ? list.map((x) => "SPN " + x.spn + "/" + x.fmi).join(", ") : "no active faults"}</p>`;
    const asks = [];
    if (/safe|drive|derate|limp/.test(q)) { const w = list.some((x) => x.drive === "stop") ? "stop" : list.length ? "soon" : "ok"; h += `<p class="${DRIVE[w][0]}"><b>${DRIVE[w][1]}</b></p>`; }
    if (jid) {
      const j = lib.jobs[jid], hit = list.map((x) => ({ x, i: x.causes.findIndex((c) => c.job === jid) })).filter((y) => y.i >= 0).sort((a, b) => a.i - b.i)[0];
      h += `<h2>"${e(j.title)}"</h2>`;
      if (hit) {
        h += `<p>✅ That's on the list for <b>${e(hit.x.title)}</b>: step <b>#${hit.i + 1}</b>.</p>`;
        const before = hit.x.causes.slice(0, hit.i);
        if (before.length) { h += `<p>🤔 These come first (cheaper or more common):</p><ul>${before.map((c) => `<li><b>${e(c.title)}</b></li>`).join("")}</ul>`;
          asks.push(`"Did you already rule out: ${before.slice(0, 3).map((c) => c.title.toLowerCase()).join("; ")}?"`); }
      } else if (list.length) { h += `<p>🚩 None of your active faults point to this. Ask what test showed it.</p>`; asks.push(`"Which fault code and reading is this for?"`); }
      else h += `<p>No active faults right now, so the truck isn't asking for this. Ask what they found.</p>`;
      if (jid === "dpf-clean" || jid === "scr-catalyst") asks.push(`"Did you try a parked regen and check the DEF quality and sensor hoses first?"`);
    } else if (!/safe|drive|derate|limp/.test(q)) {
      h += list.length ? list.map((x) => `<div class="card"><b>${e(x.title)}</b><br>Start with: ${e(x.causes[0].title)}</div>`).join("") : `<p class="ok">✅ No active faults.</p>`;
      asks.push(`"Which fault code is this repair for?"`);
    }
    asks.push(`"Can I get parts and labor hours written separately, and keep the old part?"`);
    return h + `<div class="card"><b>🗣️ Ask your mechanic:</b><ul>${asks.map((a) => `<li>${e(a)}</li>`).join("")}</ul></div>`;
  }

  root.RigWolf = Object.assign({}, core, { answer,
    route(a, b, c) {
      if (a === "rigf") return W().page("🚛 Truck fault", faultHTML(explain(LIB(), parseInt(b, 10), parseInt(c, 10), null), true));
      return ({ rig: home, rigscan: () => scan(false), rigdemo: () => scan(true), rigcode: codeForm, righelp: help }[a] || home)();
    },
    handles: (a) => ["rig", "rigscan", "rigdemo", "rigcode", "righelp", "rigf"].indexOf(a) !== -1,
  });
})(typeof window !== "undefined" ? window : globalThis);
