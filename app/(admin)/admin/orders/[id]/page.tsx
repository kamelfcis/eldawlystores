import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AdminEmpty,
  AdminList,
  AdminListCell,
  AdminListRow,
  AdminPage,
  StatusPill,
  formatAdminTime,
} from "@/components/admin/admin-ui";
import { AdminError } from "@/components/admin/admin-error";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { customerTelHref, customerWhatsAppHref } from "@/lib/orders/customer-contact";
import { formatOrderReceipt } from "@/lib/orders/receipt";
import { allowedOrderStatuses, getAdminOrder, type AdminOrderDetail, type AdminOrderHistoryEntry } from "@/lib/orders";
import { formatMoney } from "@/lib/money";
import type { OrderStatus } from "@/lib/types/database";
import { getI18n } from "@/lib/i18n/server";
import { interpolate, type Messages } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/i18n/config";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.admin.order };
}

const statusColors: Record<OrderStatus, string> = {
  pending: "#c47b12",
  confirmed: "#1d4e89",
  shipped: "#0f6e6b",
  delivered: "#5c4d8a",
  cancelled: "#cc2e39",
  rejected: "#cc2e39",
};

const itemColumns = "lg:grid-cols-[2fr_1fr_0.7fr_1fr_1fr]";

const contactLinkClass =
  "inline-flex min-h-10 items-center font-bold tracking-[0.038em] text-carbon-ink underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-carbon-ink";

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { locale, messages } = await getI18n();
  const { order, error } = await getAdminOrder(id);
  if (!order && !error) notFound();

  return (
    <AdminPage
      title={
        order ? (
          <span className="font-mono" dir="ltr">
            {order.orderNumber}
          </span>
        ) : (
          messages.admin.order
        )
      }
      accentColor={order ? statusColors[order.status] : undefined}
      breadcrumb={
        order ? (
          <nav className="text-[14px] text-graphite" aria-label={messages.pages.breadcrumb}>
            <Link
              href="/admin/orders"
              className="text-carbon-ink underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-carbon-ink"
            >
              {messages.admin.orders}
            </Link>
            <span> · </span>
            <span className="font-mono text-carbon-ink" dir="ltr">
              {order.orderNumber}
            </span>
          </nav>
        ) : null
      }
      meta={
        order ? (
          <div className="flex flex-wrap items-baseline gap-2">
            <p className="text-[14px] text-graphite">
              {formatAdminTime(order.createdAt, locale)} · {interpolate(messages.admin.itemsCount, { count: order.items.length })}
            </p>
            <p className="text-[16px] font-bold text-carbon-ink">{formatMoney(order.totalPiasters, locale)}</p>
          </div>
        ) : null
      }
      action={
        <div className="flex flex-wrap items-center gap-2">
          {order ? <StatusPill color={statusColors[order.status]}>{messages.status[order.status]}</StatusPill> : null}
          <Link
            href="/admin/orders"
            className="inline-flex h-10 items-center rounded-[4px] border border-carbon-ink px-3 text-[14px] font-bold tracking-[0.038em] text-carbon-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-carbon-ink"
          >
            {messages.admin.backToOrders}
          </Link>
        </div>
      }
    >
      <AdminError message={error} />
      {!order ? (
        <AdminEmpty>{messages.admin.orderLoadFailed}</AdminEmpty>
      ) : (
        <>
          <div>
            <OrderStatusForm
              orderId={order.id}
              status={order.status}
              allowedStatuses={allowedOrderStatuses(order.status)}
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <ItemsCard order={order} locale={locale} messages={messages} />
            <aside className="rounded-[8px] border border-mist bg-paper-white p-4 text-[14px]">
              <CustomerBlock order={order} locale={locale} messages={messages} />
              <ShippingBlock lines={order.addressLines} messages={messages} />
              <HistoryBlock entries={order.history} locale={locale} messages={messages} />
            </aside>
          </div>
        </>
      )}
    </AdminPage>
  );
}

