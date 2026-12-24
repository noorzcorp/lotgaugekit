const assert = require("node:assert/strict"),
  c = require("./core");
let passed = 0;
function test(name, fn) {
  fn();
  console.log("OK", name);
  passed++;
}
const eq = assert.deepEqual;
test("PPM percent allowance excess", () =>
  eq(c.metrics(800, 4, 1300), {
    ppm: 5000,
    percent: 0.5,
    allowed: 1,
    excess: 3,
  }));
test("zero", () => eq(c.metrics(0, 0, 0).ppm, null));
test("invalid", () => {
  for (const args of [
    [-1, 0],
    [1, 2],
    [1, -1],
    [NaN, 1],
    [1.2, 0],
  ])
    assert.throws(() => c.metrics(...args, 0));
});
test("precision", () =>
  eq(c.metrics(3, 1, 333333).ppm.toFixed(2), "333333.33"));
test("large", () =>
  eq(c.metrics(4999999999999, 1, 999999).allowed, 4999994999999));
const rows = [
  { id: "a", type: "Supplier", supplier: '=A,"b"', target: "500" },
  ...[1, 9].map((n, i) => ({
    id: "l" + i,
    type: "Lot",
    supplier: '=A,"b"',
    month: "2026-0" + (i + 1),
    incoming: String(n),
    rejected: String(1 - i),
    lot: String(i),
  })),
];
test("weighted by supplier and period", () => {
  const lots = rows.slice(1);
  eq(c.totals(c.group(lots, "supplier")[0][1], 0).ppm, 100000);
  eq(c.totals(c.group(lots, "month")[1][1], 0).ppm, 0);
});
test("CSV safety and round trip", () => {
  assert(c.csv(rows).includes("'=A"));
  eq(c.parseCSV(c.csv(rows)), rows);
});
test("backup", () => eq(c.restore(JSON.stringify({ version: 1, rows })), rows));
test("invalid imports", () => {
  for (const fn of [
    () => c.restore("{}"),
    () => c.parseCSV("oops"),
    () => c.validate(rows.slice(1)),
    () => c.validate([...rows, rows[1]]),
    () => c.validate([...rows, { ...rows[1], id: "new" }]),
  ])
    assert.throws(fn);
});
test("Pareto", () =>
  eq(
    c.pareto([
      { category: "A", count: 1 },
      { category: "B", count: 3 },
    ]),
    [
      { name: "B", count: 3, cumulative: 75 },
      { name: "A", count: 1, cumulative: 100 },
    ],
  ));
test("scenario", () =>
  eq(c.simulate(1000, 5, 2000, 50), {
    saved: 2,
    ppm: 3000,
    percent: 0.3,
    allowed: 2,
    excess: 1,
  }));
test("full dataset, overflow and recovery", () => {
  const full = [rows[0], ...Array.from({ length: 4999 }, (_, i) => ({
    ...rows[1], id: "lot-" + i, lot: String(i),
    incoming: "1000000000", rejected: "1000",
  }))];
  const restored = c.restore(JSON.stringify({ version: 1, rows: full }));
  eq(restored, full);
  const result = c.totals(restored.slice(1), 1);
  eq([result.n, result.r, result.ppm, result.excess],
    [4999000000000, 4999000, 1, 0]);
  assert.throws(() => c.validate([...full, rows[1]]), /5,000/);
});
test("CSV special prefixes survive export and import", () => {
  for (const prefix of ["=", "+", "-", "@", "'"]) {
    const data = [{ ...rows[0], supplier: prefix + "Example" }];
    assert(c.csv(data).includes('"' + "'" + prefix + 'Example"'));
    eq(c.parseCSV(c.csv(data)), data);
  }
});
test("unsupported backup and invalid dates", () => {
  assert.throws(() => c.restore(JSON.stringify({version: 2, rows})));
  assert.throws(() => c.validate([rows[0], {...rows[1], month: "2026-13"}]));
});
console.log(passed, "passed");
