import { Suspense } from "react";
import Link from "next/link";
import { QueryNoticeToast } from "@/components/admin/query-notice-toast";
import { ArchiveProductForm, DeleteProductForm, ProductForm } from "@/components/admin/catalog-forms";
import {
  AdminEmpty,
  AdminList,
  AdminListCell,
  AdminListRow,
  AdminPage,
  StatusPill,
} from "@/components/admin/admin-ui";
import { AdminError } from "@/components/admin/admin-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminProductExportQuery, getAdminCatalog, getAdminProductById, parseAdminCatalogFilters } from "@/lib/admin/queries";
import { formatMoney } from "@/lib/money";
import { isR2Configured } from "@/lib/storage";
import type { ProductStatus } from "@/lib/types/database";
import { getI18n } from "@/lib/i18n/server";
import { interpolate } from "@/lib/i18n/messages";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.admin.productsTitle };
}

const fieldClass =
  "flex h-10 w-full rounded-[4px] border border-ash-border bg-paper-white px-3 text-[14px] text-carbon-ink";
const productColumns = "lg:grid-cols-[auto_1.6fr_1fr_1fr_0.8fr_auto_auto]";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    name?: string;
    sku?: string;
    category?: string;
    brand?: string;
    status?: string;
    stock?: string;
    view?: string;
    edit?: string;
  }>;
}) {
  const params = await searchParams;
  const { locale, messages } = await getI18n();
  const filters = parseAdminCatalogFilters(params);
  const view = params.view === "table" ? "table" : "cards";
  const { products, categories, brands, error } = await getAdminCatalog(filters);
  const r2Enabled = isR2Configured();
  const categoryOptions = categories.map((category) => ({
    id: category.id,
    label: `${category.name_ar}${category.name_en ? ` / ${category.name_en}` : ""}`,
  }));
  const brandOptions = brands.map((brand) => ({
    id: brand.id,
    label: `${brand.name}${brand.name_ar ? ` / ${brand.name_ar}` : ""}`,
  }));
  const exportHref = `/api/admin/export?${adminProductExportQuery(filters)}`;
  const editId = params.edit && params.edit !== "new" ? params.edit : "";
  const editingFromList = editId ? products.find((product) => product.id === editId) : undefined;
  const editing = editingFromList ?? (editId ? (await getAdminProductById(editId)) ?? undefined : undefined);
  const showForm = params.edit === "new" || Boolean(params.edit);
  const statusLabel: Record<ProductStatus, string> = {
    draft: messages.admin.draft,
    active: messages.admin.active,
    archived: messages.admin.archived,
  };

  function href(patch: Record<string, string | null>) {
    const next = new URLSearchParams();
    if (filters.name) next.set("name", filters.name);
    if (filters.sku) next.set("sku", filters.sku);
    if (filters.categoryId) next.set("category", filters.categoryId);
    if (filters.brandId) next.set("brand", filters.brandId);
    if (filters.status) next.set("status", filters.status);
    if (filters.stock) next.set("stock", filters.stock);
    next.set("view", view);
    for (const [key, value] of Object.entries(patch)) {
      if (value == null) next.delete(key);
      else next.set(key, value);
    }
    const query = next.toString();
    return query ? `/admin/products?${query}` : "/admin/products";
  }

  function productBadge(stock: number, price: number, compareAt: number | null): string | null {
    if (stock <= 5) return messages.admin.lowStock;
    if (compareAt != null && compareAt > price) return messages.admin.discountBadge;
    return null;
  }

  return (
    <>
      <Suspense fallback={null}>
        <QueryNoticeToast />
      </Suspense>
    <AdminPage
      title={messages.admin.products}
      action={
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline">
            <a href={exportHref}>{messages.admin.exportExcel}</a>
          </Button>
          <Button asChild>
            <Link href={href({ edit: "new" })}>{messages.admin.newProduct}</Link>
          </Button>
        </div>
      }
    >
      <AdminError message={error} />
      <form method="get" className="grid gap-3 rounded-[8px] border border-mist bg-paper-white p-4 sm:grid-cols-3">
        <input type="hidden" name="view" value={view} />
        <label className="block space-y-1 text-[14px]">
          <span className="text-graphite">{messages.admin.name}</span>
          <Input name="name" defaultValue={filters.name ?? ""} />
        </label>
        <label className="block space-y-1 text-[14px]">
          <span className="text-graphite">SKU</span>
          <Input name="sku" defaultValue={filters.sku ?? ""} className="font-mono" />
        </label>
        <label className="block space-y-1 text-[14px]">
          <span className="text-graphite">{messages.admin.category}</span>
          <select name="category" defaultValue={filters.categoryId ?? ""} className={fieldClass}>
            <option value="">{messages.admin.allCategories}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name_ar}{category.name_en ? ` / ${category.name_en}` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1 text-[14px]">
          <span className="text-graphite">{messages.admin.brand}</span>
          <select name="brand" defaultValue={filters.brandId ?? ""} className={fieldClass}>
            <option value="">{messages.admin.allBrands}</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}{brand.name_ar ? ` / ${brand.name_ar}` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1 text-[14px]">
          <span className="text-graphite">{messages.admin.status}</span>
          <select name="status" defaultValue={filters.status ?? ""} className={fieldClass}>
            <option value="">{messages.admin.allStatuses}</option>
            <option value="active">{messages.admin.active}</option>
            <option value="draft">{messages.admin.draft}</option>
            <option value="archived">{messages.admin.archived}</option>
          </select>
        </label>
        <label className="block space-y-1 text-[14px]">
          <span className="text-graphite">{messages.admin.stock}</span>
          <select name="stock" defaultValue={filters.stock ?? ""} className={fieldClass}>
            <option value="">{messages.admin.allStock}</option>
            <option value="in">{messages.admin.stockIn}</option>
            <option value="low">{messages.admin.stockLow}</option>
            <option value="out">{messages.admin.stockOut}</option>
          </select>
        </label>
        <div className="flex items-end gap-2 sm:col-span-3">
          <Button type="submit">{messages.common.search}</Button>
          <Button asChild variant="outline">
            <Link href={`/admin/products?view=${view}`}>{messages.admin.clear}</Link>
          </Button>
        </div>
      </form>

      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex rounded-[4px] border border-mist bg-paper-white p-1">
          <Link href={href({ view: "cards", edit: params.edit ?? null })} className={`inline-flex min-h-10 items-center rounded-[4px] px-3 text-[14px] font-bold tracking-[0.038em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon-ink ${view === "cards" ? "bg-fog text-carbon-ink" : "text-graphite"}`}>
            {messages.admin.cards}
          </Link>
          <Link href={href({ view: "table", edit: params.edit ?? null })} className={`inline-flex min-h-10 items-center rounded-[4px] px-3 text-[14px] font-bold tracking-[0.038em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon-ink ${view === "table" ? "bg-fog text-carbon-ink" : "text-graphite"}`}>
            {messages.admin.table}
          </Link>
        </div>
        <p className="text-[14px] text-graphite">{interpolate(messages.admin.resultCount, { count: products.length })}</p>
      </div>

      {categories.length === 0 ? (
        <p className="text-[14px] text-graphite">{messages.admin.addCategoryFirst}</p>
      ) : null}

      {showForm ? (
        <section className="space-y-3 rounded-[8px] border border-mist border-t-2 border-t-category-blue bg-paper-white p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[14px] font-bold tracking-[0.038em]">{params.edit === "new" ? messages.admin.newProduct : messages.admin.editProduct}</h2>
            <Link href={href({ edit: null })} className="text-[14px] text-graphite">{messages.admin.close}</Link>
          </div>
          {params.edit !== "new" && !editing ? (
            <AdminEmpty>{messages.admin.productMissing}</AdminEmpty>
          ) : (
            <ProductForm
              key={editing?.id ?? "new"}
              categories={categoryOptions}
              brands={brandOptions}
              product={editing}
              r2Enabled={r2Enabled}
              view={view}
            />
          )}
          {editing ? (
            <div className="flex flex-wrap gap-3 border-t border-mist pt-3">
              {editing.status !== "archived" ? <ArchiveProductForm productId={editing.id} /> : null}
              <DeleteProductForm productId={editing.id} />
            </div>
          ) : null}
        </section>
      ) : null}

      {products.length === 0 ? (
        <AdminEmpty>{messages.admin.noMatchingProducts}</AdminEmpty>
      ) : view === "cards" ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const badge = productBadge(product.stock, product.price_piasters, product.compare_at_piasters);
            return (
              <li key={product.id} className="overflow-hidden rounded-[8px] border border-mist bg-paper-white">
                <div className="relative aspect-square bg-fog">
                  {product.image_url ? (
                    <img src={product.image_url} alt="" className="h-full w-full rounded-[8px] object-cover" />
                  ) : null}
                  {badge ? (
                    <span className="absolute top-3 end-3 rounded-full bg-paper-white px-2 py-0.5 text-[12px] text-ember-red">
                      {badge}
                    </span>
                  ) : null}
                </div>
                <div className="space-y-1 p-3 text-[14px]">
                  <p className="text-carbon-ink">{product.name_ar}</p>
                  {product.name_en ? <p className="text-graphite">{product.name_en}</p> : null}
                  <p className="font-mono text-graphite">{product.sku || "—"}</p>
                  <p>{formatMoney(product.price_piasters, locale)}</p>
                  <p className="text-graphite">{interpolate(messages.admin.stockCount, { count: product.stock })}</p>
                  <StatusPill>{statusLabel[product.status]}</StatusPill>
                  <div className="flex items-center gap-3 pt-2">
                    <Link href={href({ edit: product.id })} className="font-bold tracking-[0.038em] text-carbon-ink">{messages.admin.edit}</Link>
                    {product.status !== "archived" ? <ArchiveProductForm productId={product.id} /> : null}
                    <DeleteProductForm productId={product.id} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <AdminList columns={[messages.admin.image, messages.admin.product, "SKU", messages.admin.price, messages.admin.stock, messages.admin.status, messages.admin.action]} gridClass={productColumns}>
          {products.map((product) => (
            <AdminListRow key={product.id} gridClass={productColumns}>
              <AdminListCell label={messages.admin.image}>
                {product.image_url ? (
                  <img src={product.image_url} alt="" className="h-12 w-12 rounded-[8px] object-cover" />
                ) : (
                  <span className="block h-12 w-12 rounded-[8px] bg-fog" />
                )}
              </AdminListCell>
              <AdminListCell label={messages.admin.product}>
                <span className="text-carbon-ink">{product.name_ar}{product.name_en ? ` / ${product.name_en}` : ""}</span>
              </AdminListCell>
              <AdminListCell label="SKU">
                <span className="font-mono text-[14px]">{product.sku || "—"}</span>
              </AdminListCell>
              <AdminListCell label={messages.admin.price}>
                <span>{formatMoney(product.price_piasters, locale)}</span>
              </AdminListCell>
              <AdminListCell label={messages.admin.stock}>
                <span>{product.stock}</span>
              </AdminListCell>
              <AdminListCell label={messages.admin.status}>
                <StatusPill>{statusLabel[product.status]}</StatusPill>
              </AdminListCell>
              <AdminListCell label={messages.admin.action}>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={href({ edit: product.id })} className="inline-flex h-10 items-center text-[14px] font-bold tracking-[0.038em] text-carbon-ink">
                    {messages.admin.edit}
                  </Link>
                  {product.status !== "archived" ? <ArchiveProductForm productId={product.id} /> : null}
                  <DeleteProductForm productId={product.id} />
                </div>
              </AdminListCell>
            </AdminListRow>
          ))}
        </AdminList>
      )}
    </AdminPage>
    </>
  );
}
