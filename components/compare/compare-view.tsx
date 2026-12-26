"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { useCompare } from "@/components/compare/compare-provider";
import { ProductPrice, discountPercent } from "@/components/product/product-price";
import { stockLabel } from "@/lib/catalog/stock-label";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { loadCompareProducts } from "@/lib/compare/actions";
import { specValueForLabel, unionSpecLabels } from "@/lib/catalog/product-specs";
import type { ProductWithDetails } from "@/lib/types/database";
import { useI18n } from "@/components/i18n/locale-provider";
import { interpolate } from "@/lib/i18n/messages";
import { brandName, categoryName, imageAltText, localizeSpecs, productName } from "@/lib/catalog/locale";
import { cn } from "@/lib/utils/cn";
import type { Locale } from "@/lib/i18n/config";

/** Sticky label column — stable width across breakpoints */
const LABEL_COL =
  "w-[7rem] min-w-[7rem] max-w-[7rem] sm:w-32 sm:min-w-32 sm:max-w-32 md:w-36 md:min-w-36 md:max-w-36";

/** Equal-width product columns for aligned spec grid */
const PRODUCT_COL =
  "w-[9.75rem] min-w-[9.75rem] max-w-[9.75rem] sm:w-44 sm:min-w-44 sm:max-w-44 md:w-52 md:min-w-52 md:max-w-52";

const ROW_KEYS = ["brand", "category", "price", "discount", "stock", "cart"] as const;

const STICKY_LABEL =
  "sticky start-0 z-20 border-e border-retail-line bg-paper-white shadow-[4px_0_12px_-6px_rgb(26_33_30/0.12)] dark:shadow-[4px_0_12px_-6px_rgb(0_0_0/0.35)]";

const STICKY_HEADER_LABEL =
  "sticky start-0 z-30 border-e border-retail-line bg-paper-white shadow-[4px_0_12px_-6px_rgb(26_33_30/0.12)] dark:shadow-[4px_0_12px_-6px_rgb(0_0_0/0.35)]";

function CompareProductHeader({
  product,
  locale,
  removeLabel,
  onRemove,
}: {
  product: ProductWithDetails;
  locale: Locale;
  removeLabel: string;
  onRemove: () => void;
}) {
  const imageUrl = product.images[0]?.url ?? "/placeholder-product.svg";
  const name = productName(product, locale);

  return (
    <div className="flex min-h-[10.5rem] flex-col items-stretch gap-2.5 px-0.5 py-2 sm:min-h-[11.5rem] sm:gap-3 sm:py-3 md:min-h-[12.5rem]">
      <div className="relative flex justify-center">
        <button
          type="button"
          aria-label={removeLabel}
          className="absolute end-0 top-0 z-10 rounded-[4px] border border-transparent bg-paper-white/90 p-1 text-retail-muted shadow-sm backdrop-blur-sm transition-colors hover:border-retail-line hover:text-retail-ink"
          onClick={onRemove}
        >
          <X className="h-4 w-4" strokeWidth={1.5} aria-hidden />
        </button>
        <Link
          href={`/products/${product.slug}`}
          className="block w-full max-w-[5rem] sm:max-w-[7rem] md:max-w-[8.75rem]"
        >
          <div className="relative aspect-square w-full overflow-hidden rounded-[8px] bg-fog ring-1 ring-retail-line/60">
            <Image
              src={imageUrl}
              alt={imageAltText(product.images[0], locale, name)}
              fill
              sizes="(max-width: 640px) 80px, (max-width: 768px) 112px, 140px"
              className="object-contain p-1.5"
            />
          </div>
        </Link>
      </div>
      <Link
        href={`/products/${product.slug}`}
        className="line-clamp-3 text-center text-[13px] font-bold leading-snug text-retail-ink transition-opacity hover:opacity-80 sm:text-[14px]"
      >
        {name}
      </Link>
    </div>
  );
}

