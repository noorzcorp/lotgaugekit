"use strict";
const $ = (id) => document.getElementById(id),
  view = $("view"),
  key = "lotgaugekit-v1";
const fmt = (n) =>
  n === null
    ? "Undefined"
    : n.toLocaleString("en-US", { maximumFractionDigits: 2 });
const labels = {
  supplier: "Supplier",
  month: "Period",
  incoming: "Incoming units",
  rejected: "Rejected units",
  target: "Target PPM",
  lot: "Lot reference",
  count: "Occurrences",
  category: "Defect category",
  issue: "Issue / lot reference",
  cause: "Root cause or pending",
  remedy: "Corrective action",
  role: "Responsible role",
  due: "Due date",
  status: "Status",
  verification: "Effectiveness evidence or pending",
};
function el(parent, tag, text) {
  const item = document.createElement(tag);
  if (text !== undefined) item.textContent = text;
  parent.append(item);
  return item;
}
function button(parent, title, fn) {
  const b = el(parent, "button", title);
  b.onclick = fn;
  return b;
}
function options(select, values) {
  select.replaceChildren();
  for (const x of values) select.add(new Option(x, x));
}
function control(parent, k, values, value) {
  const label = el(parent, "label", labels[k] || k),
    input = el(label, values ? "select" : "input");
  if (values) options(input, values);
  else {
    input.type =
      k === "month"
        ? "month"
        : k === "due"
          ? "date"
          : ["target", "incoming", "rejected", "count"].includes(k)
            ? "number"
            : "text";
    input.maxLength = 160;
    if (input.type === "number") input.min = 0;
    if (k === "month") input.placeholder = "YYYY-MM";
  }
  input.name = k;
  input.required = true;
  if (value !== undefined) input.value = value;
  return input;
}
let page = "Overview",
  demo = false,
  rows = [],
  snapshot = null,
  locked = false;
