const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
test("registro, ficha, sessão e isolamento", async ({ page }, info) => {
  const mobile = info.project.name === "mobile";
  const email = info.project.name + "@example.org";
  const password = "LocalTest!123";
  const button = (name) => page.getByRole("button", { name, exact: true });
  const shot = async (name) => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBe(true);
    if (process.env.SCREENSHOTS && mobile === (name === "mobile"))
      await page.screenshot({
        path: "docs/screens/" + name + ".png",
        animations: "disabled",
      });
  };
  const signup = async (email) => {
    await page.getByRole("tab", { name: "Cadastro" }).click();
    await page.fill("#signup-name", "Luna");
    await page.fill("#signup-email", email);
    await page.fill("#signup-password", password);
    await button("Criar Conta").click();
    await expect(button("Sair")).toBeVisible();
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
  await page.goto("/auth");
  await expect(button("Entrar")).toBeVisible();
  await shot("login");
  await scan();
  await signup(email);
  await button("Sair").click();
  await page.fill("#login-email", email);
  await page.fill("#login-password", password);
  await button("Entrar").click();
  await button("Adicionar Novo").click();
  await page.fill("#name", "Lyra");
  for (const [i, name] of ["Elfo", "Mago"].entries()) {
    await page.getByRole("combobox").nth(i).click();
    await page.getByRole("option", { name, exact: true }).click();
  }
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await button("Criar Personagem").click();
  await expect(page.getByRole("heading", { name: "Lyra" })).toBeVisible();
  const url = page.url();
  await page.locator("summary").click();
  await page.fill("[name=name]", "Lyra da Lua");
  await button("Salvar").click();
  await expect(
    page.getByRole("heading", { name: "Lyra da Lua" }),
  ).toBeVisible();
  for (const [tab, value] of [
    ["Equipamentos", "Cajado"],
    ["Magias", "Luz"],
    ["Anotações", "Caminho do norte"],
  ]) {
    await page.getByRole("tab", { name: tab }).click();
    if (tab === "Anotações") await page.locator("textarea").fill(value);
    else {
      await button("Adicionar").click();
      await page.getByRole("textbox", { name: "Nome" }).fill(value);
    }
    const response = page.waitForResponse(
      (r) => r.request().method() === "PUT",
    );
    await button("Salvar").click();
    expect((await response).status()).toBe(200);
  }
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Lyra da Lua" }),
  ).toBeVisible();
  await shot("sheet");
  await shot("mobile");
  await scan();
  await page.getByRole("tab", { name: "Anotações" }).click();
  await expect(page.locator("textarea")).toHaveValue("Caminho do norte");
  await button("Dados").click();
  await page.getByLabel("Quantidade").fill("21");
  await expect(button("d20")).toBeDisabled();
  await page.getByLabel("Quantidade").fill("2");
  await button("d20").click();
  await expect(page.getByText("Total:", { exact: true })).toBeVisible();
  await shot("dice");
  await button("Voltar").click();
  await expect(button("Lyra da Lua")).toBeVisible();
  await shot("characters");
  await scan();
  await button("Sair").click();
  await expect
    .poll(() =>
      page.evaluate(() => sessionStorage.getItem("rpg_auth_token") === null),
    )
    .toBe(true);
  await signup("second-" + email);
  await expect(page.getByText("Lyra da Lua")).toHaveCount(0);
  await page.goto(url);
  await page.getByText(/Ficha indisponível/).click();
  await button("Sair").click();
  await page.fill("#login-email", email);
  await page.fill("#login-password", password);
  await button("Entrar").click();
  await button("GERENCIAR PERFIS").click();
  await button("Excluir Lyra da Lua").click();
  await button("Excluir").click();
  await expect(page.getByText("Lyra da Lua")).toHaveCount(0);
  await page.reload();
  await expect(button("Sair")).toBeVisible();
  await expect(page.getByText("Lyra da Lua")).toHaveCount(0);
  await button("Sair").click();
  await expect(button("Entrar")).toBeVisible();
});