export function CompareView({ initialIdsFromUrl }: { initialIdsFromUrl: string[] }) {
  const { ids, remove, setIds, ready } = useCompare();
  const { locale, messages, t } = useI18n();
  const rowLabels = {
    brand: messages.catalog.brand,
    category: messages.catalog.category,
    price: messages.catalog.price,
    discount: messages.catalog.discount,
    stock: messages.catalog.stock,
    cart: messages.nav.cart,
  } as const;
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const shown = useRef(false);

  const urlIdsKey = initialIdsFromUrl.join(",");

  useEffect(() => {
    if (!ready || initialIdsFromUrl.length === 0) return;
    setIds(initialIdsFromUrl);
  }, [ready, urlIdsKey, initialIdsFromUrl, setIds]);

  const displayIds = useMemo(() => (ready ? ids : []), [ready, ids]);

  useEffect(() => {
    if (!ready) return;
    let active = true;
    if (displayIds.length === 0) {
      shown.current = false;
      void Promise.resolve().then(() => {
        setProducts([]);
        setLoading(false);
      });
      return;
    }

    if (!shown.current) setLoading(true);
    void loadCompareProducts(displayIds)
      .then((result) => {
        if (!active) return;
        setProducts(result);
        shown.current = true;
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [displayIds, ready]);

  if ((!ready || loading) && products.length === 0) {
    return <p className="py-16 text-center text-[16px] text-graphite" role="status">{messages.common.loading}</p>;
  }

  if (displayIds.length < 2) {
    return (
      <div className="mx-auto max-w-lg space-y-4 rounded-[8px] border border-retail-line bg-paper-white px-6 py-16 text-center shadow-sm">
        <h1 className="text-2xl font-bold tracking-[0.038em] text-retail-ink">{messages.catalog.compare}</h1>
        <p className="text-lg text-graphite">{messages.catalog.compareNeedTwo}</p>
        <p className="text-[14px] text-retail-muted">{messages.catalog.compareHint}</p>
        <Button asChild>
          <Link href="/products">{messages.cart.shopNow}</Link>
        </Button>
      </div>
    );
  }

  const byId = new Map(products.map((product) => [product.id, product]));
  const columns = displayIds.map((id) => byId.get(id)).filter((product): product is ProductWithDetails => product != null);

  if (columns.length < 2) {
    return (
      <div className="mx-auto max-w-lg space-y-4 rounded-[8px] border border-retail-line bg-paper-white px-6 py-16 text-center shadow-sm">
        <h1 className="text-2xl font-bold tracking-[0.038em] text-retail-ink">{messages.catalog.compare}</h1>
        <p className="text-lg text-graphite">{messages.catalog.compareLoadFailed}</p>
        <Button asChild>
          <Link href="/products">{messages.cart.shopNow}</Link>
        </Button>
      </div>
    );
  }

  function cellValue(rowKey: (typeof ROW_KEYS)[number], product: ProductWithDetails) {
    const variant = product.defaultVariant;
    switch (rowKey) {
      case "brand":
        return product.brand ? brandName(product.brand, locale) : "—";
      case "category":
        return categoryName(product.category, locale);
      case "price":
        return (
          <ProductPrice
            pricePiasters={variant.price_piasters}
            compareAtPiasters={variant.compare_at_piasters}
          />
        );
      case "discount": {
        const discount = discountPercent(variant.price_piasters, variant.compare_at_piasters);
        return discount != null ? t(messages.product.discount, { percent: discount }) : "—";
      }
      case "stock":
        return stockLabel(variant.stock, messages);
      case "cart":
        return (
          <div className="flex justify-center [&_button]:w-full [&_button]:max-w-full [&_button]:px-2 [&_button]:text-[13px] sm:[&_button]:text-[14px]">
            <AddToCartButton product={product} variant={variant} />
          </div>
        );
      default:
        return "—";
    }
  }

  const specLabels = unionSpecLabels(columns.map((product) => ({ specs: localizeSpecs(product.specs, locale) })));

  return (
    <div className="min-w-0 space-y-5 pb-24 sm:space-y-6" aria-busy={loading}>
      <header className="flex min-w-0 flex-wrap items-end justify-between gap-3 border-b border-retail-line pb-4">
        <h1 className="text-2xl font-bold tracking-[0.038em] text-retail-ink sm:text-[28px]">{messages.catalog.compare}</h1>
        <p className="shrink-0 text-[14px] text-retail-muted">
          {interpolate(messages.catalog.productsCount, { count: columns.length })}
        </p>
      </header>

      <div className="relative min-w-0">
        <div
          className="pointer-events-none absolute inset-y-0 end-0 z-10 w-6 bg-gradient-to-l from-retail-canvas to-transparent sm:w-8 md:hidden"
          aria-hidden
        />

        <Table
          className="min-w-full table-fixed border-collapse text-[14px]"
          containerClassName="w-full max-w-full overscroll-x-contain rounded-[8px] border border-retail-line bg-paper-white shadow-[0_1px_3px_rgb(26_33_30/0.06)] [-webkit-overflow-scrolling:touch]"
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead
                className={cn(
                  STICKY_HEADER_LABEL,
                  LABEL_COL,
                  "h-auto align-bottom px-2 pb-2 pt-3 text-[13px] font-bold text-retail-muted sm:px-3",
                )}
              >
                <span className="sr-only">{messages.catalog.property}</span>
                <span aria-hidden className="text-retail-ink">
                  {messages.catalog.property}
                </span>
              </TableHead>
              {columns.map((product) => (
                <TableHead
                  key={product.id}
                  className={cn(
                    PRODUCT_COL,
                    "h-auto px-1.5 pb-0 pt-0 align-top font-normal sm:px-2",
                  )}
                >
                  <CompareProductHeader
                    product={product}
                    locale={locale}
                    removeLabel={interpolate(messages.catalog.removeFromCompare, {
                      name: productName(product, locale),
                    })}
                    onRemove={() => remove(product.id)}
                  />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROW_KEYS.filter((key) => key !== "cart").map((key) => (
              <TableRow key={key} className="hover:bg-fog/30">
                <TableCell
                  className={cn(STICKY_LABEL, LABEL_COL, "px-2 py-3 text-[13px] font-bold text-retail-ink sm:px-3")}
                >
                  {rowLabels[key]}
                </TableCell>
                {columns.map((product) => (
                  <TableCell
                    key={`${key}-${product.id}`}
                    className={cn(PRODUCT_COL, "px-2 py-3 text-center text-[14px] leading-snug text-retail-ink sm:px-3")}
                  >
                    {cellValue(key, product)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {specLabels.map((label) => {
              const values = columns.map(
                (product) => specValueForLabel(localizeSpecs(product.specs, locale), label) ?? "—",
              );
              const differs = new Set(values).size > 1;
              return (
                <TableRow
                  key={`spec-${label}`}
                  className={differs ? "bg-ice-strong/70 hover:bg-ice-strong/90 dark:bg-fog/40" : "hover:bg-fog/30"}
                >
                  <TableCell
                    className={cn(
                      STICKY_LABEL,
                      LABEL_COL,
                      "px-2 py-3 text-[13px] font-bold sm:px-3",
                      differs ? "bg-ice-strong/70 text-retail-ink dark:bg-fog/40" : "text-retail-ink",
                    )}
                  >
                    {label}
                  </TableCell>
                  {columns.map((product, index) => (
                    <TableCell
                      key={`spec-${label}-${product.id}`}
                      className={cn(
                        PRODUCT_COL,
                        "break-words px-2 py-3 text-center text-[14px] leading-snug text-retail-ink sm:px-3",
                        differs && "font-medium",
                      )}
                    >
                      {values[index]}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
            {ROW_KEYS.filter((key) => key === "cart").map((key) => (
              <TableRow key={key} className="border-t-2 border-retail-line hover:bg-transparent">
                <TableCell
                  className={cn(STICKY_LABEL, LABEL_COL, "px-2 py-4 text-[13px] font-bold text-retail-ink sm:px-3")}
                >
                  {rowLabels[key]}
                </TableCell>
                {columns.map((product) => (
                  <TableCell key={`${key}-${product.id}`} className={cn(PRODUCT_COL, "px-2 py-4 sm:px-3")}>
                    {cellValue(key, product)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}