const engine = process.env.ENGINE || "chromium";
const { [engine]: browserType } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await browserType.launch({
    executablePath: engine === "chromium" ? process.env.CHROMIUM || "/usr/bin/chromium" : browserType.executablePath(),
  });
  const server = require("node:http").createServer((req, res) => {
    const file = req.url === "/" ? "index.html" : req.url.slice(1);
    const types = new Map([
      ["index.html", "text/html"], ["inspection.html", "text/html"], ["control.html", "text/html"],
      ["statistics.css", "text/css"], ["statistics.js", "text/javascript"], ["style.css", "text/css"],
      ["core.js", "text/javascript"], ["app.js", "text/javascript"],
      ["sw.js", "text/javascript"],
      ["practice.html", "text/html"], ["practice.css", "text/css"],
      ["practice.js", "text/javascript"],
      ["practice-ms.html", "text/html"], ["cedar.html", "text/html"],
    ]);
    if (!types.has(file)) return res.writeHead(404).end();
    res.setHeader("Content-Type", types.get(file) + "; charset=utf-8");
    res.end(require("node:fs").readFileSync(require("node:path").join(__dirname, file)));
  });
  try {
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    const p = await browser.newPage({ viewport: { width: 1250, height: 940 } });
    p.setDefaultTimeout(10000);
    const url = `http://127.0.0.1:${server.address().port}/`;
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (!r.url().startsWith(url)) errors.push("Unexpected network");
    });
    await p.goto(url + "inspection.html");
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
    // Test offline reload with the actual origin unavailable on every engine.
    await new Promise(resolve => {
      server.close(resolve);
      server.closeAllConnections();
    });
    await p.reload();
    await p.goto(url);
    await p.waitForSelector("#plot svg");
    await p.goto(url+"control.html");
    await p.waitForSelector("#plot svg");
    await p.goto(url+"inspection.html");
    const click = (name) =>
        p.getByRole("button", { name, exact: true }).first().click(),
      fill = (k, v) => p.locator('[name="' + k + '"]').fill(v);
    const body = () => p.locator("body").innerText();
    assert.match(await body(), /No matching/);
    await click("Explore sample");
    assert.equal(await p.locator("progress").count(), 21);
    await click("Quarterly");
    assert.equal(await p.locator(".trend progress").count(), 6);
    assert.match(await body(), /1,546.67 PPM/);
    assert.match(await body(), /880 PPM/);
    if (engine === "chromium" && process.env.UPDATE_SCREENSHOT === "1") await p.screenshot({ path: "dashboard.png", fullPage: true });
    await click("Monthly");
    await click("Annual plan");
    assert.match(await body(), /960 PPM · 432 rejects allowed/);
    assert.match(await body(), /159 rejects left/);
    await fill("Rate reduction %", "100");
    assert.match(await body(), /273 over the annual budget/);
    await fill("Planned incoming units", "100");
    assert.match(await body(), /below recorded/);
    await click("Overview");
    await p.evaluate(() => {
      const input = document.getElementById("start");
      input.type = "text";
      input.value = "2026-13";
      input.dispatchEvent(new Event("change"));
    });
    assert.match(await body(), /Use YYYY-MM/);
    await p.evaluate(() => {
      const input = document.getElementById("start");
      input.value = "";
      input.type = "month";
      input.dispatchEvent(new Event("change"));
    });
    await p.selectOption("#supplier", "Cedar");
    await p.fill("#start", "2026-06");
    await p.locator("#start").press("Tab");
    assert.match(await body(), /600 PPM/);
    await p.locator("summary").first().click();
    await p.locator("#exclude input").first().check();
    assert.match(await body(), /No matching/);
    // Supplier filters must follow the same record when its name changes.
    await click("Records");
    await click("Edit");
    await fill("supplier", "Cedar North");
    await click("Save");
    await click("Overview");
    assert.equal(await p.inputValue("#supplier"), "Cedar North");
    assert(await p.getByLabel("Cedar North", { exact: true }).isChecked());
    assert.match(await body(), /No matching/);
    await click("Reset filters");
    await click("Exclude all");
    assert.match(await body(), /0 of 3 suppliers included/);
    await click("Include all");
    assert.match(await body(), /3 of 3 suppliers included/);
    await click("Pareto");
    assert.match(await body(), /100% cumulative/);
    await click("Actions");
    assert.match(await body(), /Tray wear/);
    await click("Scenarios");
    assert.match(await body(), /avoided/);
    await p.locator('input[type="range"]').first().press("End");
    assert.match(await body(), /0 projected rejects/);
    await click("Calculator");
    await fill("incoming", "2");
    assert.match(await body(), /Check incoming/);
    await click("Return to my data");
    await click("Records");
    await p.getByRole("button", { name: "Add Supplier" }).focus();
    await p.keyboard.press("Enter");
    assert(await p.locator("dialog input[name=supplier]").evaluate(
      (el) => document.activeElement === el,
    ));
    await p.keyboard.press("Escape");
    assert.equal(await p.evaluate(() => document.activeElement.textContent), "Add Supplier");
    await click("Add Supplier");
    await fill("supplier", "<b>Test</b>");
    await fill("target", "200");
    await click("Save");
    assert.equal(await p.locator("article b").count(), 0);
    await click("Add Lot");
    for (const [k, v] of Object.entries({
      lot: "B",
      incoming: "100",
      rejected: "1",
      month: "2026-01",
    }))
      await fill(k, v);
    await click("Save");
    await p.reload();
    assert.match(await body(), /10,000 PPM/);
    await p.locator("#review summary").click();
    await p.evaluate(() => {
      window.print = () => { window.printed = document.querySelector("#sheet").textContent; };
    });
    await click("Print these totals");
    const report = await p.evaluate(() => window.printed);
    assert.match(report, /10,000 PPM/);
    assert.doesNotMatch(report, /Test/);
    assert.equal(await p.locator("#sheet").textContent(), "");
    await click("Records");
    const ids = () => p.locator("article p:nth-child(3)").allTextContents();
    const a = await ids();
    await p.getByText("Edit", { exact: true }).last().click();
    await fill("rejected", "2");
    await click("Save");
    assert.deepEqual(await ids(), a);
    async function download(name) {
      const wait = p.waitForEvent("download");
      await click(name);
      return require("fs").readFileSync(await (await wait).path());
    }
    const csv = await download("Export CSV"),
      json = await download("Backup JSON");
    const upload = (name, buffer) =>
      p
        .locator("[type=file]")
        .setInputFiles({ name, mimeType: "text/plain", buffer });
    await upload("x.csv", csv);
    await p.getByText(/duplicate ID/).waitFor();
    await upload("bad.json", Buffer.from("{"));
    await p.getByText(/Malformed JSON/).waitFor();
    await upload("bad.json", Buffer.from('{"version":1,"rows":[1],"rows":[]}'));
    await p.getByText(/Duplicate JSON key/).waitFor();
    await upload("bad.csv", Buffer.from([255,255]));
    await p.getByText(/not valid UTF-8/).waitFor();
    assert.deepEqual(await ids(), a);
    const del = async (yes) => {
      p.once("dialog", (d) => (yes ? d.accept() : d.dismiss()));
      await p.getByText("Delete", { exact: true }).last().click();
    };
    await del(false);
    assert.deepEqual(await ids(), a);
    await del(true);
    await del(true);
    for (const [name, buffer] of [
      ["x.csv", csv],
      ["x.json", json],
    ]) {
      p.once("dialog", (d) => d.accept());
      await upload(name, buffer);
      await p.getByText(/Imported 2/).waitFor();
      assert.deepEqual(await ids(), a);
      if (name === "x.csv") {
        const lot = JSON.parse(json).rows.find(x => x.type === "Lot");
        const extra = require("./core").csv([{ ...lot, id: "rcv-042", lot: "00042" }]);
        p.once("dialog", d => d.accept());
        await upload("delivery.csv", Buffer.from(extra));
        await p.getByText("Imported 1 record. Total records: 3.", { exact: true }).waitFor();
        assert.equal(JSON.parse(await download("Backup JSON")).rows[2].lot, "00042");
      }
    }
    await p.reload();
    assert.match(await body(), /20,000 PPM/);
    await click("Records");
    const key = "lotgaugekit-v1";
    const saved = await p.evaluate(k => localStorage.getItem(k), key);
    // Simulate another tab writing after the current snapshot was read.
    await p.evaluate(k => localStorage.setItem(k, "{broken"), key);
    const unexpected = [];
    p.on("download", d => unexpected.push(d.suggestedFilename()));
    await click("Backup JSON");
    assert.match(await body(), /Export blocked.*Storage changed/);
    await p.reload();
    await click("Records");
    for (const name of ["Backup JSON", "Export CSV"]) {
      await click(name);
      assert.match(await body(), /Export blocked.*Recover raw data/);
    }
    assert.equal((await download("Recover raw data")).toString(), "{broken");
    assert.deepEqual(unexpected, ["quality-raw.txt"]);
    p.once("dialog", d => d.accept());
    await upload("restore.json", Buffer.from(saved));
    await p.getByText(/Imported 2/).waitFor();
    assert.deepEqual(await ids(), a);
    await click("Explore sample");
    await click("Records");
    const all = JSON.parse((await download("Backup JSON")).toString()).rows;
    assert.equal(await p.locator("article").count(), 50);
    await click("Next page");
    assert.equal((await ids())[0], "ID " + all[50].id);
    await click("Previous page");
    await p.getByRole("searchbox").fill("pin-2025-05");
    assert.match(await body(), /Pin-2025-05/);
    assert.deepEqual(JSON.parse((await download("Backup JSON")).toString()).rows, all);
    await p.setViewportSize({ width: 360, height: 800 });
    await p.emulateMedia({ colorScheme: "dark" });
    for (const page of [
      "Overview",
      "Calculator",
      "Pareto",
      "Scenarios",
      "Annual plan",
      "Actions",
      "Records",
    ]) {
      await click(page);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        page,
      );
    }
    await p.keyboard.press("Tab");
    assert(await p.evaluate(() => document.activeElement !== document.body));
    // A practice visit must work offline without even reading the saved dataset.
    const beforePractice = await p.evaluate(k => localStorage.getItem(k), key);
    await p.addInitScript(() => {
      if (!/\/practice(-ms)?\.html$/.test(location.pathname)) return;
      for (const name of ["localStorage", "sessionStorage", "indexedDB"]) {
        Object.defineProperty(window, name, { get() {
          window.storageAttempt = name;
          throw Error("Unexpected storage access");
        } });
      }
    });
    await p.getByRole("link", { name: /five-minute/ }).click();
    await click("Keep 42");
    assert.match(await body(), /printed reference/);
    await click("Restore 00042");
    assert.equal(await p.locator("#lot").textContent(), "00042");
    await click("1,100 PPM");
    await click("1,040 PPM");
    await click("Check for a duplicate");
    assert.match(await body(), /Duplicate blocked/);
    await click("Start over");
    assert.equal(await p.locator("#lot").textContent(), "42");
    assert.equal(await p.evaluate(() => window.storageAttempt), undefined);
    await p.getByRole("link", { name: "Bahasa Melayu" }).click();
    await click("Pulihkan 00042");
    await click("1,040 PPM");
    await click("Semak rekod pendua");
    assert.match(await body(), /Rekod pendua disekat/);
    assert.equal(await p.evaluate(() => window.storageAttempt), undefined);
    await p.goto(url + "cedar.html");
    assert.match(await body(), /Ke mana hilangnya angka sifar/);
    await p.goto(url + "inspection.html");
    assert.equal(await p.evaluate(k => localStorage.getItem(k), key), beforePractice);
    assert.deepEqual(errors, []);
    console.log(engine + " offline workflow passed");
  } finally {
    if (server.listening) server.close();
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
