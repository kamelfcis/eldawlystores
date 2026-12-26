import { formatMoney } from "@/lib/money";
import type { OrderEmailAddress, OrderEmailData, OrderEmailLine } from "@/lib/email";
import type { Locale } from "@/lib/i18n/config";
import { getMessages, interpolate } from "@/lib/i18n/messages";
import { governorateLabel } from "@/lib/i18n/governorates";

function paymentLabel(method: string | undefined, locale: Locale): string {
  if (!method || method === "cod") return getMessages(locale).order.cod;
  return method;
}

function statusLabel(status: string | undefined, locale: Locale): string {
  const messages = getMessages(locale);
  if (!status) return messages.status.pending;
  return messages.status[status as keyof typeof messages.status] ?? status;
}

export function formatReceiptAddress(address: OrderEmailAddress | undefined, locale: Locale = "ar"): string {
  if (!address) return "";
  const messages = getMessages(locale);
  const parts = [
    address.governorate ? governorateLabel(address.governorate, locale) : "",
    address.city,
    address.street,
  ]
    .map((part) => part?.trim() ?? "")
    .filter((part) => part.length > 0);
  const building = address.building?.trim() ?? "";
  const floor = address.floor?.trim() ?? "";
  if (building) parts.push(interpolate(messages.receipt.building, { value: building }));
  if (floor) parts.push(interpolate(messages.receipt.floor, { value: floor }));
  return parts.join(locale === "en" ? ", " : "، ");
}

function lineText(line: OrderEmailLine): string {
  const sku = line.sku?.trim() ? ` (${line.sku.trim()})` : "";
  return `• ${line.productName}${sku} × ${line.quantity} = ${line.lineTotalFormatted}`;
}

export function formatOrderReceipt(
  data: OrderEmailData,
  options?: { heading?: string; locale?: Locale }
): string {
  const locale = options?.locale ?? "ar";
  const messages = getMessages(locale);
  const heading = options?.heading?.trim() || messages.receipt.heading;
  const address = formatReceiptAddress(data.shippingAddress, locale);
  const lines = (data.lines ?? []).map(lineText);
  const governorate = data.shippingAddress?.governorate?.trim()
    ? governorateLabel(data.shippingAddress.governorate.trim(), locale)
    : "";
  return [
    heading,
    "────────────",
    `${messages.receipt.orderNumber}: ${data.orderNumber}`,
    `${messages.receipt.status}: ${statusLabel(data.status, locale)}`,
    "",
    messages.receipt.customer,
    `${messages.receipt.name}: ${data.customerName}`,
    data.customerPhone?.trim() ? `${messages.receipt.phone}: ${data.customerPhone.trim()}` : "",
    data.customerEmail.trim() ? `${messages.receipt.email}: ${data.customerEmail.trim()}` : "",
    "",
    messages.receipt.shippingAddress,
    address || messages.receipt.incomplete,
    governorate ? `${messages.receipt.governorate}: ${governorate}` : "",
    data.shippingFormatted ? `${messages.receipt.shippingPrice}: ${data.shippingFormatted}` : "",
    "",
    messages.receipt.products,
    ...(lines.length > 0 ? lines : [messages.receipt.noItems]),
    "",
    data.subtotalFormatted ? `${messages.receipt.subtotal}: ${data.subtotalFormatted}` : "",
    data.discountFormatted ? `${messages.receipt.discount}: ${data.discountFormatted}` : "",
    data.shippingFormatted ? `${messages.receipt.shipping}: ${data.shippingFormatted}` : "",
    `${messages.receipt.total}: ${data.totalFormatted}`,
    `${messages.receipt.payment}: ${paymentLabel(data.paymentMethod, locale)}`,
    "────────────",
    "Doly Stores",
  ]
    .filter((part, index, all) => part.length > 0 || (index > 0 && all[index - 1] !== ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function receiptFromGuestOrder(
  order: {
    order_number: string;
    status: string;
    customer_name: string;
    customer_email?: string;
    customer_phone?: string;
    payment_method?: string;
    shipping_address?: OrderEmailAddress;
    subtotal_piasters: number;
    shipping_piasters: number;
    discount_piasters: number;
    total_piasters: number;
    order_items: { product_name: string; variant_sku: string; unit_price_piasters: number; quantity: number }[];
  },
  locale: Locale = "ar"
): OrderEmailData {
  return {
    orderNumber: order.order_number,
    customerName: order.customer_name,
    customerEmail: order.customer_email ?? "",
    customerPhone: order.customer_phone,
    shippingAddress: order.shipping_address,
    paymentMethod: order.payment_method ?? "cod",
    status: order.status,
    subtotalFormatted: formatMoney(order.subtotal_piasters, locale),
    shippingFormatted: formatMoney(order.shipping_piasters, locale),
    discountFormatted: formatMoney(order.discount_piasters, locale),
    totalFormatted: formatMoney(order.total_piasters, locale),
    lines: order.order_items.map((item) => ({
      productName: item.product_name,
      sku: item.variant_sku,
      quantity: item.quantity,
      unitPriceFormatted: formatMoney(item.unit_price_piasters, locale),
      lineTotalFormatted: formatMoney(item.unit_price_piasters * item.quantity, locale),
    })),
  };
}
