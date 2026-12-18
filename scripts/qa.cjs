/**
 * QA: horizontalni overflow + greške u konzoli, sve stranice × uređaji.
 *
 * Instalacija (jednokratno):  npm i -D playwright && npx playwright install webkit chromium
 * Pokretanje (uz lokalni server na 8899):
 *   node scripts/qa.cjs [baseUrl]
 */
const { webkit, chromium, devices } = require("playwright");

const BASE = process.argv[2] || "http://localhost:8899";
const PAGES = [
  "/", "/o-doktoru.html", "/usluge.html", "/ordinacija.html", "/kontakt.html",
  "/politika-privatnosti.html", "/politika-kolacica.html", "/uslovi-koriscenja.html",
  "/usluge/preventivna-stomatologija.html", "/usluge/estetska-stomatologija.html",
  "/usluge/implantologija.html", "/usluge/protetika.html",
  "/usluge/endodoncija.html", "/usluge/oralna-hirurgija.html", "/404.html",
];

const TARGETS = [
  { name: "iPhone SE", engine: webkit, opts: devices["iPhone SE"] },
  { name: "iPhone 15", engine: webkit, opts: devices["iPhone 15"] },
  { name: "iPad Pro 11", engine: webkit, opts: devices["iPad Pro 11"] },
  { name: "Pixel 7", engine: chromium, opts: devices["Pixel 7"] },
  { name: "Galaxy S9+", engine: chromium, opts: devices["Galaxy S9+"] },
  { name: "Desktop 1440", engine: chromium, opts: { viewport: { width: 1440, height: 900 } } },
];

function findCulprits() {
  const vw = document.documentElement.clientWidth;
  const out = [];
  const clipped = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (ox === "hidden" || ox === "clip" || ox === "auto" || ox === "scroll") return true;
    }
    return false;
  };
  document.querySelectorAll("body *").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    if ((r.right > vw + 1 || r.left < -1) && !clipped(el)) {
      out.push(el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : "") +
        ` [${Math.round(r.left)}..${Math.round(r.right)}]`);
    }
  });
  return out.slice(0, 5);
}

(async () => {
  let failures = 0, checks = 0;
  for (const t of TARGETS) {
    const browser = await t.engine.launch();
    const ctx = await browser.newContext(t.opts);
    await ctx.addInitScript(() => {
      try { localStorage.setItem("dd-cookie-consent", "essential"); } catch (e) {}
    });
    const page = await ctx.newPage();
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push("JS: " + e.message));
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 120)); });

    for (const path of PAGES) {
      checks++;
      consoleErrors.length = 0;
      const res = await page.goto(BASE + path, { waitUntil: "networkidle" });
      // skroluj kroz celu stranicu da se okinu reveal animacije i lazy slike
      await page.evaluate(async () => {
        const step = window.innerHeight;
        for (let y = 0; y <= document.body.scrollHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(500);
      const m = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth,
      }));
      const overflow = m.sw > m.cw + 1;
      const status = res ? res.status() : 0;
      if (overflow || status >= 400 || consoleErrors.length) {
        failures++;
        console.log(`✗ [${t.name}] ${path}`);
        if (status >= 400) console.log(`   HTTP ${status}`);
        if (overflow) {
          console.log(`   overflow: scrollWidth ${m.sw} > viewport ${m.cw}`);
          (await page.evaluate(findCulprits)).forEach((c) => console.log("   → " + c));
        }
        consoleErrors.forEach((e) => console.log("   console: " + e));
      }
    }
    await browser.close();
    console.log(`— ${t.name}: gotovo`);
  }
  console.log(`\nQA rezultat: ${checks - failures}/${checks} provera prošlo`);
  process.exit(failures ? 1 : 0);
})();