"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { notify } from "@/lib/feedback/notify";
import { hapticTap } from "@/lib/haptics";
import type { ProductWithDetails, ProductVariant } from "@/lib/types/database";
import { useI18n } from "@/components/i18n/locale-provider";

function cartPayload(product: ProductWithDetails, variant: ProductVariant) {
  return {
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
  };
}

export function ProductPurchaseButtons({
  product,
  variant,
}: {
  product: ProductWithDetails;
  variant: ProductVariant;
}) {
  const { addToCart } = useCart();
  const router = useRouter();
  const { messages } = useI18n();
  const [added, setAdded] = useState(false);

  if (variant.stock <= 0) {
    return (
      <Button variant="retail" disabled className="w-full sm:w-auto">
        {messages.product.outOfStock}
      </Button>
    );
  }

  function addItem() {
    addToCart(cartPayload(product, variant));
  }

  return (
    <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
      <Button
        variant="retail"
        className="w-full sm:w-auto"
        onClick={() => {
          hapticTap();
          addItem();
          notify.success(messages.product.addedToast);
          setAdded(true);
          setTimeout(() => setAdded(false), 2000);
        }}
      >
        <span className="grid">
          <span className="col-start-1 row-start-1" aria-hidden={added}>
            {messages.product.addToCart}
          </span>
          <span
            className="col-start-1 row-start-1"
            role="status"
            aria-hidden={!added}
            style={{ visibility: added ? "visible" : "hidden" }}
          >
            {messages.product.added} ✓
          </span>
        </span>
      </Button>
      <Button
        type="button"
        variant="outline"
        className="w-full border-primary text-primary hover:bg-primary/5 sm:w-auto"
        onClick={() => {
          hapticTap();
          addItem();
          router.push("/checkout");
        }}
      >
        {messages.product.buyNow}
      </Button>
    </div>
  );
}