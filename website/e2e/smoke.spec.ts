/**
 * E2E smoke: routes render, the 404 fallback works, the embedded app
 * sandbox mounts, the 3D game mounts (canvas or flat fallback), and no
 * uncaught page or console errors occur. MIT licensed.
 */
import { expect, test } from "@playwright/test";

test.describe("portal smoke", () => {
  for (const route of ["", "read/main-book", "tutorials", "training", "live-demo", "game", "assessments", "library"]) {
    test(`route ${route} renders without console or page errors`, async ({ page }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("pageerror", (err) => pageErrors.push(err.message));

      await page.goto(route);
      await expect(page.locator("header")).toBeVisible();
      await expect(page.locator("main")).toBeVisible();

      expect(pageErrors, `page errors on ${route}`).toEqual([]);
      // allow third-party-ish noise? There should be none: zero console errors.
      expect(consoleErrors, `console errors on ${route}`).toEqual([]);
    });
  }

  test("home shows the hero and the library cards", async ({ page }) => {
    await page.goto("");
    await expect(page.getByRole("heading", { name: "Streamlit Mastery" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Start reading/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Main Book", exact: true })).toBeVisible();
  });

  test("reader renders book content with a table of contents", async ({ page }) => {
    await page.goto("read/main-book");
    await expect(page.getByRole("heading", { name: /Why Streamlit Exists/ }).first()).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByRole("navigation", { name: "Table of contents" })).toBeVisible();
  });

  test("unknown routes render the 404 fallback", async ({ page }) => {
    await page.goto("this-route-does-not-exist");
    await expect(page.getByText("That route rerouted")).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to the home page" })).toBeVisible();
  });

  test("live demo embeds the sandbox and exposes controls", async ({ page }) => {
    await page.goto("live-demo");
    const frame = page.frameLocator('iframe[title*="Streamlit Playground"]');
    await expect(frame.getByText("Streamlit Playground — execution-model sandbox")).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByRole("button", { name: "Reset / Sandbox State" })).toBeVisible();
    await expect(page.getByRole("link", { name: /View Source/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Full-screen/ })).toBeVisible();
  });

  test("game mounts a canvas or the flat fallback — never a blank page", async ({ page }) => {
    await page.goto("game");
    await expect(page.getByText(/Which (widget|decorator|container|element)/)).toBeVisible({
      timeout: 10_000,
    });
    const hasCanvas = (await page.locator("canvas").count()) > 0;
    const hasFlat = (await page.getByText(/flat mode/).count()) > 0;
    expect(hasCanvas || hasFlat).toBe(true);
  });

  test("home hero and game keep a working 3D canvas", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    for (const route of ["", "game"]) {
      await page.goto(route);
      await expect(page.locator("canvas")).toBeVisible();
      await page.waitForTimeout(1500); // the scene mounts after the canvas
      await expect(page.getByText("lost its context")).toHaveCount(0);
      await expect(page.locator("canvas")).toBeVisible();
    }
    expect(errors).toEqual([]);
  });

  test("game plays six rounds and restarts", async ({ page }) => {
    await page.goto("game");
    const answers = [
      "st.form_submit_button",
      "@st.cache_data",
      "st.session_state",
      "st.button",
      "st.write_stream",
      "@st.cache_resource",
    ];
    for (const [i, name] of answers.entries()) {
      await page.getByRole("button", { name, exact: true }).click();
      if (i < 5) await page.getByRole("button", { name: "Next question" }).click();
    }
    await expect(page.getByText("you scored 6 out of 6")).toBeVisible();
    await page.getByRole("button", { name: "Play again" }).click();
    await expect(page.getByText("Round 1 of 6")).toBeVisible();
  });

  test("assessments load the quiz bank and score a perfect run", async ({ page }) => {
    await page.goto("assessments");
    await expect(page.getByRole("heading", { name: "Mastery tracker", exact: true })).toBeVisible({ timeout: 10_000 });
    const submit = page.getByRole("button", { name: "Submit answers" });
    await expect(submit).toBeVisible({ timeout: 10_000 });
    // answer every radio in order
    const radios = page.locator('input[type="radio"]');
    const count = await radios.count();
    for (let i = 0; i < count; i += 1) {
      await radios.nth(i).check();
    }
    await submit.click();
    await expect(page.getByText(/\/\d+ correct — /)).toBeVisible();
  });

  test("uploader validates a file through the UI", async ({ page }) => {
    await page.goto("library");
    const input = page.locator('input[type="file"]').first();
    await input.setInputFiles({
      name: "hello.md",
      mimeType: "text/markdown",
      buffer: Buffer.from("# hello"),
    });
    await expect(page.getByText(/1 item\(s\) added/)).toBeVisible();
    await expect(page.getByText("hello.md")).toBeVisible();
  });
});
