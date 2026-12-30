import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import axe from "axe-core";

const root = fileURLToPath(new URL("../../", import.meta.url));
const base = "http://pod.test/pod-request-access-landing-page/";
let browser;

before(async () => {
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
});

async function open(t, options = {}) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    ...options,
  });
  t.after(() => page.close());

  // Serve the app under its GitHub Pages base without external requests.
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();

    const relative = new URL(url).pathname.slice(new URL(base).pathname.length);
    const path = resolve(root, relative || "index.html");
    if (!path.startsWith(resolve(root) + sep) || !existsSync(path)) {
      return route.fulfill({ status: 404, body: "Not found" });
    }
    return route.fulfill({ path });
  });

  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

const email = (page) => page.getByRole("textbox", { name: "Email address" });
const submit = (page) => page.getByRole("button", { name: "Request access" });
const status = (page) => page.getByRole("status");
const focused = (locator) => locator.evaluate((el) => el === document.activeElement);
const visibleOutline = (locator) => locator.evaluate((el) => {
  const style = getComputedStyle(el);
  return style.outlineStyle === "solid" && parseFloat(style.outlineWidth) >= 2;
});

test("keyboard users can submit and navigate with visible focus", async (t) => {
  const page = await open(t);
  assert.equal(await page.getByRole("main").count(), 1);
  assert.equal(await page.getByRole("img", { name: "Pod", exact: true }).count(), 1);
  assert.equal(await page.getByRole("form", { name: "Request access" }).count(), 1);
  await page.keyboard.press("Tab");
  assert.ok(await focused(email(page)));
  assert.ok(await visibleOutline(email(page)));
  assert.equal(await email(page).getAttribute("required"), "");

  await page.keyboard.press("Tab");
  assert.ok(await focused(submit(page)));
  assert.ok(await visibleOutline(submit(page)));

  await page.keyboard.press("Enter");
  assert.ok(await focused(email(page)));
  assert.equal(await status(page).textContent(), "Oops! Please add your email");
  assert.equal(await email(page).getAttribute("aria-invalid"), "true");
  assert.equal(await email(page).getAttribute("aria-describedby"), "message");

  await page.keyboard.type("user@example.com");
  assert.equal(await status(page).textContent(), "");
  assert.equal(await email(page).getAttribute("aria-invalid"), "false");
  await page.keyboard.press("Enter");
  assert.equal(await status(page).textContent(), "Thanks! We'll be in touch soon.");
  assert.ok(await focused(email(page)));

  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const credit = page.getByRole("link", { name: "@Yehuda Hason" });
  assert.ok(await focused(credit));
  assert.ok(await visibleOutline(credit));
});

test("invalid and valid submissions report the correct state without refreshing", async (t) => {
  const page = await open(t);

  for (const value of ["not-an-email", "user@example", "user@example..com"]) {
    await email(page).fill(value);
    await submit(page).click();
    assert.equal(await status(page).textContent(), "Oops! Please check your email");
    assert.equal(await email(page).getAttribute("aria-invalid"), "true");
    assert.ok(await focused(email(page)));
    assert.ok(await page.locator(".input").evaluate((el) => el.classList.contains("has-error")));
  }

  await email(page).fill("listener+pod@example.com");
  await submit(page).click();
  assert.equal(await status(page).textContent(), "Thanks! We'll be in touch soon.");
  assert.equal(await email(page).getAttribute("aria-invalid"), "false");
  assert.equal(await email(page).inputValue(), "listener+pod@example.com");
  assert.ok(await focused(submit(page)));
  assert.equal(page.url(), base);

  await email(page).fill("different@example.com");
  assert.equal(await status(page).textContent(), "");
});

test("responsive layouts and 200% text resize keep controls and feedback in view", async (t) => {
  const page = await open(t);

  for (const viewport of [
    { width: 320, height: 568 },
    { width: 375, height: 667 },
    { width: 768, height: 600 },
    { width: 1024, height: 768 },
    { width: 1200, height: 600 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await page.locator("html").evaluate((el) => el.style.fontSize = "200%");
    await email(page).fill("");
    await submit(page).click();

    const layout = await page.evaluate(() => {
      const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
      const form = rect("#accessForm");
      const input = rect("#email");
      const button = rect(".btn");
      const feedback = rect("#message");
      const content = rect(".content");
      const icons = rect(".icons");
      const footer = rect(".attribution");
      return {
        fitsWidth: document.documentElement.scrollWidth <= innerWidth,
        fitsContent: [input, button, feedback, icons].every((r) =>
          r.left >= 0 && r.right <= innerWidth + 1 && r.top >= content.top && r.bottom <= content.bottom + 1),
        feedbackBelowButton: feedback.top >= button.bottom,
        formBeforeFooter: form.bottom <= footer.top + 1,
        iconsClearOfForm: icons.bottom <= form.top || icons.top >= form.bottom,
        touchTargets: input.height >= 44 && button.height >= 44,
      };
    });

    assert.ok(Object.values(layout).every(Boolean), JSON.stringify({ viewport, layout }));
  }
});

test("forced-colors mode keeps focus and invalid states visible", async (t) => {
  const page = await open(t, { forcedColors: "active" });
  await page.keyboard.press("Tab");
  assert.ok(await visibleOutline(email(page)));
  await page.keyboard.press("Enter");
  assert.equal(await email(page).getAttribute("aria-invalid"), "true");
  assert.equal(await email(page).evaluate((el) => getComputedStyle(el).borderTopWidth), "2px");
});

test("axe WCAG A/AA checks pass for default, error and success states", async (t) => {
  const page = await open(t);
  await page.addScriptTag({ content: axe.source });

  for (const viewport of [{ width: 375, height: 667 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    for (const state of ["idle", "error", "success"]) {
      await email(page).fill("temporary@example.com");
      await email(page).fill(state === "success" ? "listener@example.com" : "");
      if (state !== "idle") await submit(page).click();

      const results = await page.evaluate(() => window.axe.run({
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
      }));
      assert.deepEqual(
        results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
        [],
        `${viewport.width}px ${state} state`,
      );
    }
  }
});
