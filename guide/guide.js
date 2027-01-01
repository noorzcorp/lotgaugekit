"use strict";
const slider = document.querySelector("#rejects");
const reset = document.querySelector("#reset");
function update() {
  const n = slider.valueAsNumber;
  document.querySelector("progress").value = n;
  document.querySelector("#result").textContent =
    (n * 1e6 / 37500).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " PPM";
  document.querySelector("#decision").value = n + " rejected · " +
    (n > 37 ? (n - 37) + " over target" : "within target");
}
slider.disabled = reset.disabled = false;
slider.oninput = update;
reset.onclick = () => { slider.value = 39; update(); };
update();
const opened = new Set();
window.addEventListener("beforeprint", () => {
  for (const d of document.querySelectorAll("#practice details:not([open]), #delivery details:not([open])")) {
    opened.add(d);
    d.open = true;
  }
});
window.addEventListener("afterprint", () => {
  for (const d of opened) d.open = false;
  opened.clear();
});
