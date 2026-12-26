"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { notify } from "@/lib/feedback/notify";
import { hapticTap } from "@/lib/haptics";
import type { ProductWithDetails, ProductVariant } from "@/lib/types/database";
import { useI18n } from "@/components/i18n/locale-provider";

interface AddToCartButtonProps {
  product: ProductWithDetails;
  variant: ProductVariant;
}

export function AddToCartButton({ product, variant }: AddToCartButtonProps) {
  const { addToCart } = useCart();
  const { messages } = useI18n();
  const [added, setAdded] = useState(false);

  if (variant.stock <= 0) {
    return (
      <Button variant="retail" disabled className="w-full sm:w-auto">
        {messages.product.outOfStock}
      </Button>
    );
  }

  return (
    <Button
      variant="retail"
      className="w-full sm:w-auto"
      onClick={() => {
        hapticTap();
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
        setTimeout(() => setAdded(false), 2000);
      }}
      >
        <span className="grid">
          <span className="col-start-1 row-start-1" aria-hidden={added}>
            {messages.product.addToCart}
          </span>
          <span className="col-start-1 row-start-1" role="status" aria-hidden={!added} style={{ visibility: added ? "visible" : "hidden" }}>
            {messages.product.added} ✓
          </span>
        </span>
      </Button>
  );
}
