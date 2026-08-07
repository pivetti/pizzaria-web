"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Category, FlavorPricingRule, OptionGroup, Product, ProductType, StoreUnit } from "@/features/admin/types";
import { getStatusLabel, PRODUCT_TYPE_LABELS } from "@/features/admin/utils/format";
import { AdminInput, AdminSelect, AdminTextarea, AdminToggle } from "@/components/admin/forms/admin-fields";
import { FormSection } from "@/components/admin/forms/form-section";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { Button } from "@/components/admin/ui/button";

type VariantDraft = {
  id: string;
  name: string;
  sku: string;
  price: string;
  cost: string;
  active: boolean;
};

type AvailabilityDraft = {
  unitId: string;
  available: boolean;
  unavailableUntil: string;
  reason: string;
};

type ProductDraft = {
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  type: ProductType;
  imageUrl: string;
  featured: boolean;
  active: boolean;
  preparationTimeMinutes: string;
  maximumFlavors: string;
  flavorPricingRule: FlavorPricingRule;
  flavorNames: string;
  order: string;
  optionGroupIds: string[];
  variants: VariantDraft[];
  availability: AvailabilityDraft[];
};

const pricingRuleLabels: Record<FlavorPricingRule, string> = {
  HIGHEST_PRICE: "Usar o sabor de maior preço",
  AVERAGE_PRICE: "Calcular a média dos sabores",
  SPECIFIC_PRICE: "Usar o preço específico da variação",
};

const productTypes = Object.keys(PRODUCT_TYPE_LABELS) as ProductType[];

function toDateTimeLocal(value?: string) {
  return value ? value.slice(0, 16) : "";
}

function createInitialDraft(product: Product | null, categories: readonly Category[], units: readonly StoreUnit[]): ProductDraft {
  return {
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    categoryId: product?.categoryId ?? categories.find((category) => category.active)?.id ?? "",
    type: product?.type ?? "PIZZA",
    imageUrl: product?.imageUrl ?? "",
    featured: product?.featured ?? false,
    active: product?.active ?? true,
    preparationTimeMinutes: String(product?.preparationTimeMinutes ?? 25),
    maximumFlavors: String(product?.maximumFlavors ?? 1),
    flavorPricingRule: product?.flavorPricingRule ?? "HIGHEST_PRICE",
    flavorNames: product?.flavors.map((flavor) => flavor.name).join(", ") ?? "",
    order: String(product?.order ?? 1),
    optionGroupIds: product?.optionGroups.map((group) => group.id) ?? [],
    variants: product?.variants.map((variant) => ({ id: variant.id, name: variant.name, sku: variant.sku, price: String(variant.price), cost: String(variant.cost), active: variant.active })) ?? [
      { id: "local-variant-1", name: "Única", sku: "", price: "", cost: "", active: true },
    ],
    availability: units.map((unit) => {
      const availability = product?.availability.find((item) => item.unitId === unit.id);
      return {
        unitId: unit.id,
        available: availability?.available ?? true,
        unavailableUntil: toDateTimeLocal(availability?.unavailableUntil),
        reason: availability?.reason ?? "",
      };
    }),
  };
}

