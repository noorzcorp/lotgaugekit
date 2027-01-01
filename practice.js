"use strict";
// Standalone exercise. No app.js, storage, user input files or requests.
const byId = id => document.getElementById(id);
const baseline = [
  { id: "s0", type: "Supplier", supplier: "Cedar", target: "1000" },
  { id: "s7", type: "Lot", supplier: "Cedar", month: "2026-04", lot: "Batch 4",
    incoming: "10000", rejected: "10" },
];
const delivery = csv([{ id: "rcv-042", type: "Lot", supplier: "Cedar",
  month: "2026-04", lot: "00042", incoming: "2500", rejected: "3" }]);
const received = baseline.concat(parseCSV(delivery, baseline));
const result = totals(received.slice(1), 1000);
const rate = result.ppm.toLocaleString("en-US") + " PPM";
const ms = document.documentElement.lang === "ms";
const rounds = ms ? [
  ["Nombor lot manakah yang perlu direkodkan?", [
    ["Kekalkan 42", "Jumlahnya masih betul, tetapi carian untuk 00042 akan gagal. Semak slip asal."],
    ["Pulihkan 00042", null],
  ], "Import nombor lot sebagai teks supaya angka sifar di hadapan kekal."],
  ["Berapakah kadar penolakan bagi semua unit yang diterima?", [
    ["1,100 PPM", "Lot pertama empat kali lebih besar. Jumlahkan unit yang ditolak dan unit yang diterima sebelum membahagi."],
    [rate, null],
    ["1,200 PPM", "Itu kadar bagi lot kedua sahaja. Sertakan 10,000 unit daripada lot pertama."],
  ], "13 daripada 12,500 unit ditolak. Kadarnya " + rate + ". Hadnya " + result.allowed + " unit. Cedar melebihi had sebanyak satu unit."],
  ["Fail yang sama diterima sekali lagi. Apakah tindakan anda?", [
    ["Tukar ID dan tambah rekod", "ID baharu masih merujuk kepada lot yang sama. Semak sama ada palet lain benar-benar diterima."],
    ["Semak rekod pendua", null],
  ], ""],
] : [
  ["Which reference belongs in the log?", [
    ["Keep 42", "The total would still balance. But a search for the printed reference would miss this delivery. Check the slip again."],
    ["Restore 00042", null],
  ], "Lot references are text. A spreadsheet can strip the leading zeros without changing the reject count."],
  ["Which rate describes all the units received?", [
    ["1,100 PPM", "That averages 1,000 and 1,200. The first lot is four times larger. Add the rejects and the incoming quantities before dividing."],
    [rate, null],
    ["1,200 PPM", "That covers only the second delivery. Include the first 10,000 units too."],
  ], "13 rejects in 12,500 units give " + rate + ". Only " + result.allowed + " whole rejects fit the target. Cedar is one over."],
  ["A second copy of the same file arrives. What now?", [
    ["Change the ID and add it", "A different ID still describes the same supplier and lot. Check whether another pallet actually arrived."],
    ["Check for a duplicate", null],
  ], ""],
];
function show(index, note, focus) {
  const complete = index === rounds.length;
  byId("step").textContent = complete ? "Shift handover" : "Check " + (index + 1) + " of 3";
  byId("question").textContent = complete ? "Two lots, one reject over target" : rounds[index][0];
  if (ms) {
    byId("step").textContent = complete ? "Serah tugas" : "Semakan " + (index + 1) + " daripada 3";
    if (complete) byId("question").textContent = "Dua lot, satu unit melebihi had";
  }
  byId("feedback").textContent = note;
  const choices = byId("choices");
  choices.replaceChildren();
  if (complete) {
    const link = document.createElement("a");
    link.href = "guide/#help";
    link.textContent = "Found a confusing step? See the feedback guide";
    if (ms) link.textContent = "Panduan maklum balas (bahasa Inggeris)";
    choices.append(link);
  } else {
    for (const [label, hint] of rounds[index][1]) {
      const button = document.createElement("button");
      button.textContent = label;
      button.onclick = () => {
        if (hint) {
          byId("feedback").textContent = hint;
          return;
        }
        if (index === 0) byId("lot").textContent = received[2].lot;
        if (index === 2) {
          try {
            parseCSV(delivery, received);
            throw Error("Expected a duplicate delivery");
          } catch (error) {
            if (!/duplicate ID/.test(error.message)) throw error;
          }
          if (ms) return show(3, "Rekod pendua disekat. Rekodkan lot 00042 sekali sahaja. 13 daripada 12,500 unit ditolak, iaitu " +
            rate + " berbanding sasaran 1,000 PPM. Kadar bulanan sahaja tidak menentukan pelepasan palet.", true);
          show(3, "Duplicate blocked. Keep lot 00042 once. Report 13 rejected out of 12,500, " +
            rate + " against 1,000. The monthly rate alone cannot tell you whether to release a particular pallet.", true);
        } else show(index + 1, rounds[index][2], true);
      };
      choices.append(button);
    }
  }
  if (focus) byId("question").focus();
}
byId("reset").onclick = () => {
  byId("lot").textContent = "42";
  show(0, "", true);
};
show(0, "", false);
