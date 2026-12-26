import Link from "next/link";
import { Banknote, Receipt, ShoppingBag, TriangleAlert, type LucideIcon } from "lucide-react";
import { DashboardCharts } from "@/components/admin/dashboard-charts";
import { DashboardRefresh } from "@/components/admin/dashboard-refresh";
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
import { formatMoney } from "@/lib/money";
import { ORDER_STATUSES, getAdminDailyTrend, getAdminMetrics, listAdminOrders } from "@/lib/orders";
import { getI18n } from "@/lib/i18n/server";
import { localizedText } from "@/lib/catalog/locale";
import type { OrderStatus } from "@/lib/types/database";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.admin.title };
}

const statusColors: Record<OrderStatus, string> = {
  pending: "#c47b12",
  confirmed: "#1d4e89",
  shipped: "#0f6e6b",
  delivered: "#5c4d8a",
  cancelled: "#cc2e39",
  rejected: "#cc2e39",
};

export default async function AdminDashboardPage() {
  const [{ locale, messages }, metrics, trend, latest] = await Promise.all([
    getI18n(),
    getAdminMetrics(),
    getAdminDailyTrend(),
    listAdminOrders({ limit: 8 }),
  ]);
  const error = [metrics.error, trend.error, latest.error].filter(Boolean).join(" ");
  const pendingCount = metrics.byStatus.pending;
  const money = (piasters: number) => formatMoney(piasters, locale);

  return (
    <AdminPage
      title={messages.admin.title}
      action={<DashboardRefresh />}
    >
      <AdminError message={error || null} />

      {pendingCount > 0 ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-mist bg-paper-white p-4">
          <div>
            <p className="text-[16px] font-bold text-carbon-ink">
              {messages.admin.pendingOrders}: {pendingCount.toLocaleString(locale === "en" ? "en-GB" : "ar-EG")}
            </p>
            <p className="mt-1 text-[14px] text-graphite">{messages.admin.pendingLead}</p>
          </div>
          <Link
            href="/admin/orders?status=pending"
            className="inline-flex h-10 items-center rounded-[4px] bg-carbon-ink px-4 text-[14px] font-bold text-paper-white"
          >
            {messages.admin.reviewOrders}
          </Link>
        </section>
      ) : null}

      <section className="flex flex-wrap gap-2">
        <Link href="/admin/orders" className="inline-flex h-10 items-center rounded-[4px] border border-mist bg-paper-white px-3 text-[14px] font-bold text-carbon-ink hover:bg-fog">
          {messages.admin.orders}
        </Link>
        <Link href="/admin/products" className="inline-flex h-10 items-center rounded-[4px] border border-mist bg-paper-white px-3 text-[14px] font-bold text-carbon-ink hover:bg-fog">
          {messages.admin.addProduct}
        </Link>
        <Link href="/admin/settings?tab=shipping" className="inline-flex h-10 items-center rounded-[4px] border border-mist bg-paper-white px-3 text-[14px] font-bold text-carbon-ink hover:bg-fog">
          {messages.admin.shippingRates}
        </Link>
      </section>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Metric label={messages.admin.ordersToday} value={String(metrics.ordersToday)} icon={ShoppingBag} accent="blue" />
        <Metric label={messages.admin.revenue} value={money(metrics.revenuePiasters)} hint={messages.admin.revenueHint} icon={Banknote} accent="teal" />
        <Metric label={messages.admin.averageOrder} value={money(metrics.averageOrderPiasters)} icon={Receipt} accent="violet" />
        <Metric label={messages.admin.lowStock} value={String(metrics.lowStockCount)} icon={TriangleAlert} accent="ember" />
      </section>

      <DashboardCharts
        days={trend.days}
        statuses={ORDER_STATUSES.map((status) => ({
          status,
          label: messages.status[status],
          count: metrics.byStatus[status],
          color: statusColors[status],
        }))}
      />

      <section className="overflow-hidden rounded-[8px] border border-mist bg-paper-white">
        <div className="flex items-center justify-between gap-3 border-b border-mist px-4 py-3">
          <h2 className="text-[14px] font-bold tracking-[0.038em]">{messages.admin.latestOrders}</h2>
          <Link href="/admin/orders" className="text-[13px] font-bold text-primary hover:underline">
            {messages.admin.orders}
          </Link>
        </div>
        {latest.orders.length === 0 ? (
          <AdminEmpty>{messages.admin.noOrders}</AdminEmpty>
        ) : (
          <AdminList
            columns={[
              messages.admin.orderNumber,
              messages.admin.customer,
              messages.admin.status,
              messages.admin.total,
              messages.admin.date,
            ]}
            gridClass="lg:grid-cols-5"
            flush
          >
            {latest.orders.map((order) => (
              <AdminListRow key={order.id} gridClass="lg:grid-cols-5">
                <AdminListCell label={messages.admin.orderNumber}>
                  <Link href={`/admin/orders/${order.id}`} className="font-mono font-bold text-carbon-ink underline-offset-2 hover:underline">
                    {order.orderNumber}
                  </Link>
                </AdminListCell>
                <AdminListCell label={messages.admin.customer}>
                  <span className="text-carbon-ink">{order.customerName}</span>
                </AdminListCell>
                <AdminListCell label={messages.admin.status}>
                  <StatusPill color={statusColors[order.status]}>{messages.status[order.status]}</StatusPill>
                </AdminListCell>
                <AdminListCell label={messages.admin.total}>
                  <span>{money(order.totalPiasters)}</span>
                </AdminListCell>
                <AdminListCell label={messages.admin.date}>
                  <span className="text-graphite">{formatAdminTime(order.createdAt, locale)}</span>
                </AdminListCell>
              </AdminListRow>
            ))}
          </AdminList>
        )}
      </section>

      <section className="overflow-hidden rounded-[8px] border border-mist bg-paper-white">
        <h2 className="border-b border-mist px-4 py-3 text-[14px] font-bold tracking-[0.038em]">{messages.admin.lowStock}</h2>
        {metrics.lowStock.length === 0 ? (
          <AdminEmpty>{messages.admin.noLowStock}</AdminEmpty>
        ) : (
          <AdminList columns={[messages.admin.product, messages.admin.sku, messages.admin.stock]} gridClass="lg:grid-cols-3" flush>
            {metrics.lowStock.map((item) => (
              <AdminListRow key={item.id} gridClass="lg:grid-cols-3">
                <AdminListCell label={messages.admin.product}>
                  <Link href={item.productId ? `/admin/products?edit=${item.productId}` : "/admin/products"} className="font-bold text-carbon-ink underline-offset-2 hover:underline">
                    {localizedText(locale, item.product, item.productEn)}
                  </Link>
                </AdminListCell>
                <AdminListCell label={messages.admin.sku}>
                  <span className="font-mono text-graphite">{item.sku}</span>
                </AdminListCell>
                <AdminListCell label={messages.admin.stock}>
                  <span className="text-ember-red">{item.stock}</span>
                </AdminListCell>
              </AdminListRow>
            ))}
          </AdminList>
        )}
      </section>
    </AdminPage>
  );
}

const metricAccents = {
  blue: { edge: "border-t-category-blue", icon: "text-category-blue" },
  teal: { edge: "border-t-category-teal", icon: "text-category-teal" },
  violet: { edge: "border-t-category-violet", icon: "text-category-violet" },
  ember: { edge: "border-t-ember-red", icon: "text-ember-red" },
} as const;

function Metric({
  label,
  value,
  hint,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  accent: keyof typeof metricAccents;
}) {
  const tone = metricAccents[accent];
  return (
    <div
      className={`rounded-[8px] border border-mist border-t-2 bg-paper-white p-4 shadow-[0_8px_24px_rgba(26,33,30,0.06)] ${tone.edge}`}
    >
      <div className="flex items-center gap-2">
        <Icon className={`size-4 shrink-0 ${tone.icon}`} aria-hidden="true" />
        <p className="text-[14px] text-graphite">{label}</p>
      </div>
      <p className="mt-2 text-[20px] font-bold tracking-[0.02em] text-carbon-ink">{value}</p>
      {hint ? <p className="mt-1 text-[12px] text-graphite">{hint}</p> : null}
    </div>
  );
}
