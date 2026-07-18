import { expect, test } from "@playwright/test";

test("exibe os indicadores e gráficos do dashboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "FitBox Marmitas" })).toBeVisible();
  await expect(page.getByText("Custo médio por marmita")).toBeVisible();
  await expect(page.getByText("Pedidos por dia")).toBeVisible();
  await expect(page.getByText("Marmitas mais pedidas")).toBeVisible();
});