export function ProductForm({ product = null, categories, optionGroups, units }: {
  readonly product?: Product | null;
  readonly categories: readonly Category[];
  readonly optionGroups: readonly OptionGroup[];
  readonly units: readonly StoreUnit[];
}) {
  const [draft, setDraft] = useState<ProductDraft>(() => createInitialDraft(product, categories, units));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [validated, setValidated] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const variantSequence = useRef(draft.variants.length + 1);
  const editing = Boolean(product);

  function setField<TKey extends keyof ProductDraft>(key: TKey, value: ProductDraft[TKey]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setValidated(false);
    setErrors((current) => current[key] ? { ...current, [key]: "" } : current);
  }

  function updateVariant(id: string, patch: Partial<VariantDraft>) {
    setDraft((current) => ({ ...current, variants: current.variants.map((variant) => variant.id === id ? { ...variant, ...patch } : variant) }));
    setValidated(false);
  }

  function updateAvailability(unitId: string, patch: Partial<AvailabilityDraft>) {
    setDraft((current) => ({ ...current, availability: current.availability.map((item) => item.unitId === unitId ? { ...item, ...patch } : item) }));
    setValidated(false);
  }

  function addVariant() {
    const sequence = variantSequence.current++;
    setDraft((current) => ({ ...current, variants: [...current.variants, { id: `local-variant-${sequence}`, name: "", sku: "", price: "", cost: "", active: true }] }));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!draft.name.trim()) next.name = "Informe o nome do produto.";
    if (!draft.slug.trim()) next.slug = "Informe um slug válido.";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug)) next.slug = "Use somente letras minúsculas, números e hífens.";
    if (!draft.description.trim()) next.description = "Informe uma descrição.";
    if (!draft.categoryId) next.categoryId = "Selecione uma categoria.";
    if (Number(draft.preparationTimeMinutes) < 0 || !draft.preparationTimeMinutes) next.preparationTimeMinutes = "Informe um tempo igual ou maior que zero.";
    if (Number(draft.maximumFlavors) < 1 || Number(draft.maximumFlavors) > 4) next.maximumFlavors = "Informe entre 1 e 4 sabores.";
    if (Number(draft.order) < 1) next.order = "A ordem deve ser maior que zero.";
    if (!draft.variants.length) next.variants = "Adicione ao menos uma variação.";
    draft.variants.forEach((variant) => {
      if (!variant.name.trim()) next[`variant-${variant.id}-name`] = "Informe o nome.";
      if (!variant.sku.trim()) next[`variant-${variant.id}-sku`] = "Informe o SKU.";
      if (!variant.price || Number(variant.price) <= 0) next[`variant-${variant.id}-price`] = "O preço deve ser maior que zero.";
      if (variant.cost === "" || Number(variant.cost) < 0) next[`variant-${variant.id}-cost`] = "Informe um custo válido.";
    });
    return next;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setValidated(false);
      window.requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setValidated(true);
  }

  return (
    <AdminPage
      eyebrow="Cardápio · Produtos"
      title={editing ? `Editar ${product?.name}` : "Novo produto"}
      description="Preencha os dados operacionais do item. A validação é local e nenhuma alteração é persistida nesta etapa."
      actions={<Button href="/admin/cardapio/produtos">Voltar aos produtos</Button>}
    >
      <DemoDataNotice>Este formulário valida e mantém os valores apenas enquanto a página estiver aberta. Salvar não grava em banco nem publica no cardápio.</DemoDataNotice>
      {validated && <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success" role="status">Dados válidos. A simulação foi concluída sem persistir alterações.</div>}
      {Object.keys(errors).length > 0 && <div className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger" role="alert"><strong>Revise o formulário.</strong> Há campos obrigatórios ou valores inválidos.</div>}

      <form className="space-y-5" noValidate onSubmit={submit}>
        <FormSection title="Informações básicas" description="Identificação, conteúdo e organização principal do produto.">
          <div className="grid gap-4 md:grid-cols-2">
            <AdminInput
              error={errors.name}
              label="Nome"
              onChange={(event) => {
                const name = event.target.value;
                setField("name", name);
                if (!slugTouched) setField("slug", slugify(name));
              }}
              required
              value={draft.name}
            />
            <AdminInput error={errors.slug} label="Slug" onChange={(event) => { setSlugTouched(true); setField("slug", slugify(event.target.value)); }} required value={draft.slug} />
            <div className="md:col-span-2"><AdminTextarea error={errors.description} label="Descrição" maxLength={320} onChange={(event) => setField("description", event.target.value)} required value={draft.description} /></div>
            <AdminSelect error={errors.categoryId} label="Categoria" onChange={(event) => setField("categoryId", event.target.value)} required value={draft.categoryId}><option value="">Selecione</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}{category.active ? "" : " (inativa)"}</option>)}</AdminSelect>
            <AdminSelect label="Tipo" onChange={(event) => setField("type", event.target.value as ProductType)} value={draft.type}>{productTypes.map((type) => <option key={type} value={type}>{getStatusLabel(PRODUCT_TYPE_LABELS, type)}</option>)}</AdminSelect>
            <div className="md:col-span-2 grid gap-4 rounded-lg border border-dashed border-admin-border bg-admin-surface-muted p-4 md:grid-cols-[10rem_1fr] md:items-center">
              <div className="grid aspect-[4/3] place-items-center rounded-lg bg-admin-surface-elevated p-3 text-center text-xs text-admin-muted" aria-label="Prévia de imagem não disponível">Imagem do produto<br/>será exibida aqui</div>
              <AdminInput hint="Campo preparado para uma URL ou integração futura de upload." label="Imagem (URL opcional)" onChange={(event) => setField("imageUrl", event.target.value)} type="url" value={draft.imageUrl} />
            </div>
          </div>
        </FormSection>

        <FormSection title="Operação e exibição" description="Controle como o produto aparece e quanto tempo leva para ser preparado.">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminInput error={errors.preparationTimeMinutes} label="Preparo (minutos)" min="0" onChange={(event) => setField("preparationTimeMinutes", event.target.value)} required type="number" value={draft.preparationTimeMinutes} />
            <AdminInput error={errors.order} label="Ordem de exibição" min="1" onChange={(event) => setField("order", event.target.value)} required type="number" value={draft.order} />
            <AdminToggle checked={draft.active} description="Permite exibir e vender o item." label="Produto ativo" onChange={(checked) => setField("active", checked)} />
            <AdminToggle checked={draft.featured} description="Exibe o item em áreas de destaque." label="Produto em destaque" onChange={(checked) => setField("featured", checked)} />
          </div>
        </FormSection>

        <FormSection title="Sabores e regra de preço" description="Defina a quantidade de sabores permitida e a regra aplicada ao preço final.">
          <div className="grid gap-4 md:grid-cols-2">
            <AdminInput error={errors.maximumFlavors} label="Máximo de sabores" max="4" min="1" onChange={(event) => setField("maximumFlavors", event.target.value)} required type="number" value={draft.maximumFlavors} />
            <AdminSelect label="Regra de preço dos sabores" onChange={(event) => setField("flavorPricingRule", event.target.value as FlavorPricingRule)} value={draft.flavorPricingRule}>{Object.entries(pricingRuleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</AdminSelect>
            <div className="md:col-span-2"><AdminTextarea hint="Separe os nomes por vírgula. A edição detalhada de cada sabor será conectada ao repositório futuramente." label="Sabores aceitos" onChange={(event) => setField("flavorNames", event.target.value)} placeholder="Calabresa, Marguerita, Frango cremoso" value={draft.flavorNames} /></div>
          </div>
        </FormSection>

        <FormSection title="Variações" description="Cada variação possui SKU, preço, custo e status próprios." aside={<Button onClick={addVariant} size="sm">Adicionar variação</Button>}>
          {errors.variants && <p className="mb-3 text-sm font-medium text-danger" role="alert">{errors.variants}</p>}
          <div className="space-y-4">
            {draft.variants.map((variant, index) => (
              <fieldset className="rounded-lg border border-admin-border bg-admin-surface-muted p-4" key={variant.id}>
                <legend className="px-1 text-sm font-semibold text-admin-text">Variação {index + 1}</legend>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                  <AdminInput error={errors[`variant-${variant.id}-name`]} label="Nome" onChange={(event) => updateVariant(variant.id, { name: event.target.value })} required value={variant.name} />
                  <AdminInput error={errors[`variant-${variant.id}-sku`]} label="SKU" onChange={(event) => updateVariant(variant.id, { sku: event.target.value.toUpperCase() })} required value={variant.sku} />
                  <AdminInput error={errors[`variant-${variant.id}-price`]} label="Preço (R$)" min="0" onChange={(event) => updateVariant(variant.id, { price: event.target.value })} required step="0.01" type="number" value={variant.price} />
                  <AdminInput error={errors[`variant-${variant.id}-cost`]} label="Custo (R$)" min="0" onChange={(event) => updateVariant(variant.id, { cost: event.target.value })} required step="0.01" type="number" value={variant.cost} />
                  <div className="flex flex-col gap-2"><AdminToggle checked={variant.active} label="Ativa" onChange={(checked) => updateVariant(variant.id, { active: checked })} /><Button disabled={draft.variants.length === 1} onClick={() => setDraft((current) => ({ ...current, variants: current.variants.filter((item) => item.id !== variant.id) }))} size="sm" variant="ghost">Remover</Button></div>
                </div>
              </fieldset>
            ))}
          </div>
        </FormSection>

        <FormSection title="Grupos de opções" description="Associe bordas, adicionais e outras escolhas já cadastradas.">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {optionGroups.map((group) => (
              <label className="flex min-h-16 cursor-pointer items-start gap-3 rounded-lg border border-admin-border bg-admin-surface p-3" key={group.id}>
                <input checked={draft.optionGroupIds.includes(group.id)} className="mt-1 h-4 w-4 accent-primary" onChange={(event) => setField("optionGroupIds", event.target.checked ? [...draft.optionGroupIds, group.id] : draft.optionGroupIds.filter((id) => id !== group.id))} type="checkbox" />
                <span><strong className="block text-sm text-admin-text">{group.name}</strong><small className="text-admin-muted">{group.options.length} opções · máximo {group.maximumSelections}</small></span>
              </label>
            ))}
          </div>
        </FormSection>

        <FormSection title="Disponibilidade por unidade" description="Um retorno pode ser programado quando o produto estiver indisponível.">
          <div className="space-y-4">
            {units.map((unit) => {
              const availability = draft.availability.find((item) => item.unitId === unit.id);
              if (!availability) return null;
              return (
                <fieldset className="rounded-lg border border-admin-border p-4" key={unit.id}>
                  <legend className="px-1 text-sm font-semibold text-admin-text">{unit.name}</legend>
                  <div className="grid gap-4 md:grid-cols-3">
                    <AdminToggle checked={availability.available} description="Disponível para venda nesta unidade." label="Disponível" onChange={(checked) => updateAvailability(unit.id, { available: checked })} />
                    <AdminInput disabled={availability.available} label="Retorno programado" onChange={(event) => updateAvailability(unit.id, { unavailableUntil: event.target.value })} type="datetime-local" value={availability.unavailableUntil} />
                    <AdminInput disabled={availability.available} label="Motivo" onChange={(event) => updateAvailability(unit.id, { reason: event.target.value })} placeholder="Ex.: reposição de insumo" value={availability.reason} />
                  </div>
                </fieldset>
              );
            })}
          </div>
        </FormSection>

        <div className="sticky bottom-3 z-10 flex flex-col-reverse gap-2 rounded-xl border border-admin-border bg-admin-surface/95 p-3 shadow-xl shadow-black/30 backdrop-blur sm:flex-row sm:justify-end">
          <Button href="/admin/cardapio/produtos">Cancelar</Button>
          <Button type="submit" variant="primary">{editing ? "Validar alterações" : "Validar novo produto"}</Button>
        </div>
      </form>
    </AdminPage>
  );
}

function slugify(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
