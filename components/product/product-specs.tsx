"use client";

import type { ProductSpec } from "@/lib/catalog/product-specs";
import { localizeSpecs } from "@/lib/catalog/locale";
import { useI18n } from "@/components/i18n/locale-provider";

export function ProductSpecs({ specs }: { specs: ProductSpec[] }) {
  const { locale, messages } = useI18n();
  const localized = localizeSpecs(specs, locale);
  if (localized.length === 0) return null;

  return (
    <details className="border-s-[2px] border-s-category-teal bg-paper-white ps-4" open={localized.length <= 8}>
      <summary className="cursor-pointer text-[14px] font-bold tracking-[0.038em] text-retail-ink">{messages.product.specs}</summary>
      <dl className="mt-3 divide-y divide-retail-line">
        {localized.map((spec, index) => (
          <div key={`${spec.label}-${index}`} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-3 py-2 text-[14px]">
            <dt className="min-w-0 text-retail-muted">{spec.label}</dt>
            <dd className="min-w-0 text-retail-ink">{spec.value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