const excluded = new Set();
window.addEventListener("storage", (event) => {
  if (!demo && (event.key === key || event.key === null)) {
    clearReview();
    $("error").textContent =
      "Storage changed in another tab. Reload before continuing.";
  }
});
function sample() {
  const data = [];
  const add = (type, ...args) =>
    data.push(
      Object.fromEntries([
        ["type", type],
        ["id", "s" + data.length],
        ...fields[type].map((k, i) => [k, String(args[i])]),
      ]),
    );
  for (const [i, name] of ["Cedar", "Quartz", "Reed"].entries()) {
    add("Supplier", name, 1000 + i * 200);
    [18, 14, 17, 10, 8, 6].forEach((r, j) => {
      const m = "2026-0" + (j + 1);
      add("Lot", name, m, "Batch " + (j + 1), 10000 + i * 2500, r + i * 3);
      add("Occurrence", name, m, ["Scratch", "Burr", "Dent"][i], r - i * 2);
    });
  }
  add(
    "Action",
    "Cedar",
    "2026-04",
    "Scratch / Batch 4",
    "Tray wear",
    "Replace insert",
    "Quality lead",
    "2026-05-12",
    "Verified",
    "Checked next two lots",
  );
  // A complete synthetic baseline year. Keep existing sample IDs stable.
  for (const [i, name] of ["Cedar", "Quartz", "Reed"].entries()) {
    for (let month = 1; month <= 12; month++) {
      const period = "2025-" + String(month).padStart(2, "0");
      const rejects = 12 + 3 * i + (month <= 6 ? 2 : -2);
      add("Lot", name, period, ["Housing", "Pin", "Bracket"][i] + "-" + period,
        10000 + 2500 * i, rejects);
      add("Occurrence", name, period, ["Coating void", "Oversize", "Edge burr"][i],
        rejects - 2);
    }
  }
  add("Action", "Quartz", "2025-05", "Oversize / Pin-2025-05", "Tool wear",
    "Set tool change interval", "Process engineer", "2025-06-12", "Verified",
    "Gauge check passed on three consecutive lots");
  return validate(data);
}
function load() {
  snapshot = null;
  try {
    snapshot = localStorage.getItem(key);
    rows = snapshot === null ? [] : restore(snapshot);
    locked = false;
  } catch {
    locked = true;
    rows = [];
  }
}
function save(next, recovery = false) {
  validate(next);
  if (!demo) {
    check(
      !locked || recovery,
      "Storage unavailable or damaged. Recover the raw backup first.",
    );
    check(
      localStorage.getItem(key) === snapshot,
      "Storage changed elsewhere. Reload before editing.",
    );
    const s = JSON.stringify({ version: 1, rows: next });
    localStorage.setItem(key, s);
    snapshot = s;
    locked = false;
  }
  // Preserve filter intent across edits, including supplier renames.
  const selected = $("supplier").value;
  const previous = new Map(
    rows.filter((x) => x.type === "Supplier").map((x) => [x.id, x.supplier]),
  );
  let selection = "";
  const kept = [];
  for (const x of next) {
    if (x.type !== "Supplier") continue;
    const old = previous.get(x.id);
    if (old === selected) selection = x.supplier;
    if (excluded.has(old)) kept.push(x.supplier);
  }
  excluded.clear();
  for (const name of kept) excluded.add(name);
  rows = next;
  refresh(selection);
}
function names() {
  return rows
    .filter((a) => a.type === "Supplier")
    .map((a) => a.supplier)
    .sort();
}
function refresh(old = $("supplier").value) {
  const sel = $("supplier");
  options(sel, names());
  sel.add(new Option("All suppliers", ""), 0);
  sel.value = names().includes(old) ? old : "";
  $("exclude").replaceChildren();
  for (const x of names()) {
    const l = el($("exclude"), "label", x),
      box = el(l, "input");
    box.type = "checkbox";
    box.checked = excluded.has(x);
    box.onchange = () => {
      box.checked ? excluded.add(x) : excluded.delete(x);
      render();
    };
  }
  render();
}
function edit(type, a) {
  if (type !== "Supplier" && !names().length) {
    $("error").textContent = "Add a supplier in Records first.";
    return;
  }
  $("heading").textContent = (a ? "Edit " : "Add ") + type;
  $("inputs").replaceChildren();
  $("warning").textContent = "";
  for (const k of fields[type])
    control(
      $("inputs"),
      k,
      k === "supplier" && type !== "Supplier"
        ? names()
        : k === "status"
          ? statuses
          : null,
      a?.[k],
    );
  $("editor").onsubmit = (e) => {
    e.preventDefault();
    try {
      const item = { id: a?.id || crypto.randomUUID(), type };
      for (const [k, v] of new FormData(e.target)) item[k] = v.trim();
      const next = a
        ? rows.map((x) =>
            x === a
              ? item
              : type === "Supplier" && x.supplier === a.supplier
                ? { ...x, supplier: item.supplier }
                : x,
          )
        : [...rows, item];
      save(next);
      document.querySelector("dialog").close();
    } catch (err) {
      $("warning").textContent = err.message;
    }
  };
  document.querySelector("dialog").showModal();
}
$("cancel").onclick = () => document.querySelector("dialog").close();
function records(data, parent = view) {
  if (!data.length)
    el(
      view,
      "p",
      "No records here yet. Add a supplier before entering its lots.",
    );
  for (const a of data) {
    const card = el(parent, "article");
    el(
      card,
      "h2",
      [a.type, a.supplier, a.month, a.lot || a.issue || a.category]
        .filter(Boolean)
        .join(" · "),
    );
    el(
      card,
      "p",
      fields[a.type].map((k) => labels[k] + " " + a[k]).join(" · "),
    );
    el(card, "p", "ID " + a.id);
    const bar = el(card, "div");
    bar.className = "row";
    button(bar, "Edit", () => edit(a.type, a));
    button(bar, "Delete", () => {
      if (
        confirm(
          "Delete this " + a.type + " permanently? Export a backup first.",
        )
      ) {
        try {
          save(rows.filter((x) => x !== a));
        } catch (e) {
          $("error").textContent = e.message;
        }
      }
    });
  }
}
function download(name, data) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([data], { type: "application/octet-stream" }),
  );
  link.download = (demo ? "sample-" : "quality-") + name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
function exportRecords(asJSON) {
  try {
    if (!demo) {
      check(!locked, "Export blocked. Recover raw data or restore a known good backup.");
      check(localStorage.getItem(key) === snapshot,
        "Export blocked. Storage changed elsewhere. Reload and review the records.");
    }
    if (asJSON) download("backup.json", JSON.stringify({ version: 1, rows }));
    else download("records.csv", csv(rows));
  } catch (e) {
    $("error").textContent = e.message;
  }
}

