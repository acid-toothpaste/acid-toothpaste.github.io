// Heat exchanger insert calculator: inputs stay put, results update in place.
{
const $ = id => document.getElementById(id);
const form = $("hx-form");
if (form) {
  const fmt = (v, d) => Number.isFinite(v) ? v.toLocaleString("en-US", {minimumFractionDigits: d, maximumFractionDigits: d}) : "–";
  const nameOf = k => k === "none" ? "Plain tube" : k === "twisted_tape" ? "Twisted tape" : INSERTS[k].name;

  // insert list, grouped
  const sel = $("hx-insert");
  const groups = {};
  for (const [k, v] of Object.entries(INSERTS)) (groups[v.group] ??= []).push([k, v]);
  for (const [g, list] of Object.entries(groups)) {
    const og = document.createElement("optgroup"); og.label = g;
    for (const [k, v] of list) { const o = document.createElement("option"); o.value = k; o.textContent = v.name; og.appendChild(o); }
    sel.appendChild(og);
  }
  sel.value = DEFAULTS.insert;

  // fields: [id, scale to SI, key in rate()]
  const F = [["hx-y",1,"y"],["hx-t",1e-3,"t"],["hx-mt",1,"m_t"],["hx-tti",1,"Tt_in"],["hx-ms",1,"m_s"],["hx-tsi",1,"Ts_in"],
    ["hx-nt",1,"Nt"],["hx-passes",1,"passes"],["hx-L",1,"L"],["hx-di",1e-3,"di"],["hx-do",1e-3,"do"],["hx-pt",1e-3,"Pt"],
    ["hx-angle",1,"angle"],["hx-ds",1e-3,"Ds"],["hx-b",1e-3,"B"],["hx-cut",1e-2,"cut"],["hx-rfi",1e-3,"Rf_i"],["hx-rfo",1e-3,"Rf_o"],["hx-kw",1,"kw"]];

  function setDefaults() {
    for (const [id, s, k] of F) $(id).value = +(DEFAULTS[k] / s).toPrecision(6);
    sel.value = DEFAULTS.insert; geom();
  }

  // geometry inputs for the chosen insert; rebuilt only when the insert changes
  const gbox = $("hx-geom");
  function geom() {
    const I = INSERTS[sel.value];
    gbox.replaceChildren();
    $("hx-y").disabled = $("hx-t").disabled = sel.value !== "twisted_tape";
    if (!I) return;
    for (const p of I.params) {
      const lab = document.createElement("label");
      lab.textContent = `${p.label} (${p.min} to ${p.max})`;
      const inp = document.createElement("input");
      inp.type = "number"; inp.step = "any"; inp.value = p.default; inp.dataset.g = p.id;
      lab.appendChild(inp); gbox.appendChild(lab);
    }
  }

  function read() {
    const o = {insert: sel.value, geom: {}};
    for (const [id, s, k] of F) o[k] = parseFloat($(id).value) * s;
    o.passes = parseInt($("hx-passes").value, 10); o.angle = parseInt($("hx-angle").value, 10);
    o.layout = o.angle === 30 ? "triangular" : "square"; o.Nt = Math.round(o.Nt);
    for (const e of gbox.querySelectorAll("input")) o.geom[e.dataset.g] = parseFloat(e.value);
    return o;
  }

  const ROWS = [["Q_kW",0],["Tt_out",1],["Ts_out",1],["U_o",0],["A_o",1],["dP_t_kPa",2],["dP_s_kPa",2],["Nu_ratio",2],["f_ratio",2],["PEC",2]];

  function run() {
    const d = read(), msg = $("hx-msg");
    for (const [k, v] of Object.entries(d)) if (typeof v === "number" && !Number.isFinite(v)) { msg.textContent = "Fill in every box with a number."; return; }
    let p, t;
    try { p = rate({...d, insert: "none"}); t = d.insert === "none" ? p : rate(d); }
    catch (e) { msg.textContent = String(e.message || e); return; }
    $("hx-col").textContent = nameOf(d.insert);
    for (const [k, n] of ROWS) {
      $("hx-p-" + k).textContent = k === "Nu_ratio" || k === "f_ratio" || k === "PEC" ? "–" : fmt(p[k], n);
      $("hx-i-" + k).textContent = fmt(t[k], n);
    }
    const notes = [...new Set([...p.notes, ...t.notes])];
    msg.textContent = notes.length ? notes.join(". ") + "." : "";
    // ranking of every insert at these conditions
    const all = ["twisted_tape", ...Object.keys(INSERTS)].map(k => { try { return [k, k === d.insert ? t : rate({...d, insert: k, geom: {}})]; } catch (e) { return null; } })
      .filter(Boolean).sort((a, b) => b[1].PEC - a[1].PEC);
    const tb = $("hx-rank").tBodies[0];
    tb.replaceChildren(...all.map(([k, r]) => {
      const tr = document.createElement("tr"); if (k === d.insert) tr.className = "cur";
      for (const [v, cls] of [[nameOf(k), ""], [fmt(r.Q_kW, 0), "n"], [fmt(r.PEC, 2), "n"], [fmt(r.dP_t_kPa, 1), "n"]]) {
        const td = document.createElement("td"); td.textContent = v; if (cls) td.className = cls; tr.appendChild(td);
      }
      return tr;
    }));
  }

  sel.addEventListener("change", () => { geom(); run(); });
  form.addEventListener("input", e => { if (e.target !== sel) run(); });
  form.addEventListener("submit", e => e.preventDefault());
  $("hx-reset").addEventListener("click", () => { setDefaults(); run(); });
  setDefaults(); run();
}
}
