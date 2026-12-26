"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BottomSheet, BottomSheetClose, BottomSheetContent, BottomSheetHandle } from "@/components/ui/bottom-sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useCart } from "@/components/cart/cart-provider";
import { notify } from "@/lib/feedback/notify";
import { ProductPrice } from "@/components/product/product-price";
import { stockLabel } from "@/lib/catalog/stock-label";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { CompareButton } from "@/components/compare/compare-button";
import { useI18n } from "@/components/i18n/locale-provider";
import { brandName, imageAltText, productName } from "@/lib/catalog/locale";
import type { ProductWithDetails } from "@/lib/types/database";

function QuickAdd({ product, className }: { product: ProductWithDetails; className?: string }) {
  const { addToCart } = useCart();
  const { messages } = useI18n();
  const [added, setAdded] = useState(false);
  const variant = product.defaultVariant;
  const unavailable = variant.stock <= 0;

  return (
    <Button
      type="button"
      variant="retail"
      size="sm"
      disabled={unavailable}
      className={className ?? "mt-3 w-full"}
      onClick={() => {
        addToCart({
          variantId: variant.id,
          productId: product.id,
          productName: product.name_ar,
          productNameEn: product.name_en ?? undefined,
          productSlug: product.slug,
          variantSku: variant.sku,
          unitPricePiasters: variant.price_piasters,
          compareAtPiasters: variant.compare_at_piasters,
          imageUrl: product.images[0]?.url ?? "/placeholder-product.svg",
          stock: variant.stock,
        });
        notify.success(messages.product.addedToast);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1600);
      }}
    >
      {unavailable ? (
        messages.product.outOfStock
      ) : (
        <span className="grid">
          <span className="col-start-1 row-start-1" aria-hidden={added}>
            {messages.product.addToCart}
          </span>
          <span className="col-start-1 row-start-1" role="status" aria-hidden={!added} style={{ visibility: added ? "visible" : "hidden" }}>
            {messages.product.added}
          </span>
        </span>
      )}
    </Button>
  );
}

function QuickViewBody({
  product,
  name,
  imageUrl,
  primary,
  locale,
  variant,
  messages,
  onNavigate,
}: {
  product: ProductWithDetails;
  name: string;
  imageUrl: string;
  primary: ProductWithDetails["images"][0] | undefined;
  locale: "ar" | "en";
  variant: ProductWithDetails["defaultVariant"];
  messages: ReturnType<typeof useI18n>["messages"];
  onNavigate?: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="relative mx-auto aspect-square w-full max-w-[280px] overflow-hidden rounded-[16px] bg-ice">
        <Image
          src={imageUrl}
          alt={imageAltText(primary, locale, name)}
          fill
          className="object-contain"
          sizes="(max-width: 768px) 90vw, 280px"
        />
      </div>
      <ProductPrice pricePiasters={variant.price_piasters} compareAtPiasters={variant.compare_at_piasters} />
      <p className="text-[14px] text-retail-muted">{stockLabel(variant.stock, messages)}</p>
      <QuickAdd product={product} className="w-full" />
      <Button asChild variant="outline" className="w-full">
        <Link href={`/products/${product.slug}`} onClick={onNavigate}>
          {messages.product.viewProduct}
        </Link>
      </Button>
    </div>
  );
}

function useIsDesktopViewport() {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return isDesktop;
}

export function ProductCard({
  product,
  showAltImage = true,
}: {
  product: ProductWithDetails;
  showAltImage?: boolean;
}) {
  const { locale, messages } = useI18n();
  const variant = product.defaultVariant;
  const primary = product.images[0];
  const secondary = showAltImage ? product.images[1] : undefined;
  const imageUrl = primary?.url ?? "/placeholder-product.svg";
  const [quickOpen, setQuickOpen] = useState(false);
  const isDesktop = useIsDesktopViewport();
  const name = productName(product, locale);
  const brand = brandName(product.brand, locale);

  const quickViewBody = (
    <QuickViewBody
      product={product}
      name={name}
      imageUrl={imageUrl}
      primary={primary}
      locale={locale}
      variant={variant}
      messages={messages}
      onNavigate={() => setQuickOpen(false)}
    />
  );

  return (
    <article className="product-card-lift group relative flex h-full flex-col overflow-hidden rounded-[20px] bg-retail-canvas shadow-[0_0_1px_rgb(0_0_0/0.08),0_8px_24px_rgb(29_29_31/0.06)]">
      <div className="absolute top-2 start-2 z-10 flex flex-col gap-2">
        <WishlistButton productId={product.id} className="h-10 w-10 rounded-full border-retail-line/80 bg-paper-white/95" />
        <CompareButton productId={product.id} className="h-10 w-10 rounded-full border-retail-line/80 bg-paper-white/95" />
      </div>

      <Link href={`/products/${product.slug}`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
        <div className="relative aspect-square overflow-hidden bg-ice">
          <Image
            src={imageUrl}
            alt={imageAltText(primary, locale, name)}
            fill
            className="product-card-image-zoom object-contain p-3"
            sizes="(max-width: 768px) 78vw, 25vw"
          />
          {secondary ? (
            <Image
              src={secondary.url}
              alt=""
              aria-hidden
              fill
              className="product-image-alt product-card-image-zoom object-contain p-3"
              sizes="(max-width: 768px) 78vw, 25vw"
            />
          ) : null}
        </div>
      </Link>

      <div className="mt-3 flex flex-1 flex-col px-3 pb-3">
        <Link href={`/products/${product.slug}`} className="block">
          {product.brand ? <p className="text-[12px] font-medium text-retail-muted">{brand}</p> : null}
          <h3 className="mt-1 line-clamp-2 min-h-12 text-[16px] font-bold leading-snug text-retail-ink">{name}</h3>
        </Link>
        <div className="mt-2">
          <ProductPrice pricePiasters={variant.price_piasters} compareAtPiasters={variant.compare_at_piasters} />
        </div>
        <p className="mt-1 text-[13px] text-retail-muted">{stockLabel(variant.stock, messages)}</p>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3 w-full"
          aria-haspopup="dialog"
          aria-expanded={quickOpen}
          onClick={() => setQuickOpen(true)}
        >
          <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          {messages.product.quickView}
        </Button>

        {isDesktop !== true ? (
          <BottomSheet open={quickOpen} onOpenChange={setQuickOpen}>
            <BottomSheetContent
              className="flex max-h-[min(92dvh,780px)] flex-col"
              aria-describedby={undefined}
              onOpenAutoFocus={(event) => event.preventDefault()}
            >
              <BottomSheetHandle />
              <div className="flex shrink-0 items-center gap-2 border-b border-mist px-4 pb-3 pt-1">
                <DialogTitle className="min-w-0 flex-1 text-[18px] font-bold tracking-tight text-retail-ink">
                  {name}
                </DialogTitle>
                <BottomSheetClose
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-carbon-ink hover:bg-fog focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  aria-label={messages.common.close}
                >
                  <X className="size-5" strokeWidth={1.5} />
                </BottomSheetClose>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-[max(1rem,var(--safe-bottom))]">
                {quickViewBody}
              </div>
            </BottomSheetContent>
          </BottomSheet>
        ) : null}

        {isDesktop === true ? (
          <Dialog open={quickOpen} onOpenChange={setQuickOpen}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{name}</DialogTitle>
              </DialogHeader>
              {quickViewBody}
            </DialogContent>
          </Dialog>
        ) : null}

        <QuickAdd product={product} />
      </div>
    </article>
  );
}
