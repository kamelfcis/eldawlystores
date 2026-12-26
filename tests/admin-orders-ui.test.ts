import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { customerTelHref, customerWhatsAppHref } from "@/lib/orders/customer-contact";
import { allowedOrderStatuses, validTransitions } from "@/lib/orders/transitions";

const ordersList = readFileSync("app/(admin)/admin/orders/page.tsx", "utf8");
const orderDetail = readFileSync("app/(admin)/admin/orders/[id]/page.tsx", "utf8");
const statusForm = readFileSync("components/admin/order-status-form.tsx", "utf8");
const ordersLib = readFileSync("lib/orders/index.ts", "utf8");
const customerContact = readFileSync("lib/orders/customer-contact.ts", "utf8");
const adminUi = readFileSync("components/admin/admin-ui.tsx", "utf8");
const settingsPage = readFileSync("app/(admin)/admin/settings/page.tsx", "utf8");
const settingsForms = readFileSync("components/admin/settings-forms.tsx", "utf8");
const storeSettings = readFileSync("lib/store-settings.ts", "utf8");
const publicPolicy = readFileSync("supabase/migrations/20261008071216_settings_storefront_branding_read.sql", "utf8");

describe("admin orders list markup", () => {
  it("has a desktop header aligned with the order columns", () => {
    expect(ordersList).toContain("messages.admin.orderNumber");
    expect(ordersList).toContain("messages.admin.customer");
    expect(ordersList).toContain("messages.admin.phone");
    expect(ordersList).toContain("messages.admin.total");
    expect(ordersList).toContain("messages.admin.date");
    expect(ordersList).toContain("messages.admin.status");
    expect(ordersList).toContain("lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.5fr)]");
    expect(ordersList).toContain("href={`/admin/orders/${order.id}`}");
    expect(ordersList).toContain('dir="ltr"');
    expect(ordersList).toContain("tabular-nums");
    expect(ordersList).toContain("formatMoney(order.totalPiasters, locale)");
    expect(ordersList).toContain("AdminEmpty");
    expect(ordersList).toContain("AdminError");
    expect(ordersList).toContain('variant="outline"');
    expect(ordersList).toContain("adminFilterChipClass");
    expect(adminUi).toContain("min-h-10");
    expect(ordersList).toContain("messages.common.all");
  });

  it("supports order-number search while preserving status filters", () => {
    expect(ordersList).toContain("searchParams: Promise<{ status?: string; q?: string }>");
    expect(ordersList).toContain('name="q"');
    expect(ordersList).toContain("messages.admin.searchOrderNumber");
    expect(ordersList).toContain("listAdminOrders({");
    expect(ordersList).toContain("q: q || undefined");
    expect(ordersLib).toContain('ilike("order_number"');
    expect(ordersLib).toContain("ADMIN_ORDER_SEARCH_MAX");
  });

  it("scan queue: start-edge accents, status toggles cell, contact links, count meta", () => {
    expect(ordersList).toContain("border-s-[2px]");
    expect(ordersList).toContain("customerTelHref");
    expect(ordersList).toContain("customerWhatsAppHref");
    expect(ordersList).toContain("MessageCircle");
    expect(ordersList).toContain("toLocaleString(countLocale)");
    expect(ordersList).toContain("messages.admin.orderCount");
    expect(ordersList).toContain("terminalStatuses");
    expect(ordersList).toContain('size="compact"');
    expect(ordersList).not.toContain("StatusPill");
    expect(adminUi).toContain("className?: string");
    expect(adminUi).toContain("style?: React.CSSProperties");
  });
});

describe("admin order detail markup", () => {
  it("uses separate cards with item columns and a back link", () => {
    expect(orderDetail).toContain("messages.admin.backToOrders");
    expect(orderDetail).toContain('href="/admin/orders"');
    expect(orderDetail).toContain("messages.admin.product");
    expect(orderDetail).toContain("SKU");
    expect(orderDetail).toContain("messages.admin.quantity");
    expect(orderDetail).toContain("messages.admin.unitPrice");
    expect(orderDetail).toContain("messages.admin.total");
    expect(orderDetail).toContain("formatMoney(lineTotal, locale)");
    expect(orderDetail).toContain('dir="ltr"');
    expect(orderDetail).toContain("size-[88px]");
    expect(orderDetail).toContain("OrderStatusForm");
    expect(orderDetail).toContain('size="default"');
    expect(orderDetail).toContain("CustomerCard");
    expect(orderDetail).toContain("ShippingCard");
    expect(orderDetail).toContain("HistoryCard");
    expect(orderDetail).toContain("messages.admin.subtotal");
    expect(orderDetail).toContain("messages.admin.shipping");
    expect(orderDetail).toContain("messages.admin.discount");
    expect(orderDetail).toContain("customerTelHref");
    expect(orderDetail).toContain("customerWhatsAppHref");
    expect(customerContact).toContain("tel:");
    expect(customerContact).toContain("wa.me");
    expect(orderDetail).toContain("messages.admin.statusHistory");
    expect(orderDetail).toContain("border-s border-mist");
    expect(orderDetail).not.toContain("بيانات الطلب");
  });

  it("selects variant_id and maps thumbs in getAdminOrder", () => {
    expect(ordersLib).toContain("variant_id");
    expect(ordersLib).toContain("loadOrderItemImageUrls");
    expect(ordersLib).toContain("PLACEHOLDER_PRODUCT_IMAGE");
  });
});

