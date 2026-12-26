import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { ProductPrice } from "@/components/product/product-price";
import { stockLabel } from "@/lib/catalog/stock-label";
import { ProductGrid } from "@/components/product/product-grid";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchaseButtons } from "@/components/product/product-purchase-buttons";
import { ProductSpecs } from "@/components/product/product-specs";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { CompareButton } from "@/components/compare/compare-button";
import { Button } from "@/components/ui/button";
import { getStoreWhatsapp } from "@/lib/store-settings";
import { getI18n } from "@/lib/i18n/server";
import { interpolate } from "@/lib/i18n/messages";
import { brandName, categoryName, imageAltText, localizeSpecs, productDescription, productName } from "@/lib/catalog/locale";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  const [{ locale, messages }, product] = await Promise.all([getI18n(), getProductBySlug(slug)]);
  if (!product) return { title: messages.product.notFound };
  return { title: productName(product, locale), description: productDescription(product, locale) ?? undefined };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [{ locale, messages }, product] = await Promise.all([getI18n(), getProductBySlug(slug)]);
  if (!product) notFound();

  const variant = product.defaultVariant;
  const name = productName(product, locale);
  const description = productDescription(product, locale);
  const [related, whatsapp] = await Promise.all([getRelatedProducts(product.id), getStoreWhatsapp()]);
  const whatsappHref = whatsapp
    ? `https://wa.me/20${whatsapp.slice(1)}?text=${encodeURIComponent(interpolate(messages.product.whatsappPrefill, { name }))}`
    : null;

  const breadcrumbItems = [
    { label: messages.nav.home, href: "/" },
    ...(product.category
      ? [{ label: categoryName(product.category, locale), href: `/categories/${product.category.slug}` }]
      : []),
    { label: name },
  ];

  return (
    <div className="space-y-10">
      <Breadcrumb items={breadcrumbItems} />
      <div className="grid md:grid-cols-2 gap-8">
        <ProductGallery
          productName={name}
          images={product.images.map((image) => ({
            id: image.id,
            url: image.url,
            alt_text: imageAltText(image, locale, name),
          }))}
        />

        <div className="space-y-6">
          {product.brand ? (
            <p className="text-[14px] font-bold tracking-[0.038em] text-retail-muted">{brandName(product.brand, locale)}</p>
          ) : null}
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-[28px] font-bold leading-[1.15] text-retail-ink sm:text-[32px]">{name}</h1>
            <div className="flex shrink-0 items-center gap-2">
              <CompareButton productId={product.id} showLabel />
              <WishlistButton productId={product.id} />
            </div>
          </div>
          {product.rating ? (
            <p className="text-[14px] text-graphite">★ {product.rating.toFixed(1)}</p>
          ) : null}

          <div className="space-y-2 border-y border-retail-line py-4">
            <ProductPrice
              pricePiasters={variant.price_piasters}
              compareAtPiasters={variant.compare_at_piasters}
              size="page"
            />
            <p className="text-[14px] text-retail-muted">{stockLabel(variant.stock, messages)}</p>
            <p className="font-mono text-[12px] text-graphite">SKU: {variant.sku}</p>
          </div>

          {product.variants.length > 1 ? (
            <div className="space-y-2">
              <p className="text-[14px] font-bold text-retail-ink">{messages.product.options}</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <span
                    key={v.id}
                    className={`rounded-full px-3 py-1 text-[12px] border ${
                      v.is_default ? "border-carbon-ink bg-carbon-ink text-paper-white" : "border-ash-border text-retail-ink"
                    }`}
                  >
                    {v.sku.split("-").pop()}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <ProductPurchaseButtons product={product} variant={variant} />
            {whatsappHref ? (
              <Button asChild variant="outline" className="w-full sm:w-auto">
                <Link href={whatsappHref} target="_blank" rel="noopener noreferrer">
                  {messages.product.whatsappInquiry}
                </Link>
              </Button>
            ) : null}
          </div>

          {description ? (
            <div className="space-y-2">
              <h2 className="text-[16px] font-bold text-retail-ink">{messages.product.description}</h2>
              <p className="text-[14px] leading-relaxed text-graphite">{description}</p>
            </div>
          ) : null}

          <ProductSpecs specs={localizeSpecs(product.specs, locale)} />
        </div>
      </div>

      {related.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-4">{messages.product.related}</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
