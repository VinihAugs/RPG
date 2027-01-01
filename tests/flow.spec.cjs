const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
test("registro, ficha, sessão e isolamento", async ({ page }, info) => {
  const mobile = info.project.name.endsWith("-mobile");
  const locale = info.project.use.locale;
  const messages = require("./messages.cjs")(locale);
  const t = (key) => messages[key];
  const language = page.locator("#language");
  const checkWidth = () =>
    expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBe(true);

  const email = info.project.name + "@example.org";
  const password = "LocalTest!123";
  const button = (name) => page.getByRole("button", { name, exact: true });
  const checkLayouts = async () => {
    if (mobile) return;
    const initial = page.viewportSize();
    try {
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: initial.height });
        await checkWidth();
      }
      await page.evaluate(() => {
        document.documentElement.style.zoom = "2";
      });
      await checkWidth();
    } finally {
      await page.evaluate(() =>
        document.documentElement.style.removeProperty("zoom"),
      );
      await page.setViewportSize(initial);
    }
  };
  const shot = async (name) => {
    if (name !== "mobile") await checkLayouts();
    await page.evaluate(() => window.scrollTo(0, 0));
    if (["login", "characters"].includes(name)) {
      const background = page.locator(".bg-cover").first();
      await expect(background).toHaveCSS("background-image", /citadel/);
      await background.evaluate(async (el) => {
        const image = new Image();
        image.src = getComputedStyle(el).backgroundImage.slice(5, -2);
        await image.decode();
      });
    }
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBe(true);
    if (process.env.SCREENSHOTS && locale === "pt-BR" && name !== "mobile")
      await page.screenshot({
        path:
          "docs/redesign/" + name + (mobile ? "-mobile" : "-desktop") + ".png",
        animations: "disabled",
        fullPage: true,
      });
    if (process.env.SCREENSHOTS && mobile === (name === "mobile"))
      await page.screenshot({
        path:
          "docs/screens/" +
          (locale === "pt-BR" ? "" : locale + "/") +
          name +
          ".png",
        animations: "disabled",
      });
  };
  const signup = async (email) => {
    await page.getByRole("tab", { name: t("auth.signup") }).click();
    await checkLayouts();
    await page.fill("#signup-name", "Luna");
    await page.fill("#signup-email", email);
    await page.fill("#signup-password", password);
    await button(t("auth.register")).click();
    await expect(button(t("auth.logout"))).toBeVisible();
  };
  const scan = async () => {
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    console.log(
      info.project.name,
      violations.map((v) => [v.id, v.nodes[0].target.join(" ")]),
    );
    expect(violations.map((v) => v.id)).toEqual([]);
  };
  await page.goto("/");
  await expect(language).toHaveValue(locale);
  await checkWidth();
  await shot("landing");
  if (mobile) await button(t("common.start")).tap();
  else {
    await scan();
    await button(t("common.start")).focus();
    await page.keyboard.press("Enter");
  }

  await expect(button(t("auth.enter"))).toBeVisible();
  await shot("login");
  await scan();
  await button(t("auth.enter")).click();
  await expect
    .poll(() =>
      page.locator("#login-email").evaluate((field) => field.validationMessage),
    )
    .toBe(t("common.required"));
  await signup(email);
  await button(t("auth.logout")).click();
  await page.fill("#login-email", email);
  await page.fill("#login-password", password);
  await button(t("auth.enter")).click();
  await button(t("characters.new")).click();
  await checkLayouts();
  await page.fill("#name", "星の守り手 Lyra da Lua do Vale das Sombras");
  await checkWidth();
  for (const [i, name] of [t("race.elf"), t("class.wizard")].entries()) {
    await page.locator("#race,#class").nth(i).click();
    await page.getByRole("option", { name, exact: true }).click();
  }
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await button(t("characters.create")).click();
  await expect(
    page.getByRole("heading", {
      name: "星の守り手 Lyra da Lua do Vale das Sombras",
    }),
  ).toBeVisible();
  const url = page.url();
  await checkWidth();
  await expect(
    page.getByText(t("race.elf"), { exact: false }).first(),
  ).toBeVisible();

  await page.locator("summary").click();
  await page.fill("[name=name]", "Lyra da Lua");
  await button(t("common.save")).click();
  await expect(
    page.getByRole("heading", { name: "Lyra da Lua" }),
  ).toBeVisible();
  for (const [tab, value] of [
    [t("sheet.equipment"), "Cajado"],
    [t("sheet.spells"), "Luz"],
    [t("sheet.notes"), "Caminho do norte"],
  ]) {
    await page.getByRole("tab", { name: tab }).click();
    if (tab === t("sheet.notes")) await page.locator("textarea").fill(value);
    else {
      await button(t("common.add")).click();
      await page.getByRole("textbox", { name: t("common.name") }).fill(value);
    }
    const response = page.waitForResponse(
      (r) => r.request().method() === "PUT",
    );
    await button(t("common.save")).click();
    expect((await response).status()).toBe(200);
  }
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Lyra da Lua" }),
  ).toBeVisible();
  await language.selectOption(locale === "en" ? "ja" : "en");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute(
    "lang",
    locale === "en" ? "ja" : "en",
  );
  await expect(
    page.getByRole("heading", { name: "Lyra da Lua" }),
  ).toBeVisible();
  await language.selectOption(locale);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(
    page.getByText(t("class.wizard"), { exact: false }).first(),
  ).toBeVisible();
  await shot("sheet");
  await shot("mobile");
  await scan();
  await page.getByRole("tab", { name: t("sheet.notes") }).click();
  await expect(page.locator("textarea")).toHaveValue("Caminho do norte");
  for (const [tab, value] of [
    ["sheet.equipment", "Cajado"],
    ["sheet.spells", "Luz"],
  ]) {
    await page.getByRole("tab", { name: t(tab) }).click();
    await expect(
      page.getByRole("textbox", { name: t("common.name") }),
    ).toHaveValue(value);
    await checkWidth();
  }
  await button(t("sheet.dice")).click();
  await page.getByLabel(t("dice.quantity")).fill("21");
  await expect(button("d20")).toBeDisabled();
  await page.getByLabel(t("dice.quantity")).fill("2");
  await button("d20").click();
  await expect(page.getByText(t("dice.total"), { exact: true })).toBeVisible();
  await shot("dice");
  await scan();
  await button(t("common.back")).click();
  await expect(button("Lyra da Lua")).toBeVisible();
  await shot("characters");
  await scan();
  await button(t("auth.logout")).click();
  await expect
    .poll(() =>
      page.evaluate(() => sessionStorage.getItem("rpg_auth_token") === null),
    )
    .toBe(true);
  await signup("second-" + email);
  await expect(page.getByText("Lyra da Lua")).toHaveCount(0);
  await page.goto(url);
  await button(t("sheet.unavailable")).click();
  await button(t("auth.logout")).click();
  await page.fill("#login-email", email);
  await page.fill("#login-password", password);
  await button(t("auth.enter")).click();
  await button(t("characters.manage")).click();
  const opener = button(
    t("characters.deleteName").replace("{{name}}", "Lyra da Lua"),
  );
  const dialog = page.getByRole("alertdialog", { includeHidden: true });
  const cancel = button(t("common.cancel"));
  const confirm = button(t("characters.delete"));
  const expectRestored = async () => {
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeVisible();
    await expect(opener).toBeFocused();
  };

  await opener.click();
  await expect(cancel).toBeFocused();
  await page.keyboard.press("Escape");
  await expectRestored();

  await page.keyboard.press("Enter");
  await expect(cancel).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(confirm).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(cancel).toBeFocused();
  await cancel.click();
  await expectRestored();

  await opener.click();
  await expect(dialog).toBeVisible();
  await scan();
  await checkWidth();
  await confirm.click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText("Lyra da Lua")).toHaveCount(0);
  await expect(button(t("characters.done"))).toBeFocused();
  await page.reload();
  await expect(button(t("auth.logout"))).toBeVisible();
  await expect(page.getByText("Lyra da Lua")).toHaveCount(0);
  await button(t("auth.logout")).click();
  await expect(button(t("auth.enter"))).toBeVisible();
});
