"use client";

import { useEffect, useId, useState } from "react";
import { adminFilterChipClass } from "@/components/admin/admin-ui";
import { Field, selectClass } from "@/components/admin/form-bits";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { AdminCategoryOption, AdminProductSearchRow } from "@/lib/admin/queries";
import {
  categoryDestinationPath,
  inferDestinationKind,
  productDestinationPath,
  slugFromCategoryPath,
  type DestinationKind,
} from "@/lib/admin/destination-url";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/components/i18n/locale-provider";
import { localizeAdminError } from "@/lib/i18n/admin-errors";

export function DestinationPicker({
  categories,
  value,
  onChange,
  name = "link_url",
}: {
  categories: AdminCategoryOption[];
  value: string;
  onChange: (url: string) => void;
  name?: string;
}) {
  return <DestinationPickerInner categories={categories} value={value} onChange={onChange} name={name} />;
}

function DestinationPickerInner({
  categories,
  value,
  onChange,
  name = "link_url",
}: {
  categories: AdminCategoryOption[];
  value: string;
  onChange: (url: string) => void;
  name?: string;
}) {
  const { locale, messages } = useI18n();
  const kindLabels: Record<DestinationKind, string> = {
    home: messages.admin.destHome,
    products: messages.admin.destProducts,
    product: messages.admin.destProduct,
    category: messages.admin.destCategory,
    custom: messages.admin.destCustom,
  };
  const [kind, setKind] = useState<DestinationKind>(() => inferDestinationKind(value));
  const [customPath, setCustomPath] = useState(() => (inferDestinationKind(value) === "custom" ? value : ""));
  const [categorySlug, setCategorySlug] = useState(() => {
    if (inferDestinationKind(value) !== "category") return categories[0]?.slug ?? "";
    return slugFromCategoryPath(value) || categories[0]?.slug || "";
  });
  const [selectedProduct, setSelectedProduct] = useState<AdminProductSearchRow | null>(null);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [productQuery, setProductQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [productResults, setProductResults] = useState<AdminProductSearchRow[]>([]);
  const [productLoading, setProductLoading] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);
  const listId = useId();

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(productQuery.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [productQuery]);

  const searchActive = productDialogOpen && debouncedQuery.length >= 2;
  const displayedResults = searchActive ? productResults : [];
  const displayedLoading = searchActive && productLoading;
  const displayedError = searchActive ? productError : null;

  useEffect(() => {
    if (!searchActive) return;

    let cancelled = false;
    /* eslint-disable react-hooks/set-state-in-effect -- begin async product search */
    setProductLoading(true);
    setProductError(null);
    /* eslint-enable react-hooks/set-state-in-effect */

    fetch(`/api/admin/products/search?q=${encodeURIComponent(debouncedQuery)}`)
      .then(async (response) => {
        const payload = (await response.json()) as { products?: AdminProductSearchRow[]; error?: string };
        if (!response.ok) throw new Error(payload.error ?? messages.admin.searchFailed);
        return payload.products ?? [];
      })
      .then((products) => {
        if (!cancelled) setProductResults(products);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setProductResults([]);
          setProductError(localizeAdminError(error instanceof Error ? error.message : messages.admin.searchFailed, locale));
        }
      })
      .finally(() => {
        if (!cancelled) setProductLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, searchActive, locale, messages.admin.searchFailed]);

  function onProductDialogOpenChange(open: boolean) {
    setProductDialogOpen(open);
    if (open) return;
    setProductQuery("");
    setDebouncedQuery("");
    setProductResults([]);
    setProductError(null);
    setProductLoading(false);
  }

  function applyKind(nextKind: DestinationKind) {
    setKind(nextKind);
    if (nextKind === "home") onChange("/");
    else if (nextKind === "products") onChange("/products");
    else if (nextKind === "category") onChange(categoryDestinationPath(categorySlug || categories[0]?.slug || ""));
    else if (nextKind === "custom") onChange(customPath);
    else if (nextKind === "product" && selectedProduct) onChange(productDestinationPath(selectedProduct.slug));
  }

  function selectProduct(product: AdminProductSearchRow) {
    setSelectedProduct(product);
    setKind("product");
    onChange(productDestinationPath(product.slug));
    setProductDialogOpen(false);
    setProductQuery("");
    setDebouncedQuery("");
    setProductResults([]);
  }

  const summary =
    kind === "home"
      ? "/"
      : kind === "products"
        ? "/products"
        : kind === "category"
          ? categoryDestinationPath(categorySlug)
          : kind === "product"
            ? selectedProduct
              ? productDestinationPath(selectedProduct.slug)
              : value
            : customPath || value;

  return (
    <div className="space-y-3">
      <input type="hidden" name={name} value={value} readOnly />
      <Field label={messages.admin.destination}>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(kindLabels) as DestinationKind[]).map((option) => (
            <button
              key={option}
              type="button"
              className={adminFilterChipClass(kind === option)}
              onClick={() => applyKind(option)}
            >
              {kindLabels[option]}
            </button>
          ))}
        </div>
      </Field>

      {kind === "product" ? (
        <div className="space-y-2">
          <Button type="button" variant="outline" className="w-full min-[390px]:w-auto" onClick={() => setProductDialogOpen(true)}>
            {selectedProduct ? messages.admin.changeProduct : messages.admin.chooseProduct}
          </Button>
          {selectedProduct ? (
            <p className="text-[14px] text-carbon-ink">{selectedProduct.name_ar}{selectedProduct.name_en ? ` / ${selectedProduct.name_en}` : ""}</p>
          ) : (
            <p className="text-[14px] text-graphite">{messages.admin.noProductSelected}</p>
          )}
        </div>
      ) : null}

      {kind === "category" ? (
        <Field label={messages.admin.destCategory}>
          <select
            className={selectClass}
            value={categorySlug}
            onChange={(event) => {
              const slug = event.target.value;
              setCategorySlug(slug);
              onChange(categoryDestinationPath(slug));
            }}
          >
            {categories.length === 0 ? <option value="">{messages.admin.noCategoriesOption}</option> : null}
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name_ar}{category.name_en ? ` / ${category.name_en}` : ""}
              </option>
            ))}
          </select>
        </Field>
      ) : null}

      {kind === "custom" ? (
        <Field label={messages.admin.path}>
          <Input
            value={customPath}
            onChange={(event) => {
              const next = event.target.value;
              setCustomPath(next);
              onChange(next);
            }}
            placeholder="/categories/smartphones"
            dir="ltr"
            className="text-left"
          />
        </Field>
      ) : null}

      <p className="truncate text-[12px] text-graphite" dir="ltr">
        {summary || "—"}
      </p>

      <Dialog open={productDialogOpen} onOpenChange={onProductDialogOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{messages.admin.searchProducts}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              value={productQuery}
              onChange={(event) => setProductQuery(event.target.value)}
              placeholder={messages.admin.typeProductName}
              autoFocus
            />
            {displayedLoading ? <p className="text-[14px] text-graphite">{messages.admin.searching}</p> : null}
            {displayedError ? <p className="text-[14px] text-ember-red">{displayedError}</p> : null}
            {!displayedLoading && searchActive && displayedResults.length === 0 && !displayedError ? (
              <p className="text-[14px] text-graphite">{messages.admin.noResults}</p>
            ) : null}
            <ul id={listId} className="max-h-64 space-y-2 overflow-y-auto">
              {displayedResults.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full items-center gap-3 rounded-[8px] border border-mist bg-paper-white px-3 py-2 text-right transition-colors hover:bg-fog"
                    )}
                    onClick={() => selectProduct(product)}
                  >
                    {product.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={product.image_url} alt="" className="h-10 w-10 shrink-0 rounded-[4px] object-contain" />
                    ) : (
                      <div className="h-10 w-10 shrink-0 rounded-[4px] border border-mist bg-fog" />
                    )}
                    <span className="min-w-0 flex-1 truncate text-[14px] text-carbon-ink">{product.name_ar}{product.name_en ? ` / ${product.name_en}` : ""}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
