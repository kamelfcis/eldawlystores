import type { ProductWithDetails } from "@/lib/types/database";
import { piastersToPounds } from "@/lib/money";
import type { Locale } from "@/lib/i18n/config";
import { brandName, productDescription, productName } from "@/lib/catalog/locale";

export function productJsonLd(product: ProductWithDetails, baseUrl: string, locale: Locale = "ar") {
  const variant = product.defaultVariant;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: productName(product, locale),
    description: productDescription(product, locale),
    image: product.images[0]?.url,
    brand: product.brand ? { "@type": "Brand", name: brandName(product.brand, locale) } : undefined,
    sku: variant.sku,
    offers: {
      "@type": "Offer",
      price: piastersToPounds(variant.price_piasters),
      priceCurrency: "EGP",
      availability: variant.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${baseUrl}/products/${product.slug}`,
    },
  };
}

export function organizationJsonLd(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Doly Stores",
    url: baseUrl,
    description: "متجر إلكترونيات مصري",
  };
}