function browseRecords() {
  if (!rows.length) return records(rows);
  const search = el(el(view, "label", "Search all fields and IDs"), "input");
  search.type = "search";
  const bar = el(view, "div");
  bar.className = "row";
  const size = 50;
  let offset = 0, matches = rows;
  const prev = button(bar, "Previous page", () => show(offset - size));
  const range = el(bar, "span");
  range.setAttribute("role", "status");
  const next = button(bar, "Next page", () => show(offset + size));
  const list = el(view, "div");
  function show(start) {
    offset = start;
    const end = Math.min(matches.length, start + size);
    prev.disabled = start === 0;
    next.disabled = end === matches.length;
    range.textContent = end ? (start + 1) + "–" + end + " of " + matches.length : "No matches";
    list.replaceChildren();
    if (end) records(matches.slice(start, end), list);
  }
  search.oninput = () => {
    const term = search.value.trim().toLowerCase();
    matches = term ? rows.filter(row =>
      Object.values(row).some(value => value.toLowerCase().includes(term))) : rows;
    show(0);
  };
  show(0);
}

function manage() {
  el(
    view,
    "p",
    "Exports include all records across pages and searches. CSV adds rows. JSON replaces the dataset after confirmation.",
  );
  const bar = el(view, "div");
  bar.className = "row";
  for (const type in fields) button(bar, "Add " + type, () => edit(type));
  button(bar, "Export CSV", () => exportRecords(false));
  button(bar, "Backup JSON", () => exportRecords(true));
  if (locked && snapshot !== null && !demo)
    button(bar, "Recover raw data", () => download("raw.txt", snapshot));
  const input = el(el(view, "label", "Import CSV or restore JSON"), "input");
  input.type = "file";
  input.accept = ".csv,.json";
  input.onchange = async () => {
    try {
      const file = input.files[0];
      if (!file) return;
      const before = rows;
      check(file.size <= 25000000, "Maximum file size is 25 MB");
      const bytes = await file.arrayBuffer();
      let s;
      try {
        s = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch {
        throw Error("File is not valid UTF-8. Export as UTF-8 and retry.");
      }
      check(before === rows, "Dataset changed. Try again.");
      const json = /\.json$/i.test(file.name);
      check(json || /\.csv$/i.test(file.name), "Select a CSV or JSON file");
      const next = json ? restore(s) : [...rows, ...parseCSV(s, rows)];
      const imported = json ? next.length : next.length - rows.length;
      if (
        confirm(
          (json ? (locked && !demo ? "Replace unreadable storage (recover raw data first)" :
            "Replace all " + rows.length + " records") :
            "Add " + imported + (imported === 1 ? " CSV record" : " CSV records")) +
            " in " +
            (demo ? "sample" : "your data") +
            "? Result: " +
            next.length +
            " records.",
        )
      ) {
        save(next, json && snapshot !== null);
          $("error").textContent = "Imported " + imported +
            (imported === 1 ? " record." : " records.") +
            (json ? "" : " Total records: " + next.length + ".");
      }
    } catch (e) {
      $("error").textContent =
        e instanceof SyntaxError
          ? "Malformed JSON. Data unchanged."
          : e.message;
    }
    input.value = "";
  };
  if (!locked || demo) browseRecords();
}
function chart(title, items) {
  const card = el(view, "article");
  el(card, "h2", title);
  const max = Math.max(1, ...items.map((i) => i[1]));
  for (const [name, value, unit, note] of items) {
    const d = el(card, "details");
    el(d, "summary", name + " · " + fmt(value) + " " + unit);
    el(d, "p", note);
    const bar = el(card, "progress");
    bar.max = max;
    bar.value = value;
    bar.setAttribute("aria-label", name + " · " + fmt(value) + " " + unit);
    bar.setAttribute("aria-valuetext", fmt(value) + " " + unit);
  }
}
function stats(entries) {
  const grid = el(view, "div");
  grid.className = "grid";
  for (const [k, v] of entries) {
    const card = el(grid, "article");
    el(card, "small", k);
    el(card, "b", fmt(v));
  }
}
function summary(n, r, t) {
  const m = metrics(n, r, t);
  return [
    n ? (m.excess ? "Above target" : "Within target") : "Undefined",
    fmt(m.ppm) + " PPM",
    fmt(m.percent) + "%",
    fmt(m.allowed) + " allowed",
    fmt(m.excess) + " excess",
  ].join(" · ");
}
function calculator() {
  const card = el(view, "article"),
    line = el(card, "div");
  line.className = "row";
  const inputs = ["incoming", "rejected", "target"].map((k, i) =>
    control(line, k, null, [10000, 12, 1000][i]),
  );
  const out = el(card, "p");
  out.setAttribute("aria-live", "polite");
  function update() {
    try {
      out.textContent = summary(...inputs.map((x) => number(x.value)));
    } catch (e) {
      out.textContent = e.message;
    }
  }
  line.oninput = update;
  update();
  el(
    view,
    "p",
    "Count each rejected unit once. Divide rejected by incoming and multiply by 100 for percent or 1,000,000 for PPM. Zero incoming has no rate. Allowed units round down. Display values round to two decimals.",
  );
}
let quarterly = false;
function trend(lots, target) {
  const panel = el(view, "article");
  panel.className = "trend";
  const head = el(panel, "div");
  head.className = "row";
  el(head, "h2", "Defect rate · PPM");
  const controls = el(head, "div");
  const list = el(panel, "div");
  const monthly = button(controls, "Monthly", () => draw(false));
  const quarters = button(controls, "Quarterly", () => draw(true));
  function draw(q) {
    quarterly = q;
    monthly.setAttribute("aria-pressed", String(!q));
    quarters.setAttribute("aria-pressed", String(q));
    list.replaceChildren();
    const series = periods(lots, q, target);
    const max = Math.max(1, ...series.map(x => x.ppm));
    el(list, "p", "Lower is better. Changes compare adjacent periods. Expand for counts and target status.");
    for (const x of series) {
      const detail = el(list, "details");
      const row = el(detail, "summary");
      const partial = q && x.months < 3 ? " (" + x.months + "/3 months)" : "";
      el(row, "span", x.label + partial);
      const bar = el(row, "progress");
      bar.setAttribute("aria-label", x.label + " PPM");
      bar.setAttribute("aria-valuetext", fmt(x.ppm) + " PPM");
      bar.max = max;
      bar.value = x.ppm;
      if (x.excess) bar.className = "above";
      el(row, "strong", fmt(x.ppm) + " PPM");
      const delta = x.delta === null ? "—" : (x.delta > 0 ? "+" : "") + fmt(x.delta);
      el(row, "small", delta);
      el(detail, "p", fmt(x.r) + " rejected of " + fmt(x.n) +
        " · target " + fmt(target) + " PPM · " + summary(x.n, x.r, target));
    }
  }
  draw(quarterly);
}

function planner(lots) {
  if (!lots.length) {
    el(view, "p", "No matching lots. Include a supplier with inspection data first.");
    return;
  }
  const years = [...new Set(lots.map(x => x.month.slice(0, 4)))].sort().reverse();
  el(view, "p", "Plan the next calendar year from recorded lots. Supplier filters apply. " +
    "Month filters and the overall PPM target are ignored. Estimates reset when you leave or change suppliers.");
  const panel = el(view, "article");
  const line = el(panel, "div");
  line.className = "row";
  const base = control(line, "Baseline year", years);
  const reduction = control(line, "Rate reduction %", null, 20);
  const forecast = control(line, "Planned incoming units", null, "");
  reduction.type = forecast.type = "number";
  reduction.min = 0;
  reduction.max = 100;
  forecast.min = 1;
  const basis = el(panel, "p");
  const result = el(panel, "div");
  result.setAttribute("aria-live", "polite");
  let prior, actual;
  function calculate() {
    result.replaceChildren();
    try {
      check(/^\d+$/.test(forecast.value), "Enter a positive whole-number annual volume.");
      const plan = annualPlan(prior.n, prior.r, reduction.value, +forecast.value, actual.n, actual.r);
      el(result, "h2", (+base.value + 1) + " annual target");
      el(result, "p", fmt(plan.target) + " PPM · " + fmt(plan.budget) + (plan.budget === 1 ? " reject allowed" : " rejects allowed")).className = "verdict";
      el(result, "p", fmt(actual.r) + " rejects in " + fmt(actual.n) +
        " recorded units · " + fmt(actual.ppm) + " PPM so far");
      el(result, "p", (plan.remaining < 0 ? fmt(-plan.remaining) + " over the annual budget" :
        fmt(plan.remaining) + (plan.remaining === 1 ? " reject left" : " rejects left") + " in the annual budget") +
        " · " + fmt(plan.volumeLeft) + " planned units remaining");
    } catch (err) {
      el(result, "p", err.message);
    }
  }
  function choose() {
    const selected = lots.filter(x => x.month.slice(0, 4) === base.value);
    const months = new Set(selected.map(x => x.month)).size;
    prior = totals(selected, 0);
    actual = totals(lots.filter(x => +x.month.slice(0, 4) === +base.value + 1), 0);
    basis.textContent = base.value + " · " + fmt(prior.ppm) + " PPM · " +
      fmt(prior.r) + " of " + fmt(prior.n) + " units · " + months +
      "/12 months recorded. " + (months < 12 ? "Partial baseline. " : "") +
      "Forecast starts at recorded baseline volume. Adjust for planned production.";
    forecast.value = prior.n;
    calculate();
  }
  base.value = years.find(year => new Set(lots.filter(x => x.month.startsWith(year)).map(x => x.month)).size === 12) || years[0];
  base.onchange = choose;
  forecast.oninput = reduction.oninput = calculate;
  choose();
}

function clearReview() {
  $("sheet").replaceChildren();
  const preview = $("review");
  if (preview) preview.open = false;
}
function review(lots, n, r, t, start, end) {
  const box = el(view, "details");
  box.id = "review";
  el(box, "summary", "Preview a name-free inspection report");
  el(box, "p", "Only the figures below will print. Small groups may still be identifiable. Disable browser headers and footers and check the print destination.");
  const preview = el(box, "article");
  const suppliers = new Set(lots.map(a => a.supplier)).size;
  // Build from an allowlist. Never copy tables, filters or raw record text.
  el(preview, "h2", "Incoming inspection · " + (demo ? "synthetic sample" : "filtered totals"));
  el(preview, "p", (start || "First period") + " to " + (end || "last period") +
    " · " + suppliers + (suppliers === 1 ? " supplier" : " suppliers") +
    " · " + lots.length + (lots.length === 1 ? " lot" : " lots"));
  el(preview, "p", fmt(r) + " rejected out of " + fmt(n) + " incoming");
  el(preview, "p", "Overall target " + fmt(t) + " PPM");
  el(preview, "strong", summary(n, r, t));
  el(preview, "p", "Each unit counts equally. Fractional allowances round down.");
  button(box, "Print these totals", () => {
    try {
      if (!demo) check(localStorage.getItem(key) === snapshot,
        "Storage changed elsewhere. Reload before printing.");
      $("sheet").replaceChildren(preview.cloneNode(true));
      window.print();
    } catch (e) {
      $("error").textContent = e.message;
    } finally {
      $("sheet").replaceChildren();
    }
  });
}
function render() {
  clearReview();
  view.replaceChildren();
  $("error").textContent = "";
  $("state").textContent = demo
    ? "Synthetic sample · changes are temporary"
    : locked
      ? "Storage unavailable or invalid · writes blocked. Check Records for recovery."
      : "Your data · saved in this browser";
  $("mode").textContent = demo ? "Return to my data" : "Explore sample";
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.setAttribute("aria-current", b.textContent === page));
  $("filters").hidden = ["Calculator", "Records"].includes(page);
  for (const id of ["start", "end", "target"])
    $(id).parentElement.hidden = page === "Annual plan";
  const supplierNames = names();
  const inScope = name => (!$("supplier").value || $("supplier").value === name)
    && !excluded.has(name);
  $("scope").textContent = supplierNames.filter(inScope).length + " of " +
    supplierNames.length + " suppliers included" +
    (excluded.size ? " · " + excluded.size + " excluded" : "") +
    (excluded.has($("supplier").value) ? " · Selected supplier is excluded" : "");
  el(view, "h1", page === "Overview" ? "Incoming quality" : page);
  if (page === "Records") return manage();
  if (page === "Calculator") return calculator();
  if (page === "Annual plan")
    return planner(rows.filter(a => a.type === "Lot" && inScope(a.supplier)));
  try {
    const start = $("start").value,
      end = $("end").value;
    for (const field of [$("start"), $("end")]) {
      check(
        field.validity.valid &&
          (!field.value || /^[1-9]\d{3}-(0[1-9]|1[012])$/.test(field.value)),
        "Use YYYY-MM for each period, or clear the filter.",
      );
    }
    check(
      !start || !end || start <= end,
      "Choose a start month before or equal to the end month.",
    );
    const filtered = rows.filter(
      (a) =>
        a.month &&
        inScope(a.supplier) &&
        (!start || a.month >= start) &&
        (!end || a.month <= end),
    );
    if (page === "Actions") {
      button(view, "Add Action", () => edit("Action"));
      return records(
        filtered
          .filter((a) => a.type === "Action")
          .sort((a, b) => a.due.localeCompare(b.due)),
      );
    }
    if (page === "Pareto") {
      button(view, "Add Occurrence", () => edit("Occurrence"));
      const list = pareto(filtered.filter((a) => a.type === "Occurrence"));
      const total = list.reduce((s, a) => s + a.count, 0);
      el(
        view,
        "p",
        total +
          " occurrences · one rejected unit may have several defects. Expand a category for its share.",
      );
      if (total)
        chart(
          "Defect ranking",
          list.map((a) => [
            a.name,
            a.count,
            "· " + fmt(a.cumulative) + "% cumulative",
            fmt((a.count / total) * 100) + "% of occurrences",
          ]),
        );
      return;
    }
    const lots = filtered.filter((a) => a.type === "Lot"),
      t = number($("target").value, 1e6);
    if (!lots.length) {
      el(
        view,
        "p",
        "No matching lots. Add suppliers and lots in Records or explore the synthetic sample.",
      );
      return;
    }
    const { n, r, ppm, percent } = totals(lots, t);
    stats([
      ["Incoming units", n],
      ["Rejected units", r],
      ["Defective %", percent],
      ["Weighted PPM", ppm],
    ]);
    el(view, "p", "Actual · " + summary(n, r, t)).className =
      metrics(n, r, t).excess ? "verdict over" : "verdict";
    if (page === "Overview") review(lots, n, r, t, start, end);
    if (page === "Scenarios") {
      el(
        view,
        "p",
        "Hypothetical reductions at unchanged volume. Avoided units round down. Actual records stay unchanged.",
      );
      for (const p of [25, 50]) {
        const card = el(view, "article");
        const title = p === 25 ? "Scenario A" : "Scenario B";
        el(card, "h2", title);
        const input = control(card, "Reduction %", null, p);
        input.type = "number";
        input.min = 0;
        input.setAttribute("aria-label", "Reduction % for scenario " + (p === 25 ? 1 : 2));
        input.max = 100;
        const slider = el(card, "input");
        slider.type = "range";
        slider.value = p;
        slider.setAttribute("aria-label", title + " reduction percent");
        slider.oninput = () => {
          input.value = slider.value;
          input.oninput();
        };
        const out = el(card, "p");
        out.setAttribute("aria-live", "polite");
        input.oninput = () => {
          try {
            const x = simulate(n, r, t, input.value);
            slider.value = input.value;
            out.textContent =
              fmt(x.saved) + " avoided · " + fmt(r - x.saved) + " projected rejects · " +
              summary(n, r - x.saved, t) + " · " + fmt(ppm - x.ppm) + " PPM improvement";
          } catch (e) {
            out.textContent = e.message;
          }
        };
        input.oninput();
      }
      return;
    }
    const targets = new Map(
      rows
        .filter((a) => a.type === "Supplier")
        .map((a) => [a.supplier, +a.target]),
    );
    trend(lots, t);
    chart("Supplier comparison",
        group(lots, "supplier").map(([name, g]) => {
          const goal = targets.get(name),
            m = totals(g, goal);
          return [
            name,
            m.ppm,
            "PPM",
            m.r +
              " of " +
              m.n +
              " units · target " +
              goal +
              " PPM · " +
              summary(m.n, m.r, goal),
          ];
        }),
      );
  } catch (e) {
    $("error").textContent = e.message;
  }
}
document.querySelectorAll("nav button").forEach(
  (b) =>
    (b.onclick = () => {
      page = b.textContent;
      render();
    }),
);
for (const k of ["supplier", "start", "end", "target"]) $(k).onchange = render;
for (const id of ["includeAll", "excludeAll"]) $(id).onclick = () => {
  excluded.clear();
  if (id === "excludeAll") for (const name of names()) excluded.add(name);
  $("supplier").value = "";
  refresh();
};
$("reset").onclick = () => {
  excluded.clear();
  $("supplier").value = $("start").value = $("end").value = "";
  $("target").value = 1000;
  refresh();
};
$("mode").onclick = () => {
  quarterly = false;
  demo = !demo;
  if (demo) rows = sample();
  else load();
  $("reset").click();
};
load();
refresh();
if (location.protocol !== "file:" && "serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() =>
      el(
        document.querySelector("footer"),
        "p",
        "Offline reload unavailable. Keep a local copy.",
      ),
    );
}
