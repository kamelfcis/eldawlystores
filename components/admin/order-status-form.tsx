"use client";

import { useActionState } from "react";
import { saveAdminOrderStatus } from "@/lib/admin/actions";
import { allowedOrderStatuses } from "@/lib/orders/transitions";
import type { OrderStatus } from "@/lib/types/database";
import { LoadingButton } from "@/components/loading/loading-button";
import { useFormToast } from "@/lib/feedback/use-form-toast";
import { initialFormState } from "./form-bits";
import { useI18n } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils/cn";

const controlSize = {
  compact: "h-10 min-h-10 px-2.5 text-[12px]",
  default: "h-10 min-h-10 px-3 text-[14px]",
} as const;

export function OrderStatusForm({
  orderId,
  status,
  allowedStatuses,
  size = "compact",
}: {
  orderId: string;
  status: OrderStatus;
  allowedStatuses?: OrderStatus[];
  size?: keyof typeof controlSize;
}) {
  const { messages } = useI18n();
  const [state, action] = useActionState(saveAdminOrderStatus, initialFormState);
  useFormToast(state, messages.admin.statusUpdated);
  const options = allowedStatuses ?? allowedOrderStatuses(status);
  const terminal = options.length <= 1;
  const sizeClass = controlSize[size];

  return (
    <form action={action} className="flex min-w-0 flex-col gap-2">
      <input type="hidden" name="orderId" value={orderId} />
      <div className="flex flex-wrap gap-1" role="group" aria-label={messages.admin.orderStatus}>
        {options.map((value) => {
          const isCurrent = value === status;
          if (isCurrent) {
            return (
              <button
                key={value}
                type="button"
                aria-pressed
                disabled
                className={cn(
                  "inline-flex items-center justify-center rounded-[4px] font-bold tracking-[0.038em] bg-carbon-ink text-paper-white disabled:opacity-100",
                  sizeClass
                )}
              >
                {messages.status[value]}
              </button>
            );
          }
          return (
            <LoadingButton
              key={value}
              type="submit"
              name="status"
              value={value}
              variant="outline"
              size="sm"
              pendingLabel={messages.common.saving}
              className={cn("rounded-[4px] font-bold tracking-[0.038em]", sizeClass)}
            >
              {messages.status[value]}
            </LoadingButton>
          );
        })}
      </div>
      {terminal ? <p className="text-[14px] text-graphite">{messages.admin.cannotChangeStatus}</p> : null}
    </form>
  );
}