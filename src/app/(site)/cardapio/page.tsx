import Image from "next/image";
import { InnerPage } from "@/components/layout/inner-page";
import { Button } from "@/components/ui/button";
import { site } from "@/data/site";
import { menuCategories, publishedMenuProducts } from "@/features/order/data/menu";
import { formatPrice } from "@/features/order/lib/calculate-order";
import type { MenuProduct } from "@/features/order/types/order";
import { publicPageMetadata } from "@/lib/metadata";

export const metadata = publicPageMetadata({
  title: "Cardápio",
  description:
    "Consulte as categorias e os produtos publicados pela Chefia Pizzaria em Clevelândia - PR.",
  path: "/cardapio",
});

export default function MenuPage() {
  const availableProducts = publishedMenuProducts;
  const hasProducts = availableProducts.length > 0;

  return (
    <InnerPage
      eyebrow="Pizzas e esfihas"
      title="Cardápio"
      intro="Aqui aparecem somente produtos, opções e preços confirmados pela Chefia."
    >
      <nav aria-label="Categorias do cardápio">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {menuCategories.map((category) => {
            const count = availableProducts.filter((product) => product.categoryId === category.id).length;
            return (
              <li key={category.id}>
                {count > 0 ? (
                  <a
                    className="card card-interactive flex min-h-24 items-center justify-between gap-4 bg-background px-5 py-4"
                    href={`#${category.id}`}
                  >
                    <CategoryLabel count={count} name={category.name} />
                  </a>
                ) : (
                  <div className="card flex min-h-24 items-center justify-between gap-4 bg-background px-5 py-4">
                    <CategoryLabel count={count} name={category.name} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {!hasProducts ? (
        <section
          className="card card-dark mt-8 overflow-hidden p-6 sm:p-8"
          aria-labelledby="empty-menu-title"
          role="status"
        >
          <p className="eyebrow !text-primary">Cardápio da Chefia</p>
          <h2 id="empty-menu-title" className="mt-3 max-w-2xl font-display text-3xl font-black uppercase sm:text-4xl">
            O cardápio está sendo atualizado
          </h2>
          <p className="mt-4 max-w-2xl leading-7 text-brand-text/70">
            Para consultar as opções e os valores disponíveis hoje, fale diretamente com a equipe da Chefia.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button href={site.whatsappUrl} external>
              Falar pelo WhatsApp
            </Button>
            <Button href="/contato" variant="light">
              Ver contato
            </Button>
          </div>
        </section>
      ) : null}

      {hasProducts ? <div className="mt-12 space-y-14">
        {menuCategories.map((category) => {
          const products = availableProducts.filter((product) => product.categoryId === category.id);
          const headingId = `menu-category-${category.id}`;

          return (
            <section
              id={category.id}
              className="scroll-mt-28 border-t border-border-strong pt-8"
              aria-labelledby={headingId}
              key={category.id}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="eyebrow">Categoria</p>
                  <h2 id={headingId} className="section-title mt-2">
                    {category.name}
                  </h2>
                </div>
                <p className="text-sm font-semibold text-muted">
                  {products.length > 0
                    ? `${products.length} ${products.length === 1 ? "produto publicado" : "produtos publicados"}`
                    : "Nenhum produto publicado"}
                </p>
              </div>

              {products.length > 0 ? (
                <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard categoryName={category.name} key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <p className="mt-6 rounded-[var(--radius-lg)] border border-dashed border-border-strong bg-background p-5 text-sm leading-6 text-muted">
                  Esta categoria ainda não tem produtos confirmados para exibição.
                </p>
              )}
            </section>
          );
        })}
      </div> : null}
    </InnerPage>
  );
}

function CategoryLabel({ count, name }: { count: number; name: string }) {
  return (
    <>
      <strong className="font-display text-2xl font-black uppercase">{name}</strong>
      <span className="text-xs font-bold text-muted">
        {count > 0 ? `${count} ${count === 1 ? "item" : "itens"}` : "Sem itens"}
      </span>
    </>
  );
}

function ProductCard({ categoryName, product }: { categoryName: string; product: MenuProduct }) {
  return (
    <article className="card flex min-w-0 flex-col overflow-hidden bg-surface">
      {product.imageUrl ? (
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover"
          />
        </div>
      ) : (
        <div className="grid aspect-[4/3] place-items-center bg-brand-surface p-6 text-center text-brand-text" aria-hidden="true">
          <div>
            <span className="text-xs font-black tracking-[0.18em] text-primary">{categoryName.toUpperCase()}</span>
            <strong className="mt-3 block font-display text-3xl font-black uppercase">{product.name}</strong>
            <span className="mt-3 block text-xs text-brand-text/60">Imagem não publicada</span>
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-3xl font-black uppercase leading-none">{product.name}</h3>
        {product.description ? <p className="mt-4 text-sm leading-6 text-muted">{product.description}</p> : null}

        {product.variants.length > 0 ? (
          <div className="mt-6">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-primary-strong">Opções e preços</p>
            <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-background px-4">
              {product.variants.map((variant) => (
                <li className="flex min-h-11 items-center justify-between gap-4 py-2 text-sm" key={variant.id}>
                  <span>{variant.name}</span>
                  <strong className="shrink-0">{formatPrice(variant.price)}</strong>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-6 rounded-xl bg-surface-muted p-4 text-sm text-muted">Preço ainda não publicado.</p>
        )}

        {product.optionGroups.length > 0 ? (
          <div className="mt-6">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-primary-strong">Personalizações</p>
            <ul className="mt-3 space-y-3">
              {product.optionGroups.map((group) => (
                <li className="rounded-xl border border-border p-4" key={group.id}>
                  <strong className="text-sm">{group.name}</strong>
                  <p className="mt-2 text-xs leading-5 text-muted">
                    {group.options.map((option) => optionLabel(option.name, option.price)).join(" • ")}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-auto pt-6">
          {product.variants.length > 0 ? (
            <Button href="/pedido" className="w-full">
              Montar pedido
            </Button>
          ) : (
            <Button href={site.whatsappUrl} external className="w-full" variant="outline">
              Consultar pelo WhatsApp
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

function optionLabel(name: string, price: number) {
  if (price === 0) return name;
  const prefix = price > 0 ? "+" : "";
  return `${name} (${prefix}${formatPrice(price)})`;
}
