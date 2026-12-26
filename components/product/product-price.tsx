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
  const priceClass = size === "page" ? "text-[28px] font-extrabold" : "text-[15px] font-extrabold leading-tight";
  const badgeClass =
    size === "page"
      ? "inline-flex min-h-7 items-center justify-center rounded-full bg-retail-red px-3 py-1 text-center text-[13px] font-bold leading-tight text-paper-white"
      : "inline-flex min-h-[22px] items-center justify-center rounded-full bg-retail-red px-2.5 py-0.5 text-center text-[11px] font-bold leading-tight text-paper-white";

  return (
    <div className="space-y-1">
      {discount != null ? (
        <span className={badgeClass}>{t(messages.product.discount, { percent: discount })}</span>
      ) : null}
      <div className="flex flex-wrap items-baseline gap-1.5">
        <span className={`${priceClass} ${savings != null ? "text-retail-red" : "text-retail-ink"}`}>{money(pricePiasters)}</span>
        {savings != null ? (
          <span className="text-[13px] text-retail-muted line-through">{money(compareAtPiasters ?? 0)}</span>
        ) : null}
      </div>
      {savings != null ? (
        <p className={`font-bold text-retail-red ${size === "page" ? "text-[13px]" : "text-[12px]"}`}>
          {t(messages.product.saves, { amount: money(savings) })}
        </p>
      ) : null}
    </div>
  );
}
