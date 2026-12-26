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

const ROW_KEYS = ["image", "name", "brand", "category", "price", "discount", "stock", "cart"] as const;

export function CompareView({ initialIdsFromUrl }: { initialIdsFromUrl: string[] }) {
  const { ids, remove, setIds, ready } = useCompare();
  const { locale, messages, t } = useI18n();
  const rowLabels = {
    image: messages.catalog.image,
    name: messages.catalog.name,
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
      <div className="space-y-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-retail-ink">{messages.catalog.compare}</h1>
        <p className="text-lg text-graphite">{messages.catalog.compareNeedTwo}</p>
        <p className="text-[14px] text-graphite">{messages.catalog.compareHint}</p>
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
      <div className="space-y-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-retail-ink">{messages.catalog.compare}</h1>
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
      case "image": {
        const imageUrl = product.images[0]?.url ?? "/placeholder-product.svg";
        return (
          <Link href={`/products/${product.slug}`} className="block">
            <div className="relative mx-auto aspect-square w-full max-w-[160px] overflow-hidden rounded-[8px] bg-[#f3f3f3]">
              <Image
                src={imageUrl}
                alt={imageAltText(product.images[0], locale, productName(product, locale))}
                fill
                sizes="160px"
                className="object-contain"
              />
            </div>
          </Link>
        );
      }
      case "name":
        return (
          <Link href={`/products/${product.slug}`} className="font-bold text-retail-ink hover:opacity-80">
            {productName(product, locale)}
          </Link>
        );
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
        return <AddToCartButton product={product} variant={variant} />;
      default:
        return "—";
    }
  }

  return (
    <div className="min-w-0 space-y-6 pb-24" aria-busy={loading}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-retail-ink">{messages.catalog.compare}</h1>
        <p className="text-[14px] text-retail-muted">{interpolate(messages.catalog.productsCount, { count: columns.length })}</p>
      </div>

      <Table containerClassName="rounded-[8px] border border-retail-line bg-paper-white">
        <TableHeader>
          <TableRow>
            <TableHead className="sticky start-0 z-10 min-w-[120px] bg-paper-white">{messages.catalog.property}</TableHead>
            {columns.map((product) => (
              <TableHead key={product.id} className="min-w-[180px]">
                <div className="flex items-start justify-between gap-2">
                  <span className="line-clamp-2 font-bold text-retail-ink">{productName(product, locale)}</span>
                  <button
                    type="button"
                    aria-label={interpolate(messages.catalog.removeFromCompare, { name: productName(product, locale) })}
                    className="shrink-0 rounded-[4px] p-1 text-retail-muted hover:text-retail-ink"
                    onClick={() => remove(product.id)}
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                  </button>
                </div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROW_KEYS.filter((key) => key !== "cart").map((key) => (
            <TableRow key={key}>
              <TableCell className="sticky start-0 z-10 bg-paper-white font-bold text-retail-ink">{rowLabels[key]}</TableCell>
              {columns.map((product) => (
                <TableCell key={`${key}-${product.id}`}>{cellValue(key, product)}</TableCell>
              ))}
            </TableRow>
          ))}
          {unionSpecLabels(columns.map((product) => ({ specs: localizeSpecs(product.specs, locale) }))).map((label) => {
            const values = columns.map((product) => specValueForLabel(localizeSpecs(product.specs, locale), label) ?? "—");
            const differs = new Set(values).size > 1;
            return (
              <TableRow key={`spec-${label}`} className={differs ? "bg-fog" : undefined}>
                <TableCell className={`sticky start-0 z-10 font-bold text-retail-ink ${differs ? "bg-fog" : "bg-paper-white"}`}>{label}</TableCell>
                {columns.map((product, index) => (
                  <TableCell key={`spec-${label}-${product.id}`}>{values[index]}</TableCell>
                ))}
              </TableRow>
            );
          })}
          {ROW_KEYS.filter((key) => key === "cart").map((key) => (
            <TableRow key={key}>
              <TableCell className="sticky start-0 z-10 bg-paper-white font-bold text-retail-ink">{rowLabels[key]}</TableCell>
              {columns.map((product) => (
                <TableCell key={`${key}-${product.id}`}>{cellValue(key, product)}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
