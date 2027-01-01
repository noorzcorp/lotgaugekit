"use strict";
function mixRows(share) {
  if (!Number.isInteger(share) || share < 10 || share > 90 || share % 10)
    throw Error("Use 10 to 90 percent in steps of 10.");
  const lot = (supplier, month, incoming, rejected) => ({
    type: "Lot", id: supplier + month, supplier, month: "2026-" + month,
    lot: supplier + "-" + month, incoming: String(incoming), rejected: String(rejected)
  });
  return [
    ...["Alloy","Forge"].map(supplier => ({ type: "Supplier", id: supplier, supplier, target: "1000" })),
    lot("Alloy","01",90000,18), lot("Forge","01",10000,20),
    lot("Alloy","02",(100-share)*1000,(100-share)/10),
    lot("Forge","02",share*1000,share*16/10)
  ];
}
if (typeof module !== "undefined") module.exports = mixRows;
else {
  const byId = id => document.getElementById(id);
  const share = byId("share");
  const format = value => Number(value).toLocaleString("en-US");
  function update() {
    const pct = share.valueAsNumber;
    const [a,f] = validate(mixRows(pct)).slice(-2);
    const result = totals([a,f],1000);
    byId("percent").textContent = pct + "%";
    share.setAttribute("aria-valuetext", pct + " percent Forge");
    byId("volume").textContent = format(f.incoming) + " Forge · " + format(a.incoming) + " Alloy";
    byId("feb").value = result.ppm;
    byId("rate").textContent = format(result.ppm) + " PPM";
    for (const [id,value] of Object.entries({an:a.incoming,ar:a.rejected,fn:f.incoming,fr:f.rejected}))
      byId(id).textContent = format(value);
    const delta = result.r - 38;
    byId("verdict").textContent = "At " + pct + "% Forge, February has " + result.r +
      " rejects (" + format(result.ppm) + " PPM). That’s " + Math.abs(delta) +
      (delta > 0 ? " more" : " fewer") + " than January. At the old mix it would have 25.";
  }
  share.oninput = update;
  byId("same").onclick = () => { share.value = 10; update(); };
  byId("reset").onclick = () => { share.value = 80; update(); };
  byId("download").onclick = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv(validate(mixRows(share.valueAsNumber)))],
      {type:"text/csv;charset=utf-8"}));
    link.download = "practice-forge-" + share.value + ".csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),5000);
  };
  update();
  for (const id of ["share","same","reset","download"]) byId(id).disabled = false;
}
