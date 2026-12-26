"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { ProductGrid } from "@/components/product/product-grid";
import { Button } from "@/components/ui/button";
import { loadWishlistProducts } from "@/lib/wishlist/actions";
import type { ProductWithDetails } from "@/lib/types/database";
import { useI18n } from "@/components/i18n/locale-provider";

export function WishlistView() {
  const { ids } = useWishlist();
  const { messages } = useI18n();
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const shown = useRef(false);

  useEffect(() => {
    let active = true;
    if (ids.length === 0) {
      shown.current = false;
      void Promise.resolve().then(() => {
        setProducts([]);
        setLoading(false);
      });
      return;
    }

    if (!shown.current) setLoading(true);
    void loadWishlistProducts(ids)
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
  }, [ids]);

  if (loading && products.length === 0) {
    return <p className="py-16 text-center text-[16px] text-graphite" role="status">{messages.common.loading}</p>;
  }

  if (ids.length === 0 || products.length === 0) {
    return (
      <div className="space-y-4 py-16 text-center">
        <p className="text-lg text-graphite">{messages.catalog.wishlistEmpty}</p>
        <p className="text-[14px] text-graphite">{messages.catalog.wishlistHint}</p>
        <Button asChild>
          <Link href="/products">{messages.cart.shopNow}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6" aria-busy={loading}>
      <h1 className="text-2xl font-bold text-retail-ink">{messages.catalog.wishlist}</h1>
      <ProductGrid products={products} />
    </div>
  );
}
