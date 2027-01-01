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
function parseCSV(s, existing = []) {
  const lines = s
    .replace(/^\uFEFF/, "")
    .replace(/(?:\r?\n)+$/, "")
    .split(/\r?\n/);
  const header = lines.shift();
  check(!/[;\t]/.test(header), "Use commas between CSV columns, not tabs or semicolons");
  // Exporters can quote any column name. The fixed names contain no commas.
  const names = header.split(",");
  check(
    names.length === columns.length &&
      columns.every((k, i) => names[i] === k || names[i] === '"' + k + '"'),
    "Use the exported CSV column names in their original order",
  );
  check(lines.length, "Add at least one record below the CSV header");
  check(lines.length + existing.length <= 5000, "Merge exceeds 5,000 records");
  const added = lines.map((line, i) => {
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
    });
  try {
    validate([...existing, ...added]);
  } catch (e) {
    throw Error(e.message.replace(/(?:Record |record )(\d+)/, (_, n) =>
      +n > existing.length ? "CSV line " + (+n - existing.length + 1) : "Existing record " + n));
  }
  return added;
}
function restore(s) {
  s = s.replace(/^\uFEFF/, "");
  const data = JSON.parse(s);
  check(data?.version === 1, "Unsupported backup version");
  check(Object.keys(data).length === 2 && Array.isArray(data.rows),
    "Backup must contain only version and rows");
  // JSON.parse keeps only the last duplicate. Inspect keys in the original
  // validated syntax, decoding escapes so "id" and "\u0069d" compare equally.
  const stack = [];
  for (const [token] of s.matchAll(/"(?:[^"\\]|\\.)*"\s*:?|[{}]/g)) {
    if (token === "{") {
      check(stack.length < 2, "Unexpected nested object");
      stack.push(new Set());
    } else if (token === "}") stack.pop();
    else if (token.endsWith(":")) {
      const key = JSON.parse(token.slice(0, -1));
      const keys = stack[stack.length - 1];
      check(!keys.has(key), "Duplicate JSON key");
      keys.add(key);
    }
  }
  return validate(data.rows);
}
function periods(lots, quarterly, target) {
  const buckets = new Map();
  for (const lot of lots) {
    const [year, month] = lot.month.split("-").map(Number);
    const index = year * 12 + month - 1;
    const k = quarterly ? Math.floor(index / 3) : index;
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k).push(lot);
  }
  const result = [];
  for (const [key, items] of [...buckets].sort(([a], [b]) => a - b)) {
    const m = totals(items, target);
    const prev = result[result.length - 1];
    const label = quarterly ? Math.floor(key / 4) + " Q" + (key % 4 + 1) : items[0].month;
    result.push({ ...m, key, label, months: new Set(items.map(a => a.month)).size,
      delta: prev && prev.key === key - 1 ? m.ppm - prev.ppm : null });
  }
  return result;
}
function annualPlan(n, r, reduction, forecast, used, rejected) {
  check(n > 0 && forecast > 0 && Number.isSafeInteger(forecast) && forecast <= 5e12,
    "Use a forecast of 1 to 5,000,000,000,000 whole units");
  check(forecast >= used, "Forecast cannot be below recorded incoming volume");
  const keep = 100 - number(reduction, 100);
  const budget = Number(BigInt(forecast) * BigInt(r) * BigInt(keep) / (100n * BigInt(n)));
  return { target: (r * keep) * 10000 / n, budget, remaining: budget - rejected,
    volumeLeft: forecast - used };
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
    periods,
    annualPlan,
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
