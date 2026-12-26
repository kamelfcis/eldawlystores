import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveEmailImageUrl } from "@/lib/email";
import { localizedText } from "@/lib/catalog/locale";
import type { Locale } from "@/lib/i18n/config";
import type { Database } from "@/lib/types/database";

export const PLACEHOLDER_PRODUCT_IMAGE = "/placeholder-product.svg";

/** Absolute https URLs pass through; bare storage keys use getPublicUrl; relative paths → placeholder. */
export function resolveOrderItemImageUrl(stored: string | null | undefined): string {
  return resolveEmailImageUrl(stored) ?? PLACEHOLDER_PRODUCT_IMAGE;
}

/** Batch-resolve variant_id → first product image url (raw DB value, lowest sort_order). */
export async function fetchVariantProductImageUrls(
  supabase: SupabaseClient<Database>,
  variantIds: string[]
): Promise<Map<string, string>> {
  const images = new Map<string, string>();
  const ids = [...new Set(variantIds.filter((id) => id.length > 0))];
  if (ids.length === 0) return images;

  const { data: variants, error: variantsError } = await supabase
    .from("product_variants")
    .select("id, product_id")
    .in("id", ids);
  if (variantsError || !variants?.length) return images;

  const productIds = [...new Set(variants.map((variant) => variant.product_id))];
  const { data: productImages, error: imagesError } = await supabase
    .from("product_images")
    .select("product_id, url, sort_order")
    .in("product_id", productIds)
    .order("sort_order", { ascending: true });
  if (imagesError || !productImages) return images;

  const firstByProduct = new Map<string, string>();
  for (const image of productImages) {
    if (firstByProduct.has(image.product_id)) continue;
    firstByProduct.set(image.product_id, image.url);
  }

  for (const variant of variants) {
    const url = firstByProduct.get(variant.product_id);
    if (url) images.set(variant.id, url);
  }

  return images;
}

export async function loadVariantProductNames(
  supabase: SupabaseClient<Database>,
  variantIds: string[]
): Promise<Map<string, { name_ar: string; name_en: string | null }>> {
  const names = new Map<string, { name_ar: string; name_en: string | null }>();
  const ids = [...new Set(variantIds.filter((id) => id.length > 0))];
  if (ids.length === 0) return names;

  const { data: variants, error: variantsError } = await supabase
    .from("product_variants")
    .select("id, product_id")
    .in("id", ids);
  if (variantsError || !variants?.length) return names;

  const productIds = [...new Set(variants.map((variant) => variant.product_id))];
  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, name_ar, name_en")
    .in("id", productIds);
  if (productsError || !products) return names;

  const byProduct = new Map(products.map((product) => [product.id, { name_ar: product.name_ar, name_en: product.name_en }]));
  for (const variant of variants) {
    const product = byProduct.get(variant.product_id);
    if (product) names.set(variant.id, product);
  }
  return names;
}

export function localizedOrderItemName(
  snapshot: string,
  names: { name_ar: string; name_en: string | null } | undefined,
  locale: Locale
): string {
  if (!names) return snapshot;
  return localizedText(locale, names.name_ar, names.name_en) || snapshot;
}

/** Resolved storefront URLs for order line items (placeholder when variant/image missing). */
export async function loadOrderItemImageUrls(
  supabase: SupabaseClient<Database>,
  variantIds: string[]
): Promise<Map<string, string>> {
  const raw = await fetchVariantProductImageUrls(supabase, variantIds);
  const resolved = new Map<string, string>();
  for (const [variantId, url] of raw) {
    resolved.set(variantId, resolveOrderItemImageUrl(url));
  }
  return resolved;
}
