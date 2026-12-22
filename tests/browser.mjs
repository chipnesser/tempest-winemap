import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import { resolve, extname } from "node:path";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const browser = await chromium.launch({
  headless: true,
  ...(process.env.BROWSER_CHANNEL
    ? { channel: process.env.BROWSER_CHANNEL }
    : {}),
});
await mkdir("test-results", { recursive: true });
try {
  for (const width of [320, 390, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      isMobile: width < 960,
      hasTouch: true,
      deviceScaleFactor: 1,
    });
    const errors = [];
    await context.route("**/*", async (route) => {
      const u = new URL(route.request().url());
      if (u.hostname === "tempest.hospitalityfuturism.com")
        return route.fulfill({
          body: "<title>Field Guide return</title>",
          contentType: "text/html",
        });
      if (u.hostname !== "wine.test") return route.abort();
      try {
        await route.fulfill({
          body: await readFile(
            resolve("." + (u.pathname === "/" ? "/index.html" : u.pathname)),
          ),
          contentType:
            {
              ".js": "text/javascript",
              ".json": "application/json",
              ".html": "text/html",
            }[extname(u.pathname)] || "text/html",
        });
      } catch {
        await route.abort();
      }
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("https://wine.test/?from=field-guide");
    await page.locator(".mk").first().waitFor();
    const back = page.getByRole("link", { name: "← Field Guide", exact: true });
    assert.equal(
      await back.getAttribute("href"),
      "https://tempest.hospitalityfuturism.com/field-guide/#learning",
    );
    const bb = await back.boundingBox(),
      mb = await page.locator("#map").boundingBox();
    assert.ok(
      bb.height >= 44 && bb.y + bb.height <= mb.y,
      "Return target reserves space above map",
    );
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    await page.screenshot({
      path: `test-results/wine-${width}.png`,
      fullPage: false,
    });
    const state = () =>
      page.evaluate(() => ({
        k: document.querySelector("#map").__zoom.k,
        x: document.querySelector("#map").__zoom.x,
        y: document.querySelector("#map").__zoom.y,
        scroll: scrollY,
      }));
    async function settled() {
      await page.waitForTimeout(750);
    }
    await page.locator("#zin").click();
    await settled();
    const zoomed = await state();
    assert.ok(zoomed.k > 1, "Zoom-in button works");
    const session = await context.newCDPSession(page);
    const dispatch = (type, points) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: points.map(([x, y], i) => ({ x, y, id: i + 1 })),
      });
    if (width < 960) {
      const b = await page.locator("#map").boundingBox(),
        x = b.x + b.width * 0.5,
        y = b.y + b.height * 0.85;
      await dispatch("touchStart", [[x, y]]);
      for (let i = 1; i <= 10; i++) {
        await dispatch("touchMove", [[x - i * 4, y - i * 12]]);
        await page.waitForTimeout(20);
      }
      await dispatch("touchEnd", []);
      await settled();
      const scrolled = await state();
      assert.ok(
        scrolled.scroll > zoomed.scroll + 50,
        "One finger scrolls page",
      );
      assert.deepEqual(
        [scrolled.x, scrolled.y, scrolled.k],
        [zoomed.x, zoomed.y, zoomed.k],
        "One finger does not move map",
      );
      await page.evaluate(() => scrollTo(0, 0));
      await settled();
    }
    const b = await page.locator("#map").boundingBox(),
      cx = b.x + b.width * 0.5,
      cy = b.y + b.height * 0.5;
    const before = await state();
    await dispatch("touchStart", [
      [cx - 35, cy],
      [cx + 35, cy],
    ]);
    for (let i = 1; i <= 8; i++) {
      await dispatch("touchMove", [
        [cx - 35 - i * 4, cy],
        [cx + 35 + i * 4, cy],
      ]);
      await page.waitForTimeout(20);
    }
    await dispatch("touchEnd", []);
    await settled();
    const pinched = await state();
    assert.ok(pinched.k > before.k * 1.5, "Two-finger pinch zooms map");
    assert.equal(pinched.scroll, before.scroll);
    await dispatch("touchStart", [
      [cx - 35, cy],
      [cx + 35, cy],
    ]);
    for (let i = 1; i <= 8; i++) {
      await dispatch("touchMove", [
        [cx - 35 - i * 5, cy - i * 3],
        [cx + 35 - i * 5, cy - i * 3],
      ]);
      await page.waitForTimeout(20);
    }
    await dispatch("touchEnd", []);
    await settled();
    const panned = await state();
    assert.ok(Math.abs(panned.x - pinched.x) > 20, "Two fingers move map");
    assert.equal(panned.scroll, pinched.scroll);
    await page.locator("#zout").click();
    await settled();
    assert.ok((await state()).k < panned.k, "Zoom-out button works");
    await page.locator("#zreset").click();
    await settled();
    assert.equal((await state()).k, 1, "Reset restores wines");
    assert.ok((await page.locator(".mk").count()) > 0);
    await back.click();
    await page.waitForURL(
      "https://tempest.hospitalityfuturism.com/field-guide/#learning",
    );
    assert.equal(context.pages().length, 1, "Return stays in same tab");
    await page.goBack();
    await back.waitFor();
    for (const query of ["", "?from=someone-else"]) {
      await page.goto("https://wine.test/" + query);
      assert.equal(
        await page.locator("#field-guide-return").isVisible(),
        false,
      );
    }
    assert.deepEqual(errors, []);
    await context.close();
    console.log(
      `Wine map ${width}: return link, layout, touch, zoom, hidden direct entry passed`,
    );
  }
} finally {
  await browser.close();
}
