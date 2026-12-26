"use client";

import type { OrderStatus } from "@/lib/types/database";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/components/i18n/locale-provider";

export function OrderStatusChip({ status, className }: { status: OrderStatus; className?: string }) {
  const { messages } = useI18n();
  return (
    <span
      className={cn(
        "inline-flex min-h-6 items-center rounded-full border border-retail-line bg-fog px-2.5 text-[12px] font-bold text-retail-ink",
        className
      )}
    >
      {messages.status[status]}
    </span>
  );
}
