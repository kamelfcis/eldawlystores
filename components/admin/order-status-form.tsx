"use client";

import { useActionState, useState } from "react";
import { saveAdminOrderStatus } from "@/lib/admin/actions";
import { allowedOrderStatuses } from "@/lib/orders/transitions";
import type { OrderStatus } from "@/lib/types/database";
import { LoadingButton } from "@/components/loading/loading-button";
import { useFormToast } from "@/lib/feedback/use-form-toast";
import { initialFormState, selectClass } from "./form-bits";
import { useI18n } from "@/components/i18n/locale-provider";

export function OrderStatusForm({
  orderId,
  status,
  allowedStatuses,
}: {
  orderId: string;
  status: OrderStatus;
  allowedStatuses?: OrderStatus[];
}) {
  const { messages } = useI18n();
  const [state, action] = useActionState(saveAdminOrderStatus, initialFormState);
  useFormToast(state, messages.admin.statusUpdated);
  const options = allowedStatuses ?? allowedOrderStatuses(status);
  const terminal = options.length <= 1;
  const [selected, setSelected] = useState(status);
  const unchanged = selected === status;

  return (
    <form action={action} className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <input type="hidden" name="orderId" value={orderId} />
      <select
        name="status"
        value={selected}
        onChange={(event) => setSelected(event.target.value as OrderStatus)}
        disabled={terminal}
        className={`${selectClass} h-10 w-full sm:w-auto disabled:opacity-50`}
        aria-label={messages.admin.orderStatus}
      >
        {options.map((value) => (
          <option key={value} value={value}>
            {messages.status[value]}
          </option>
        ))}
      </select>
      <LoadingButton type="submit" pendingLabel={messages.common.saving} disabled={terminal || unchanged}>
        {messages.admin.save}
      </LoadingButton>
      {terminal ? <p className="text-[14px] text-graphite">{messages.admin.cannotChangeStatus}</p> : null}
    </form>
  );
}

