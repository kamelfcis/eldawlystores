import Link from "next/link";
import { MessageCircle } from "lucide-react";
import {
  AdminEmpty,
  AdminList,
  AdminListCell,
  AdminListRow,
  AdminPage,
  adminFilterChipClass,
  formatAdminTime,
} from "@/components/admin/admin-ui";
import { AdminError } from "@/components/admin/admin-error";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { customerTelHref, customerWhatsAppHref } from "@/lib/orders/customer-contact";
import { ORDER_STATUSES, allowedOrderStatuses, listAdminOrders } from "@/lib/orders";
import { getI18n } from "@/lib/i18n/server";
import { interpolate } from "@/lib/i18n/messages";
import type { OrderStatus } from "@/lib/types/database";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.admin.manageOrders };
}

const statusColors: Record<OrderStatus, string> = {
  pending: "#c47b12",
  confirmed: "#1d4e89",
  shipped: "#0f6e6b",
  delivered: "#5c4d8a",
  cancelled: "#cc2e39",
  rejected: "#cc2e39",
};

const terminalStatuses = new Set<OrderStatus>(["delivered", "cancelled", "rejected"]);

const orderColumns =
  "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.5fr)]";

function isStatus(value: string | undefined): value is OrderStatus {
  return ORDER_STATUSES.includes(value as OrderStatus);
}

function orderRowEdgeColor(status: OrderStatus): string {
  return terminalStatuses.has(status) ? "#e0e0e0" : statusColors[status];
}

function ordersHref(params: { status?: OrderStatus; q?: string }) {
  const sp = new URLSearchParams();
  if (params.status) sp.set("status", params.status);
  if (params.q) sp.set("q", params.q);
  const qs = sp.toString();
  return qs ? `/admin/orders?${qs}` : "/admin/orders";
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const [{ locale, messages }, params] = await Promise.all([getI18n(), searchParams]);
  const status = isStatus(params.status) ? params.status : undefined;
  const q = params.q?.trim() ?? "";
  const { orders, error } = await listAdminOrders({
    status,
    q: q || undefined,
  });
  const countLocale = locale === "en" ? "en-GB" : "ar-EG";

  return (
    <AdminPage
      title={messages.admin.orders}
      meta={
        <p className="text-[14px] text-graphite">
          {interpolate(messages.admin.orderCount, { count: orders.length.toLocaleString(countLocale) })}
          {status ? ` · ${messages.status[status]}` : ""}
          {q ? ` · "${q}"` : ""}
        </p>
      }
      action={
        <Button asChild variant="outline">
          <a href="/api/admin/export?resource=orders">{messages.admin.exportExcel}</a>
        </Button>
      }
    >
      <AdminError message={error} />
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link href={ordersHref({ q: q || undefined })} className={adminFilterChipClass(!status)}>
            {messages.common.all}
          </Link>
          {ORDER_STATUSES.map((value) => (
            <Link
              key={value}
              href={ordersHref({ status: value, q: q || undefined })}
              className={adminFilterChipClass(status === value)}
            >
              {messages.status[value]}
            </Link>
          ))}
        </div>
        <form method="get" action="/admin/orders" className="flex flex-wrap items-center gap-2">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <label className="sr-only" htmlFor="admin-order-q">
            {messages.admin.searchOrderNumber}
          </label>
          <input
            id="admin-order-q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder={messages.admin.searchOrderNumber}
            dir="ltr"
            className="h-10 min-w-[12rem] flex-1 rounded-[4px] border border-mist bg-paper-white px-3 text-[14px] text-carbon-ink tabular-nums focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-carbon-ink sm:max-w-xs"
          />
          <Button type="submit" variant="outline" size="sm">
            {messages.common.search}
          </Button>
        </form>
      </div>
      {orders.length === 0 ? (
        <AdminEmpty>{status || q ? messages.admin.noOrdersStatus : messages.admin.noOrders}</AdminEmpty>
      ) : (
        <AdminList
          columns={[
            messages.admin.orderNumber,
            messages.admin.customer,
            messages.admin.phone,
            messages.admin.total,
            messages.admin.date,
            messages.admin.status,
          ]}
          gridClass={orderColumns}
        >
          {orders.map((order) => {
            const telHref = customerTelHref(order.customerPhone);
            const whatsappHref = customerWhatsAppHref(order.customerPhone);

            return (
              <AdminListRow
                key={order.id}
                gridClass={orderColumns}
                className="border-s-[2px]"
                style={{ borderColor: orderRowEdgeColor(order.status) }}
              >
                <AdminListCell label={messages.admin.orderNumber}>
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="font-mono font-bold text-carbon-ink underline-offset-2 hover:underline tabular-nums"
                    dir="ltr"
                  >
                    {order.orderNumber}
                  </Link>
                </AdminListCell>
                <AdminListCell label={messages.admin.customer}>
                  <span className="text-[14px] text-carbon-ink">{order.customerName}</span>
                </AdminListCell>
                <AdminListCell label={messages.admin.phone}>
                  <div className="flex flex-wrap items-center gap-2">
                    {telHref ? (
                      <a
                        href={telHref}
                        dir="ltr"
                        className="inline-flex min-h-10 items-center text-graphite underline-offset-2 hover:underline tabular-nums"
                      >
                        {order.customerPhone}
                      </a>
                    ) : (
                      <span className="text-graphite tabular-nums" dir="ltr">
                        {order.customerPhone}
                      </span>
                    )}
                    {whatsappHref ? (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={messages.admin.whatsapp}
                        className="inline-flex min-h-10 items-center text-carbon-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-carbon-ink"
                      >
                        <MessageCircle size={14} aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </AdminListCell>
                <AdminListCell label={messages.admin.total}>
                  <span className="text-[14px] text-carbon-ink tabular-nums" dir="ltr">
                    {formatMoney(order.totalPiasters, locale)}
                  </span>
                </AdminListCell>
                <AdminListCell label={messages.admin.date}>
                  <span className="text-graphite tabular-nums" dir="ltr">
                    {formatAdminTime(order.createdAt, locale)}
                  </span>
                </AdminListCell>
                <AdminListCell label={messages.admin.status}>
                  <OrderStatusForm
                    orderId={order.id}
                    status={order.status}
                    allowedStatuses={allowedOrderStatuses(order.status)}
                    size="compact"
                  />
                </AdminListCell>
              </AdminListRow>
            );
          })}
        </AdminList>
      )}
    </AdminPage>
  );
}