function ItemsCard({ order, locale, messages }: { order: AdminOrderDetail; locale: Locale; messages: Messages }) {
  return (
    <section className="rounded-[8px] border border-mist bg-paper-white p-4">
      <h2 className="text-[14px] font-bold tracking-[0.038em]">{messages.admin.items}</h2>
      {order.items.length === 0 ? (
        <p className="mt-3 text-[14px] text-graphite">{messages.admin.noItemsOrder}</p>
      ) : (
        <div className="mt-3">
          <AdminList columns={[messages.admin.product, "SKU", messages.admin.quantity, messages.admin.unitPrice, messages.admin.total]} gridClass={itemColumns} flush>
            {order.items.map((item) => {
              const sku = item.sku.trim() || "—";
              const lineTotal = item.quantity * item.unitPricePiasters;
              return (
                <AdminListRow key={item.id} gridClass={itemColumns}>
                  <AdminListCell label={messages.admin.product}>
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative size-[72px] shrink-0 overflow-hidden rounded-[8px] bg-fog outline outline-1 outline-offset-[-1px] outline-mist">
                        <Image
                          src={item.imageUrl}
                          alt=""
                          fill
                          className="object-contain p-1"
                          sizes="72px"
                        />
                      </div>
                      <p className="min-w-0 break-words text-carbon-ink">{item.productName}</p>
                    </div>
                  </AdminListCell>
                  <AdminListCell label="SKU">
                    <p className="break-all font-mono text-graphite" dir="ltr">
                      {sku}
                    </p>
                  </AdminListCell>
                  <AdminListCell label={messages.admin.quantity}>
                    <p className="text-carbon-ink">{item.quantity}</p>
                  </AdminListCell>
                  <AdminListCell label={messages.admin.unitPrice}>
                    <p className="text-carbon-ink">{formatMoney(item.unitPricePiasters, locale)}</p>
                  </AdminListCell>
                  <AdminListCell label={messages.admin.total}>
                    <p className="text-carbon-ink">{formatMoney(lineTotal, locale)}</p>
                  </AdminListCell>
                </AdminListRow>
              );
            })}
          </AdminList>
        </div>
      )}
      <div className="mt-4 space-y-2 border-t border-mist pt-4 text-[14px]">
        <div className="flex justify-between gap-3 text-graphite">
          <p>{messages.admin.subtotal}</p>
          <p>{formatMoney(order.subtotalPiasters, locale)}</p>
        </div>
        <div className="flex justify-between gap-3 text-graphite">
          <p>{messages.admin.shipping}</p>
          <p>{formatMoney(order.shippingPiasters, locale)}</p>
        </div>
        <div className="flex justify-between gap-3 text-graphite">
          <p>{messages.admin.discount}</p>
          <p>{formatMoney(order.discountPiasters, locale)}</p>
        </div>
        <div className="flex justify-between gap-3 text-[16px] font-bold text-carbon-ink">
          <p>{messages.admin.total}</p>
          <p>{formatMoney(order.totalPiasters, locale)}</p>
        </div>
      </div>
    </section>
  );
}

function CustomerBlock({ order, locale, messages }: { order: AdminOrderDetail; locale: Locale; messages: Messages }) {
  const telHref = customerTelHref(order.customerPhone);
  const baseWhatsApp = customerWhatsAppHref(order.customerPhone);
  const receipt = formatOrderReceipt({
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    shippingAddress: order.shippingAddress,
    paymentMethod: order.paymentMethod,
    status: order.status,
    subtotalFormatted: formatMoney(order.subtotalPiasters, locale),
    shippingFormatted: formatMoney(order.shippingPiasters, locale),
    discountFormatted: formatMoney(order.discountPiasters, locale),
    totalFormatted: formatMoney(order.totalPiasters, locale),
    lines: order.items.map((item) => ({
      productName: item.productName,
      sku: item.sku,
      quantity: item.quantity,
      lineTotalFormatted: formatMoney(item.unitPricePiasters * item.quantity, locale),
    })),
  }, { locale });
  const whatsappHref = baseWhatsApp ? `${baseWhatsApp}?text=${encodeURIComponent(receipt)}` : null;
  const email = order.customerEmail.trim();

  return (
    <div>
      <h2 className="text-[14px] font-bold tracking-[0.038em]">{messages.admin.customer}</h2>
      <div className="mt-3 space-y-2">
        <p className="text-carbon-ink">{order.customerName}</p>
        {telHref ? (
          <p>
            <a href={telHref} className={contactLinkClass} dir="ltr">
              {order.customerPhone}
            </a>
          </p>
        ) : order.customerPhone.trim() ? (
          <p className="text-carbon-ink" dir="ltr">
            {order.customerPhone}
          </p>
        ) : null}
        {whatsappHref ? (
          <p>
            <a href={whatsappHref} className={contactLinkClass} target="_blank" rel="noopener noreferrer">
              {messages.admin.whatsapp}
            </a>
          </p>
        ) : null}
        {email ? (
          <p className="break-all">
            <a href={`mailto:${email}`} className={`${contactLinkClass} break-all`}>
              {email}
            </a>
          </p>
        ) : null}
      </div>
    </div>
  );
}

function ShippingBlock({ lines, messages }: { lines: string[]; messages: Messages }) {
  return (
    <div className="mt-4 border-t border-mist pt-4">
      <h2 className="text-[14px] font-bold tracking-[0.038em]">{messages.admin.shipping}</h2>
      <div className="mt-3">
        {lines.length === 0 ? (
          <p className="text-graphite">{messages.admin.noAddress}</p>
        ) : (
          <ul className="space-y-1" role="list">
            {lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function HistoryBlock({
  entries,
  locale,
  messages,
}: {
  entries: AdminOrderHistoryEntry[];
  locale: Locale;
  messages: Messages;
}) {
  return (
    <div className="mt-4 border-t border-mist pt-4">
      <h2 className="text-[14px] font-bold tracking-[0.038em]">{messages.admin.statusHistory}</h2>
      {entries.length === 0 ? (
        <p className="mt-3 text-[14px] text-graphite">{messages.admin.noHistory}</p>
      ) : (
        <ol className="relative mt-3 space-y-4 border-s border-mist ps-4" role="list">
          {entries.map((entry) => (
            <li key={entry.id} className="relative">
              <span
                aria-hidden
                className="absolute -start-[21px] top-1.5 size-2.5 rounded-full"
                style={{ backgroundColor: statusColors[entry.status] }}
              />
              <StatusPill color={statusColors[entry.status]}>{messages.status[entry.status]}</StatusPill>
              <p className="mt-1 text-graphite">{formatAdminTime(entry.createdAt, locale)}</p>
              {entry.note ? <p className="mt-1">{entry.note}</p> : null}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
