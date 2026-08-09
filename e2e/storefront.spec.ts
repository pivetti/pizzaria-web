import { expect, test } from "@playwright/test";

test.describe("vitrine pública", () => {
  test("home carrega e apresenta CTAs e navegação funcionais", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/Chefia Pizzaria/);
    await expect(page.getByRole("heading", { level: 1, name: /Chefia Pizzaria/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Pedir agora/i }).first()).toHaveAttribute("href", "/pedido");
    await expect(page.getByRole("link", { name: /Ver cardápio/i }).first()).toHaveAttribute("href", "/cardapio");
    await expect(page.getByRole("link", { name: /Consultar pizzas no cardápio/i })).toHaveAttribute(
      "href",
      "/cardapio",
    );

    const navigation = page.getByRole("navigation", { name: "Navegação principal" });
    await navigation.getByRole("link", { name: "Cardápio" }).click();
    await expect(page).toHaveURL(/\/cardapio$/);
    await expect(page.getByRole("heading", { level: 1, name: "Cardápio" })).toBeVisible();
  });

  test("atalho de teclado leva ao conteúdo principal", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");

    const skipLink = page.getByRole("link", { name: "Ir para o conteúdo" });
    await expect(skipLink).toBeFocused();
    await skipLink.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
  });

  test("cardápio mostra categorias e um estado vazio honesto", async ({ page }) => {
    await page.goto("/cardapio");

    const categories = page.getByRole("navigation", { name: "Categorias do cardápio" });
    for (const category of ["Pizzas", "Esfihas", "Combos", "Bebidas"]) {
      await expect(categories.getByText(category, { exact: true })).toBeVisible();
    }
    await expect(categories.getByRole("link")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "O cardápio está sendo atualizado" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Falar pelo WhatsApp/i })).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\/5546999304047/,
    );
  });

  test("pedido não simula processamento quando não há cardápio publicado", async ({ page }) => {
    await page.goto("/pedido");

    await expect(page.getByRole("heading", { level: 1, name: "Cardápio em atualização" })).toBeVisible();
    await expect(page.getByText(/pedido recebido|pedido processado|pedido confirmado/i)).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Falar pelo WhatsApp/i })).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\/5546999304047/,
    );
  });

  test("contato exibe telefone, endereço, WhatsApp e mapa confirmados", async ({ page }) => {
    await page.goto("/contato");

    const main = page.locator("#main-content");
    await expect(main.getByText("(46) 99930-4047")).toBeVisible();
    await expect(main.getByText(/Av\. Nossa Sra\. da Luz, 994/)).toBeVisible();
    await expect(main.getByText(/Clevelândia - PR, 85530-000/)).toBeVisible();
    await expect(main.getByRole("link", { name: /WhatsApp:/i })).toHaveAttribute(
      "href",
      "https://wa.me/5546999304047",
    );
    await expect(main.getByRole("link", { name: /Como chegar/i })).toHaveAttribute(
      "href",
      /^https:\/\/www\.google\.com\/maps\/search/,
    );
  });

  test("reserva prepara a mensagem sem enviar ou confirmar automaticamente", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "open", {
        configurable: true,
        value: (url?: string | URL) => {
          (window as Window & { __lastOpenedUrl?: string }).__lastOpenedUrl = String(url ?? "");
          return null;
        },
      });
    });
    await page.goto("/reservas");

    await page.getByLabel("Nome").fill("Henrique Teste");
    const dateInput = page.getByLabel("Data");
    const minimumDate = await dateInput.getAttribute("min");
    expect(minimumDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const reservationDate = new Date(`${minimumDate}T12:00:00Z`);
    reservationDate.setUTCDate(reservationDate.getUTCDate() + 7);
    const reservationDateValue = reservationDate.toISOString().slice(0, 10);
    const [year, month, day] = reservationDateValue.split("-");

    await dateInput.fill(reservationDateValue);
    await page.getByLabel("Horário").fill("20:00");
    await page.getByLabel("Quantidade de pessoas").fill("4");
    await page.getByLabel(/Observações/).fill("Mesa tranquila, se possível.");
    await page.getByRole("button", { name: /Abrir WhatsApp com a solicitação/i }).click();

    const openedUrl = await page.evaluate(
      () => (window as Window & { __lastOpenedUrl?: string }).__lastOpenedUrl,
    );
    expect(openedUrl).toBeTruthy();
    const url = new URL(openedUrl!);
    expect(url.hostname).toBe("wa.me");
    expect(url.pathname).toBe("/5546999304047");
    const message = url.searchParams.get("text") ?? "";
    expect(message).toContain("Henrique Teste");
    expect(message).toContain(`${day}/${month}/${year}`);
    expect(message).toContain("20:00");
    expect(message).toContain("4");
    expect(message).not.toMatch(/reserva (?:foi )?confirmada/i);
    await expect(page.getByText(/A solicitação não garante a reserva/i)).toBeVisible();

    const pastDate = new Date(`${minimumDate}T12:00:00Z`);
    pastDate.setUTCDate(pastDate.getUTCDate() - 1);
    await dateInput.fill(pastDate.toISOString().slice(0, 10));
    await page.evaluate(() => {
      delete (window as Window & { __lastOpenedUrl?: string }).__lastOpenedUrl;
    });
    await page.getByRole("button", { name: /Abrir WhatsApp com a solicitação/i }).click();
    expect(
      await page.evaluate(
        () => (window as Window & { __lastOpenedUrl?: string }).__lastOpenedUrl,
      ),
    ).toBeUndefined();
  });

  test("páginas legais explicam a continuidade no WhatsApp", async ({ page }) => {
    await page.goto("/privacidade");
    await expect(page.getByRole("heading", { level: 1, name: "Privacidade" })).toBeVisible();
    await expect(page.getByText(/WhatsApp\/Meta/)).toBeVisible();

    await page.goto("/termos");
    await expect(page.getByRole("heading", { level: 1, name: "Termos de uso" })).toBeVisible();
    await expect(page.getByText(/Abrir o WhatsApp não envia nem confirma o pedido/)).toBeVisible();
  });

  test("SEO publica canonical, dados estruturados, sitemap e robots sem dados inventados", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    const homeCanonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(new URL(homeCanonical!).toString()).toBe("http://127.0.0.1:3100/");

    const jsonLdText = await page.locator('script[type="application/ld+json"]').textContent();
    expect(jsonLdText).toBeTruthy();
    const restaurant = JSON.parse(jsonLdText!);
    expect(restaurant).toMatchObject({
      "@type": "Restaurant",
      name: "Chefia Pizzaria",
      telephone: "(46) 99930-4047",
      address: {
        streetAddress: "Av. Nossa Sra. da Luz, 994",
        addressLocality: "Clevelândia",
        addressRegion: "PR",
        postalCode: "85530-000",
        addressCountry: "BR",
      },
    });
    expect(restaurant).not.toHaveProperty("aggregateRating");
    expect(restaurant).not.toHaveProperty("openingHours");
    expect(restaurant).not.toHaveProperty("priceRange");

    await page.goto("/cardapio");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "http://127.0.0.1:3100/cardapio",
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "http://127.0.0.1:3100/cardapio",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "Cardápio | Chefia Pizzaria",
    );

    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBe(true);
    const robotsText = await robots.text();
    expect(robotsText).toContain("Disallow: /admin");
    expect(robotsText).toContain("Sitemap: http://127.0.0.1:3100/sitemap.xml");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBe(true);
    const sitemapText = await sitemap.text();
    expect(sitemapText).toContain("http://127.0.0.1:3100/cardapio");
    expect(sitemapText).not.toContain("/admin");
  });
});
