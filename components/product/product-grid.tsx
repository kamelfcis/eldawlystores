"use client";

import { ProductCard } from "./product-card";
import type { ProductWithDetails } from "@/lib/types/database";
import { useI18n } from "@/components/i18n/locale-provider";

interface ProductGridProps {
  products: ProductWithDetails[];
}

export function ProductGrid({ products }: ProductGridProps) {
  const { messages } = useI18n();

  if (products.length === 0) {
    return (
      <div className="py-16 text-center text-graphite">
        <p className="text-[16px]">{messages.product.noProducts}</p>
        <p className="mt-2 text-[14px]">{messages.product.tryFilters}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
