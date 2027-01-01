"use strict";
const assert = require("node:assert/strict");
const read = name => require("node:fs").readFileSync(require("node:path").join(__dirname,name),"utf8");
const c = require("../core");
const rows = c.restore(read("practice.json"));
assert.equal(rows.length, 113);
assert.deepEqual(c.parseCSV(read("practice.csv")), rows);
assert.equal(read("blank.csv").trim(), c.csv([]));
assert.deepEqual(c.parseCSV(read("starter.csv")), rows.filter(x =>
  x.supplier === "Cedar" && (!x.month || x.month === "2026-04")));
const lots = rows.filter(x => x.type === "Lot");
const april = lots.filter(x => x.month === "2026-04");
const summary = c.totals(april,1000);
assert.deepEqual([summary.n, summary.r, summary.ppm, summary.allowed, summary.excess],
  [37500,39,1040,37,2]);
assert.deepEqual(lots.filter(x => x.supplier === "Cedar" && /^2026-0[23]$/.test(x.month))
  .map(x => Math.round(c.totals([x],1000).ppm)), [1400,1700]);
assert.deepEqual(april.map(x => [x.supplier,+x.incoming,+x.rejected]),
  [["Cedar",10000,10],["Quartz",12500,13],["Reed",15000,16]]);
for (const x of april)
  assert.equal(c.totals([x], rows.find(s => s.type === "Supplier" && s.supplier === x.supplier).target).excess,0);
const top = c.pareto(rows.filter(x => x.type === "Occurrence" && x.month === "2026-04"));
assert.deepEqual(top.map(x=>[x.name,x.count]),[["Scratch",10],["Burr",8],["Dent",6]]);
assert.equal(top[1].cumulative,75);
const year = y => c.totals(lots.filter(x=>x.month.startsWith(y)),1000);
const prev = year("2025"), now = year("2026");
assert.deepEqual([prev.n,prev.r,now.n,now.r],[450000,540,225000,273]);
assert.deepEqual(c.annualPlan(prev.n,prev.r,20,450000,now.n,now.r),
  {target:960,budget:432,remaining:159,volumeLeft:225000});
const pair = rows.filter(x=>Object.values(x).some(v=>v.includes("Pin-2025-05")));
assert.deepEqual(pair.map(x=>x.type),["Lot","Action"]);
assert.deepEqual([pair[0].rejected,pair[0].incoming,pair[1].status],["17","12500","Verified"]);
assert.equal(c.totals(lots,1000).ppm.toFixed(2),"1204.44");
console.log("Guide fixtures and all seven worked answers passed");

const mixRows = require("./mix.js");
for (let share=10; share<=90; share+=10) {
  const mix = c.parseCSV(c.csv(mixRows(share)));
  const months = c.periods(mix.slice(2),false,1000);
  assert.deepEqual(months.map(m=>[m.n,m.r,Math.round(m.ppm)]),
    [[100000,38,380],[100000,10+1.5*share,100+15*share]]);
  for (const supplier of ["Alloy","Forge"]) {
    const [before,after] = mix.slice(2).filter(x=>x.supplier===supplier);
    assert.ok(c.totals([before],1000).ppm > c.totals([after],1000).ppm);
  }
}
assert.throws(()=>mixRows(15));
console.log("All nine supplier mixes passed CSV and weighted PPM checks");

const starter = c.parseCSV(read("starter.csv"));
const delivery = read("delivery.csv");
const added = c.parseCSV(delivery, starter);
assert.equal(added.length, 1);
assert.equal(added[0].lot, "00042");
const combined = starter.concat(added);
assert.equal(combined.length, 5);
assert.throws(() => c.parseCSV(delivery), /Missing supplier/);
assert.throws(() => c.parseCSV(delivery, combined), /duplicate ID/);
assert.throws(() => c.parseCSV(delivery.replace("rcv-042", "new-id"), combined), /Duplicate supplier/);
const review = c.totals(combined.filter(x => x.type === "Lot"), 1000);
assert.deepEqual([review.n, review.r, review.ppm, review.allowed, review.excess],
  [12500, 13, 1040, 12, 1]);
console.log("Cedar follow-up delivery and duplicate checks passed");
