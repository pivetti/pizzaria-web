import { describe, expect, it } from "vitest";
import { isPublishedMenuProduct } from "../../src/features/order/data/menu";
import { createMenuProduct } from "./fixtures";

describe("isPublishedMenuProduct", () => {
  it("publica somente produtos disponíveis com variações e preços válidos", () => {
    expect(isPublishedMenuProduct(createMenuProduct())).toBe(true);
    expect(isPublishedMenuProduct(createMenuProduct({ available: false }))).toBe(false);
    expect(isPublishedMenuProduct(createMenuProduct({ variants: [] }))).toBe(false);
    expect(
      isPublishedMenuProduct(
        createMenuProduct({ variants: [{ id: "invalid", name: "Inválida", price: Number.NaN }] }),
      ),
    ).toBe(false);
  });
});
