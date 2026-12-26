import Link from "next/link";
import {
  BadgePercent,
  Banknote,
  ClipboardList,
  House,
  Layers,
  Package,
  Receipt,
  Settings,
  ShoppingBag,
  Tag,
  TriangleAlert,
  Truck,
} from "lucide-react";
import { DashboardCharts } from "@/components/admin/dashboard-charts";
import { DashboardMetricCard } from "@/components/admin/dashboard-metric-card";
import { DashboardRefresh } from "@/components/admin/dashboard-refresh";
import { DashboardShortcuts, type DashboardShortcut } from "@/components/admin/dashboard-shortcuts";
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
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  const count = (n: number) => n.toLocaleString(locale === "en" ? "en-GB" : "ar-EG");

  const shortcuts: DashboardShortcut[] = [
    { href: "/admin/orders", label: messages.admin.orders, icon: ShoppingBag, accent: "blue" },
    { href: "/admin/orders?status=pending", label: messages.status.pending, icon: ClipboardList, accent: "amber" },
    { href: "/admin/products", label: messages.admin.products, icon: Package, accent: "teal" },
    { href: "/admin/categories", label: messages.admin.categories, icon: Layers, accent: "violet" },
    { href: "/admin/brands", label: messages.admin.brands, icon: Tag, accent: "navy" },
    { href: "/admin/promotions", label: messages.admin.promotions, icon: BadgePercent, accent: "ember" },
    { href: "/admin/homepage", label: messages.admin.homepage, icon: House, accent: "blue" },
    { href: "/admin/settings?tab=shipping", label: messages.admin.shippingRates, icon: Truck, accent: "teal" },
    { href: "/admin/settings", label: messages.admin.settings, icon: Settings, accent: "violet" },
  ];

  return (
    <AdminPage title={messages.admin.title} action={<DashboardRefresh />}>
      <AdminError message={error || null} />

      {pendingCount > 0 ? (
        <Card className="overflow-hidden border-category-amber/30 bg-gradient-to-br from-category-amber/[0.08] via-paper-white to-paper-white shadow-[0_8px_24px_rgb(26_33_30/0.06)]">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
            <div className="flex min-w-0 items-start gap-3">
              <span
                className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-[8px] bg-category-amber/15 text-category-amber"
                aria-hidden="true"
              >
                <ClipboardList className="size-5" />
              </span>
              <div>
                <p className="text-[16px] font-bold text-carbon-ink">
                  {messages.admin.pendingOrders}: {count(pendingCount)}
                </p>
                <p className="mt-1 text-[14px] text-graphite">{messages.admin.pendingLead}</p>
              </div>
            </div>
            <Button asChild variant="accent" size="sm" className="rounded-[4px]">
              <Link href="/admin/orders?status=pending">{messages.admin.reviewOrders}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <DashboardShortcuts title={messages.admin.quickActions} items={shortcuts} />

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <DashboardMetricCard
          label={messages.admin.ordersToday}
          value={count(metrics.ordersToday)}
          icon={ShoppingBag}
          accent="blue"
          href="/admin/orders"
        />
        <DashboardMetricCard
          label={messages.status.pending}
          value={count(pendingCount)}
          icon={ClipboardList}
          accent="amber"
          href="/admin/orders?status=pending"
        />
        <DashboardMetricCard
          label={messages.admin.revenue}
          value={money(metrics.revenuePiasters)}
          hint={messages.admin.revenueHint}
          icon={Banknote}
          accent="teal"
        />
        <DashboardMetricCard
          label={messages.admin.averageOrder}
          value={money(metrics.averageOrderPiasters)}
          icon={Receipt}
          accent="violet"
        />
        <DashboardMetricCard
          label={messages.admin.lowStock}
          value={count(metrics.lowStockCount)}
          icon={TriangleAlert}
          accent="ember"
          href="/admin/products"
        />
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

      <section className="overflow-hidden rounded-[8px] border border-mist bg-paper-white shadow-[0_4px_16px_rgb(26_33_30/0.04)]">
        <div className="flex items-center justify-between gap-3 border-b border-mist bg-fog/50 px-4 py-3">
          <h2 className="text-[14px] font-bold tracking-[0.038em] text-carbon-ink">{messages.admin.latestOrders}</h2>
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
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="font-mono font-bold text-carbon-ink underline-offset-2 hover:underline"
                  >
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

      <section className="overflow-hidden rounded-[8px] border border-mist bg-paper-white shadow-[0_4px_16px_rgb(26_33_30/0.04)]">
        <h2 className="border-b border-mist bg-fog/50 px-4 py-3 text-[14px] font-bold tracking-[0.038em] text-carbon-ink">
          {messages.admin.lowStock}
        </h2>
        {metrics.lowStock.length === 0 ? (
          <AdminEmpty>{messages.admin.noLowStock}</AdminEmpty>
        ) : (
          <AdminList columns={[messages.admin.product, messages.admin.sku, messages.admin.stock]} gridClass="lg:grid-cols-3" flush>
            {metrics.lowStock.map((item) => (
              <AdminListRow key={item.id} gridClass="lg:grid-cols-3">
                <AdminListCell label={messages.admin.product}>
                  <Link
                    href={item.productId ? `/admin/products?edit=${item.productId}` : "/admin/products"}
                    className="font-bold text-carbon-ink underline-offset-2 hover:underline"
                  >
                    {localizedText(locale, item.product, item.productEn)}
                  </Link>
                </AdminListCell>
                <AdminListCell label={messages.admin.sku}>
                  <span className="font-mono text-graphite">{item.sku}</span>
                </AdminListCell>
                <AdminListCell label={messages.admin.stock}>
                  <span className="font-semibold text-retail-red">{item.stock}</span>
                </AdminListCell>
              </AdminListRow>
            ))}
          </AdminList>
        )}
      </section>
    </AdminPage>
  );
}