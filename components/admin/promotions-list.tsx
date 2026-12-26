"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { DeletePromotionForm } from "@/components/admin/catalog-forms";
import {
  AdminEmpty,
  AdminList,
  AdminListCell,
  AdminListRow,
  StatusPill,
  adminFilterChipClass,
} from "@/components/admin/admin-ui";
import type { AdminPromotionRow } from "@/lib/admin/queries";
import {
  filterPromotionsByStatus,
  promotionStatusLabel,
  type PromotionListFilter,
} from "@/lib/admin/promotion-status";
import { useI18n } from "@/components/i18n/locale-provider";

const promotionColumns = "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_auto_auto]";

export function PromotionsList({ promotions }: { promotions: AdminPromotionRow[] }) {
  const { messages, money } = useI18n();
  const FILTERS: Array<{ id: PromotionListFilter; label: string }> = [
    { id: "all", label: messages.common.all },
    { id: "active", label: messages.admin.active },
    { id: "disabled", label: messages.admin.disabled },
    { id: "expired", label: messages.admin.expired },
  ];
  const [filter, setFilter] = useState<PromotionListFilter>("all");
  const statusText = (label: string) =>
    label === "نشط"
      ? messages.admin.active
      : label === "معطّل"
        ? messages.admin.disabled
        : label === "منتهٍ"
          ? messages.admin.expired
          : messages.admin.completed;
  const rows = useMemo(() => filterPromotionsByStatus(promotions, filter), [filter, promotions]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={adminFilterChipClass(filter === item.id)}
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <AdminEmpty>{messages.admin.noPromotionsStatus}</AdminEmpty>
      ) : (
        <AdminList
          columns={[messages.admin.code, messages.admin.discount, messages.admin.minOrderShort, messages.admin.usage, messages.admin.status, messages.admin.action]}
          gridClass={promotionColumns}
        >
          {rows.map((promotion) => (
            <AdminListRow key={promotion.id} gridClass={promotionColumns}>
              <AdminListCell label={messages.admin.code}>
                <span className="font-mono text-carbon-ink" dir="ltr">
                  {promotion.code}
                </span>
              </AdminListCell>
              <AdminListCell label={messages.admin.discount}>
                <span className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex rounded-full border border-ash-border bg-fog px-2 py-0.5 text-[12px] text-pewter">
                    {promotion.discount_type === "percentage" ? messages.admin.percentage : messages.admin.fixed}
                  </span>
                  <span className="text-carbon-ink">
                    {promotion.discount_type === "percentage"
                      ? `${promotion.discount_value}%`
                      : money(promotion.discount_value)}
                  </span>
                </span>
              </AdminListCell>
              <AdminListCell label={messages.admin.minOrderShort}>
                {promotion.min_order_piasters === 0 ? "—" : money(promotion.min_order_piasters)}
              </AdminListCell>
              <AdminListCell label={messages.admin.usage}>
                {promotion.used_count} / {promotion.max_uses ?? messages.admin.noLimit}
              </AdminListCell>
              <AdminListCell label={messages.admin.status}>
                <StatusPill>{statusText(promotionStatusLabel(promotion))}</StatusPill>
              </AdminListCell>
              <AdminListCell label={messages.admin.action}>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/promotions?edit=${promotion.id}`}
                    className="inline-flex h-10 items-center font-bold tracking-[0.038em] text-carbon-ink underline-offset-2 hover:underline"
                  >
                    {messages.admin.edit}
                  </Link>
                  <DeletePromotionForm id={promotion.id} />
                </div>
              </AdminListCell>
            </AdminListRow>
          ))}
        </AdminList>
      )}
    </div>
  );
}
