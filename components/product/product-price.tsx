"use client";

import { useI18n } from "@/components/i18n/locale-provider";

export function savingsPiasters(pricePiasters: number, compareAtPiasters: number | null): number | null {
  if (compareAtPiasters == null || compareAtPiasters <= pricePiasters) return null;
  return compareAtPiasters - pricePiasters;
}

export function discountPercent(pricePiasters: number, compareAtPiasters: number | null): number | null {
  if (compareAtPiasters == null || compareAtPiasters <= pricePiasters) return null;
  return Math.round((1 - pricePiasters / compareAtPiasters) * 100);
}

export function ProductPrice({
  pricePiasters,
  compareAtPiasters,
  size = "card",
}: {
  pricePiasters: number;
  compareAtPiasters: number | null;
  size?: "card" | "page";
}) {
  const { messages, money, t } = useI18n();
  const savings = savingsPiasters(pricePiasters, compareAtPiasters);
  const discount = discountPercent(pricePiasters, compareAtPiasters);
  const priceClass = size === "page" ? "text-[28px] font-extrabold" : "text-[16px] font-extrabold";

  return (
    <div className="space-y-1">
      {discount != null ? (
        <span className="inline-flex rounded-full bg-retail-red px-2 py-1 text-[12px] font-bold leading-none text-paper-white">
          {t(messages.product.discount, { percent: discount })}
        </span>
      ) : null}
      <div className="flex flex-wrap items-baseline gap-2">
        <span className={`${priceClass} ${savings != null ? "text-retail-red" : "text-retail-ink"}`}>{money(pricePiasters)}</span>
        {savings != null ? (
          <span className="text-[14px] text-retail-muted line-through">{money(compareAtPiasters ?? 0)}</span>
        ) : null}
      </div>
      {savings != null ? <p className="text-[13px] font-bold text-retail-red">{t(messages.product.saves, { amount: money(savings) })}</p> : null}
    </div>
  );
}
