import { describe, expect, it } from "vitest";
import { buildWhatsAppUrl } from "../../src/lib/whatsapp";

describe("buildWhatsAppUrl", () => {
  it("substitui query e hash anteriores por uma mensagem codificada e sem espaços externos", () => {
    const result = buildWhatsAppUrl(
      "https://wa.me/5511999999999?text=mensagem-antiga#fragmento",
      "  Mensagem de teste\ncom acento: ação  ",
    );

    expect(result).toBe(
      "https://wa.me/5511999999999?text=Mensagem+de+teste%0Acom+acento%3A+a%C3%A7%C3%A3o",
    );

    const url = new URL(result);
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/5511999999999");
    expect([...url.searchParams.keys()]).toEqual(["text"]);
    expect(url.searchParams.get("text")).toBe("Mensagem de teste\ncom acento: ação");
  });

  it("preserva o número configurado e nunca devolve quebras de linha literais na URL", () => {
    const result = buildWhatsAppUrl("https://wa.me/5546999304047", "Linha 1\nLinha 2");

    expect(new URL(result).pathname).toBe("/5546999304047");
    expect(result).not.toContain("\n");
    expect(result).not.toContain(" ");
    expect(new URL(result).searchParams.get("text")).toBe("Linha 1\nLinha 2");
  });
});
