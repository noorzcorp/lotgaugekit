"use strict";
const fields = {
  Supplier: ["supplier", "target"],
  Lot: ["supplier", "month", "lot", "incoming", "rejected"],
  Occurrence: ["supplier", "month", "category", "count"],
  Action: [
    "supplier",
    "month",
    "issue",
    "cause",
    "remedy",
    "role",
    "due",
    "status",
    "verification",
  ],
};
const statuses = ["Open", "Investigating", "In progress", "Verified"];
const columns = ["id", "type", ...new Set(Object.values(fields).flat())];
function check(ok, message) {
  if (!ok) throw Error(message);
}
function number(x, max = 1e9) {
  check(
    /^\d{1,10}$/.test(String(x)) && +x <= max,
    "Enter a whole number from 0 to " + max,
  );
  return +x;
}
function metrics(n, r, t) {
  check(
    Number.isSafeInteger(n) && Number.isSafeInteger(r) && r >= 0 && n >= r,
    "Check incoming and rejected units",
  );
  t = number(t, 1000000);
  const allowed = Number((BigInt(n) * BigInt(t)) / 1000000n);
  return {
    ppm: n ? (r / n) * 1e6 : null,
    percent: n ? (r / n) * 100 : null,
    allowed,
    excess: Math.max(0, r - allowed),
  };
}
function totals(rows, t) {
  let n = 0,
    r = 0;
  for (const a of rows) {
    n += +a.incoming;
    r += +a.rejected;
  }
  return { n, r, ...metrics(n, r, t) };
}
function validate(rows) {
  check(
    Array.isArray(rows) && rows.length <= 5000,
    "Expected up to 5,000 rows",
  );
  const ids = new Set(),
    keys = new Set(),
    names = new Set();
  for (const [i, a] of rows.entries()) {
    try {
      check(
        a && Object.hasOwn(fields, a.type) && typeof a.type === "string",
        "Unknown type",
      );
      const cols = ["id", "type", ...fields[a.type]];
      check(
        Object.keys(a).length === cols.length &&
          cols.every(
            (k) =>
              typeof a[k] === "string" &&
              a[k].trim() === a[k] &&
              a[k] &&
              !/[\x00-\x1f]/.test(a[k]) &&
              a[k].length <= 160,
          ),
        "Missing, oversized or invalid field",
      );
      check(
        /^[a-zA-Z0-9-]{1,64}$/.test(a.id) && !ids.has(a.id),
        "Invalid or duplicate ID",
      );
      ids.add(a.id);
      const key = JSON.stringify([
        a.type,
        a.supplier,
        a.lot || a.month,
        a.category || a.issue,
      ]).toLowerCase();
      check(
        !keys.has(key),
        "Duplicate supplier, lot, category/month or issue/month",
      );
      keys.add(key);
      if (a.type === "Supplier") {
        names.add(a.supplier);
        number(a.target, 1e6);
      } else check(/^[1-9]\d{3}-(0[1-9]|1[012])$/.test(a.month), "Use YYYY-MM");
      if (a.type === "Lot") {
        metrics(number(a.incoming), number(a.rejected), 0);
        check(+a.incoming > 0, "Incoming must be positive");
      }
      if (a.type === "Occurrence")
        check(number(a.count) > 0, "Count must be positive");
      if (a.type === "Action") {
        check(
          /^[1-9]\d{3}-\d\d-\d\d$/.test(a.due) &&
            new Date(a.due).toISOString().slice(0, 10) === a.due,
          "Invalid due date",
        );
        check(statuses.includes(a.status), "Invalid status");
      }
    } catch (e) {
      throw Error("Record " + (i + 1) + " • " + e.message);
    }
  }
  rows.forEach((a, i) =>
    check(names.has(a.supplier), "Missing supplier for record " + (i + 1)),
  );
  return rows;
}
function csv(rows) {
  return [
    columns.join(","),
    ...rows.map((a) =>
      columns
        .map((k) => {
          const v = a[k] || "";
          return (
            '"' + v.replace(/^([=+@'-])/, "'$1").replaceAll('"', '""') + '"'
          );
        })
        .join(","),
    ),
  ].join("\r\n");
}
function parseCSV(s) {
  const lines = s
    .replace(/^\uFEFF/, "")
    .trimEnd()
    .split(/\r?\n/);
  check(
    lines.shift() === columns.join(",") && lines.length,
    "Use the exported CSV header and include records",
  );
  return validate(
    lines.map((line, i) => {
      const row = {},
        re = /(?:"((?:[^"]|"")*)"|([^",]*)),/gy;
      line += ",";
      for (const k of columns) {
        const m = re.exec(line);
        check(m, "Malformed CSV line " + (i + 2));
        const v = (m[1] ?? m[2])
          .replaceAll('""', '"')
          .replace(/^'(?=[=+@'-])/, "");
        if (v) row[k] = v;
      }
      check(re.lastIndex === line.length, "Extra columns on line " + (i + 2));
      return row;
    }),
  );
}
function restore(s) {
  const data = JSON.parse(s);
  check(data?.version === 1, "Unsupported backup version");
  return validate(data.rows);
}
function group(rows, key) {
  const map = new Map();
  for (const a of rows) {
    if (!map.has(a[key])) map.set(a[key], []);
    map.get(a[key]).push(a);
  }
  return [...map].sort(([a], [b]) => a.localeCompare(b));
}
function pareto(rows) {
  let sum = 0,
    total = 0;
  const list = group(rows, "category")
    .map(([name, g]) => {
      const count = g.reduce((s, a) => s + +a.count, 0);
      total += count;
      return { name, count };
    })
    .sort((a, b) => b.count - a.count);
  return list.map((a) => ({
    ...a,
    cumulative: ((sum += a.count) / total) * 100,
  }));
}
function simulate(n, r, t, p) {
  const saved = Math.floor((r * number(p, 100)) / 100);
  return { saved, ...metrics(n, r - saved, t) };
}
if (typeof module !== "undefined")
  module.exports = {
    metrics,
    totals,
    validate,
    csv,
    parseCSV,
    restore,
    group,
    pareto,
    simulate,
  };
