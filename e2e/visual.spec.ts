import { expect, test, type Page } from "@playwright/test";

const pages = [
  { name: "home", path: "/" },
  { name: "cardapio", path: "/cardapio" },
  { name: "pedido", path: "/pedido" },
] as const;

async function prepare(page: Page, path: string, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.goto(path);
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.evaluate(() => document.fonts.ready);
}

for (const item of pages) {
  test(`${item.name} desktop`, async ({ page }) => {
    await prepare(page, item.path, 1440, 900);
    await expect(page).toHaveScreenshot(`${item.name}-desktop.png`, { fullPage: true });
  });

  test(`${item.name} mobile`, async ({ page }) => {
    await prepare(page, item.path, 390, 844);
    await expect(page).toHaveScreenshot(`${item.name}-mobile.png`, { fullPage: true });
  });
}
