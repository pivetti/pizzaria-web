import { expect, test } from "@playwright/test";

const widths = [375, 390, 768, 1024, 1440] as const;
const routes = ["/", "/cardapio", "/pedido"] as const;

for (const route of routes) {
  for (const width of widths) {
    test(`${route} não apresenta overflow horizontal óbvio em ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);

      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
      }));

      expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
      expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport + 1);
    });
  }
}

test("menu mobile abre, navega e fecha", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await page.getByRole("button", { name: /Abrir menu/i }).click();
  const mobileNavigation = page.getByRole("navigation", { name: "Navegação móvel" });
  await expect(mobileNavigation).toBeVisible();
  await mobileNavigation.getByRole("link", { name: "Contato" }).click();
  await expect(page).toHaveURL(/\/contato$/);
});
