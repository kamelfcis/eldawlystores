import type { Locale } from "@/lib/i18n/config";
import type { Brand, Category, Product, ProductWithDetails } from "@/lib/types/database";
import type { ProductSpec } from "@/lib/catalog/product-specs";

function pick(locale: Locale, arabic: string | null | undefined, english: string | null | undefined): string {
  const ar = arabic?.trim() ?? "";
  const en = english?.trim() ?? "";
  if (locale === "en") return en || ar;
  return ar || en;
}

export function localizedText(
  locale: Locale,
  arabic: string | null | undefined,
  english: string | null | undefined,
): string {
  return pick(locale, arabic, english);
}

export function categoryName(category: Pick<Category, "name_ar" | "name_en">, locale: Locale): string {
  return pick(locale, category.name_ar, category.name_en);
}

export function categoryDescription(
  category: Pick<Category, "description_ar" | "description_en">,
  locale: Locale,
): string | null {
  const value = pick(locale, category.description_ar, category.description_en);
  return value || null;
}

export function productName(product: Pick<Product, "name_ar" | "name_en">, locale: Locale): string {
  return pick(locale, product.name_ar, product.name_en);
}

export function productDescription(
  product: Pick<Product, "description_ar" | "description_en">,
  locale: Locale,
): string | null {
  const value = pick(locale, product.description_ar, product.description_en);
  return value || null;
}

export function brandName(brand: Pick<Brand, "name" | "name_ar"> | null | undefined, locale: Locale): string {
  if (!brand) return "";
  return pick(locale, brand.name_ar, brand.name);
}

export function bannerTitle(
  banner: { title_ar: string; title_en?: string | null },
  locale: Locale,
): string {
  return pick(locale, banner.title_ar, banner.title_en);
}

export function bannerSubtitle(
  banner: { subtitle_ar: string | null; subtitle_en?: string | null },
  locale: Locale,
): string | null {
  const value = pick(locale, banner.subtitle_ar, banner.subtitle_en);
  return value || null;
}

export function localizeSpecs(specs: ProductSpec[] | null | undefined, locale: Locale): ProductSpec[] {
  return (specs ?? []).map((spec) => ({
    ...spec,
    label: pick(locale, spec.label, spec.label_en),
    value: pick(locale, spec.value, spec.value_en),
  }));
}

export function cartItemName(
  item: { productName: string; productNameEn?: string | null },
  locale: Locale,
): string {
  return pick(locale, item.productName, item.productNameEn);
}

export function imageAltText(
  image: { alt_text?: string | null; alt_text_en?: string | null } | null | undefined,
  locale: Locale,
  fallback: string,
): string {
  const value = pick(locale, image?.alt_text, image?.alt_text_en);
  return value || fallback;
}

export function productSearchHaystack(product: ProductWithDetails): string {
  return [product.name_ar, product.name_en, product.slug, product.brand?.name, product.brand?.name_ar]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}