describe("order status form", () => {
  it("uses segmented submit buttons and useFormToast instead of FormNote", () => {
    expect(statusForm).toContain("h-10");
    expect(statusForm).not.toContain("h-8");
    expect(statusForm).not.toContain("<select");
    expect(statusForm).not.toContain("FormNote");
    expect(statusForm).toContain("useFormToast");
    expect(statusForm).toContain("messages.admin.statusUpdated");
    expect(statusForm).toContain('name="status"');
    expect(statusForm).toContain("aria-pressed");
    expect(statusForm).toContain('variant="outline"');
  });

  it("restricts options to exported transitions and shows terminal help", () => {
    expect(statusForm).toContain("allowedOrderStatuses");
    expect(statusForm).toContain("allowedStatuses");
    expect(statusForm).not.toContain("Object.keys(statusLabels)");
    expect(statusForm).toContain("messages.admin.cannotChangeStatus");
    expect(statusForm).not.toContain("terminal || unchanged");
    expect(ordersList).toContain("allowedOrderStatuses(order.status)");
  });
});

describe("allowedOrderStatuses", () => {
  it("returns current then unique next statuses", () => {
    expect(allowedOrderStatuses("pending")).toEqual(["pending", "confirmed", "cancelled", "rejected"]);
    expect(allowedOrderStatuses("confirmed")).toEqual(["confirmed", "shipped", "cancelled"]);
    expect(allowedOrderStatuses("shipped")).toEqual(["shipped", "delivered", "cancelled"]);
    expect(allowedOrderStatuses("delivered")).toEqual(["delivered"]);
    expect(allowedOrderStatuses("cancelled")).toEqual(["cancelled"]);
    expect(allowedOrderStatuses("rejected")).toEqual(["rejected"]);
    expect(validTransitions.pending).toEqual(["confirmed", "cancelled", "rejected"]);
    expect(validTransitions.delivered).toEqual([]);
  });
});

describe("customerWhatsAppHref", () => {
  it("normalizes Egyptian prefixes and rejects unusable values", () => {
    expect(customerWhatsAppHref("01012345678")).toBe("https://wa.me/201012345678");
    expect(customerWhatsAppHref("+20 1012345678")).toBe("https://wa.me/201012345678");
    expect(customerWhatsAppHref("00201012345678")).toBe("https://wa.me/201012345678");
    expect(customerWhatsAppHref("201012345678")).toBe("https://wa.me/201012345678");
    expect(customerWhatsAppHref("not-a-phone")).toBeNull();
    expect(customerTelHref("01012345678")).toBe("tel:01012345678");
    expect(customerTelHref("ab")).toBeNull();
  });
});

describe("admin notification settings privacy", () => {
  it("keeps the inboxes section on settings and off the storefront reader", () => {
    expect(settingsPage).toContain("messages.admin.orderEmails");
    expect(settingsPage).toContain("?tab=");
    expect(settingsForms).toContain("messages.admin.enabledReceives");
    expect(settingsForms).toContain('role="switch"');
    expect(settingsForms).toContain("messages.admin.enableSending");
    expect(settingsForms).toContain("messages.admin.stopSending");
    expect(settingsForms).toContain("messages.admin.confirmDelete");
    expect(settingsForms).toContain("messages.common.cancel");
    expect(settingsForms).not.toContain("window.confirm");
    expect(settingsForms).not.toContain("alert(");
    expect(storeSettings).not.toContain("admin_notification_emails");
    expect(readFileSync("lib/admin/notification-emails.ts", "utf8")).not.toContain("supabase/server");
    expect(publicPolicy).toContain("whatsapp_number");
    expect(publicPolicy).toContain("storefront_branding");
    expect(publicPolicy).not.toContain("admin_notification_emails");
  });
});

describe("admin shipping filters markup", () => {
  it("keeps count, clear, range-only fields, and AdminList headers", () => {
    expect(settingsForms).toContain("messages.admin.governorateCount");
    expect(settingsForms).toContain("messages.admin.clearFilters");
    expect(settingsForms).toContain("messages.admin.noMatchingGovernorates");
    expect(settingsForms).toContain("columns={[messages.admin.governorate, messages.admin.fees, messages.admin.save]}");
    expect(settingsForms).toContain('band === "range"');
    expect(settingsForms).toContain("filterShippingRates");
    expect(settingsPage).toContain("?tab=");
    expect(settingsPage).toContain('aria-current={tab === item.id ? "page" : undefined}');
  });
});