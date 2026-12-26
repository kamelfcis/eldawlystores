import { Resend } from "resend";
import { loadAdminNotificationConfig } from "@/lib/admin/notification-emails-server";
import { resolveAdminNotificationEmails } from "@/lib/admin/notification-emails";
import { log, logWarn } from "@/lib/logging";
import { getPublicUrl } from "@/lib/storage";
import { getStorefrontBranding } from "@/lib/store-settings";
import { governorateLabel } from "@/lib/i18n/governorates";

export { parseAdminNotificationEmails } from "@/lib/admin/notification-emails";

export type EmailTemplate =
  | "new-order-admin"
  | "order-confirmed-customer"
  | "order-shipped"
  | "order-delivered"
  | "order-cancelled";

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text: string;
  reply_to: string;
}

const ORDER_REPLY_TO = "sales@eldawlystores.shop";
const RECEIPT_FONT = "Tahoma, 'Segoe UI', sans-serif";
const RECEIPT_TEMPLATES = new Set<EmailTemplate>(["new-order-admin", "order-confirmed-customer"]);
const EMAIL_LOGO_FALLBACK = "https://eldawlystores.vercel.app/branding/eldawly-logo.png";

export type EmailResult =
  | { status: "sent"; id: string }
  | { status: "not-configured" }
  | { status: "skipped"; reason: string }
  | { status: "failed"; error: string };

export interface OrderEmailAddress {
  governorate?: string;
  city?: string;
  street?: string;
  building?: string;
  floor?: string;
}

export interface OrderEmailLine {
  productName: string;
  sku?: string;
  quantity: number;
  unitPriceFormatted?: string;
  lineTotalFormatted: string;
  imageUrl?: string | null;
}

export interface OrderEmailData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress?: OrderEmailAddress;
  paymentMethod?: string;
  subtotalFormatted?: string;
  shippingFormatted?: string;
  discountFormatted?: string;
  totalFormatted: string;
  status?: string;
  lines?: OrderEmailLine[];
  locale?: import("@/lib/i18n/config").Locale;
}

type OrderEmailContent = Omit<OrderEmailData, "customerEmail"> & { customerEmail?: string };

const STATUS_LABELS: Record<string, string> = {
  pending: "قيد الانتظار",
  confirmed: "مؤكد",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "تم الإلغاء",
  rejected: "مرفوض",
};

function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
}

function getResendClient(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isBareObjectKey(value: string): boolean {
  if (value.startsWith("/") || value.startsWith("./") || value.startsWith("../")) return false;
  if (value.includes("\\") || value.includes(":") || /\s/.test(value)) return false;
  return /^[A-Za-z0-9][A-Za-z0-9/_\-.]*$/.test(value);
}

/** Absolute http(s) URLs pass through. Bare keys use getPublicUrl only when that result is https. */
export function resolveEmailImageUrl(stored: string | null | undefined): string | undefined {
  const value = stored?.trim() ?? "";
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  if (!isBareObjectKey(value)) return undefined;
  const publicUrl = getPublicUrl(value);
  if (publicUrl?.startsWith("https://")) return publicUrl;
  return undefined;
}

function httpImageUrl(stored: string | null | undefined): string | undefined {
  const value = stored?.trim() ?? "";
  if (!/^https?:\/\//i.test(value) || isStoreLogoImageUrl(value)) return undefined;
  return value;
}

function isRejectedEmailLogoUrl(value: string): boolean {
  return !/^https?:\/\//i.test(value) || value.includes("doly-wordmark.svg");
}

function isStoreLogoImageUrl(value: string): boolean {
  return value.includes("doly-wordmark.svg") || value.includes("eldawly-logo.png");
}

/** Absolute http(s) branding URLs pass through unless they are the old Doly SVG. */
export function resolveEmailLogoUrl(logoUrl: string | null | undefined): string {
  const value = logoUrl?.trim() ?? "";
  if (!isRejectedEmailLogoUrl(value)) return value;
  return EMAIL_LOGO_FALLBACK;
}

export async function sendEmail(payload: EmailPayload): Promise<EmailResult> {
  if (!isResendConfigured()) {
    logWarn("email.not-configured", { to: payload.to, subject: payload.subject });
    return { status: "not-configured" };
  }

  try {
    const resend = getResendClient()!;
    const result = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL!,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
      replyTo: payload.reply_to,
    });

    if (result.error) {
      logWarn("email.failed", { error: result.error.message });
      return { status: "failed", error: result.error.message };
    }

    log("email.sent", { id: result.data?.id ?? "unknown" });
    return { status: "sent", id: result.data?.id ?? "unknown" };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    logWarn("email.failed", { error: message });
    return { status: "failed", error: message };
  }
}

function lineQuantity(line: OrderEmailLine): number {
  return Number.isFinite(line.quantity) ? Math.trunc(line.quantity) : 0;
}

function emailLocale(data: { locale?: import("@/lib/i18n/config").Locale }) {
  return data.locale === "en" ? "en" : "ar";
}

function paymentLabel(method: string, locale: import("@/lib/i18n/config").Locale = "ar"): string {
  if (method === "cod") return locale === "en" ? "Cash on delivery" : "الدفع عند الاستلام";
  return method;
}

function statusLabel(status: string, locale: import("@/lib/i18n/config").Locale = "ar"): string {
  if (locale === "en") {
    const english: Record<string, string> = {
      pending: "Pending",
      confirmed: "Confirmed",
      shipped: "Shipped",
      delivered: "Delivered",
      cancelled: "Cancelled",
      rejected: "Rejected",
    };
    return english[status] ?? status;
  }
  return STATUS_LABELS[status] ?? status;
}

export function formatShippingAddress(
  address: OrderEmailAddress | undefined,
  locale: import("@/lib/i18n/config").Locale = "ar"
): string {
  if (!address) return "";
  const parts = [
    address.governorate ? governorateLabel(address.governorate, locale) : "",
    address.city,
    address.street,
  ]
    .map((part) => part?.trim() ?? "")
    .filter((part) => part.length > 0);
  const building = address.building?.trim() ?? "";
  const floor = address.floor?.trim() ?? "";
  if (building) parts.push(locale === "en" ? `Building ${building}` : `مبنى ${building}`);
  if (floor) parts.push(locale === "en" ? `Floor ${floor}` : `دور ${floor}`);
  return parts.join(locale === "en" ? ", " : "، ");
}

function renderLineItems(lines: OrderEmailLine[] | undefined, locale: import("@/lib/i18n/config").Locale = "ar"): string {
  if (!lines?.length) return "";
  const qty = locale === "en" ? "Quantity" : "الكمية";
  const items = lines
    .map(
      (line) =>
        `<li>${escapeHtml(line.productName)} — ${qty} ${lineQuantity(line)} — ${escapeHtml(line.lineTotalFormatted)}</li>`
    )
    .join("");
  return `<ul>${items}</ul>`;
}

function renderPlainLines(lines: OrderEmailLine[] | undefined, locale: import("@/lib/i18n/config").Locale = "ar"): string {
  if (!lines?.length) return "";
  const qty = locale === "en" ? "Quantity" : "الكمية";
  return lines
    .map((line) => {
      const parts = [line.productName];
      const sku = line.sku?.trim() ?? "";
      if (sku) parts.push(sku);
      parts.push(`${qty} ${lineQuantity(line)}`);
      if (line.unitPriceFormatted) parts.push(line.unitPriceFormatted);
      parts.push(line.lineTotalFormatted);
      const image = httpImageUrl(line.imageUrl);
      if (image) parts.push(image);
      return parts.join(" — ");
    })
    .join("\n");
}

function spanRow(value: string): string {
  if (!value) return "";
  return `<tr>
    <td colspan="2" valign="top" bgcolor="#ffffff" style="padding:7px 0;font-family:${RECEIPT_FONT};font-size:14px;line-height:1.5;color:#1d1d1f;background-color:#ffffff;">${escapeHtml(value)}</td>
  </tr>`;
}

function detailRow(label: string, value: string): string {
  if (!value) return "";
  return `<tr>
    <td width="128" valign="top" bgcolor="#ffffff" style="width:128px;padding:7px 0;font-family:${RECEIPT_FONT};font-size:13px;line-height:1.5;color:#6e6e73;background-color:#ffffff;">${escapeHtml(label)}</td>
    <td valign="top" bgcolor="#ffffff" style="padding:7px 0;font-family:${RECEIPT_FONT};font-size:14px;line-height:1.5;color:#1d1d1f;background-color:#ffffff;">${escapeHtml(value)}</td>
  </tr>`;
}

function productImageCell(line: OrderEmailLine): string {
  const src = httpImageUrl(line.imageUrl);
  const inner = src
    ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(line.productName)}" width="72" border="0" style="display:block;width:72px;max-width:100%;height:auto;border:0;border-radius:8px;outline:none;text-decoration:none;" />`
    : "";
  return `<td width="18%" align="center" valign="middle" bgcolor="#f5f5f7" style="width:18%;padding:8px;background-color:#f5f5f7;border-bottom:1px solid #d8d8dd;">${inner}</td>`;
}

function productNameCell(line: OrderEmailLine): string {
  const sku = line.sku?.trim() ?? "";
  const skuHtml = sku
    ? `<div style="font-family:${RECEIPT_FONT};font-size:12px;line-height:1.4;color:#6e6e73;padding-top:2px;white-space:normal;word-wrap:break-word;overflow-wrap:anywhere;">${escapeHtml(sku)}</div>`
    : "";
  return `<td width="46%" valign="middle" align="right" bgcolor="#ffffff" style="width:46%;padding:10px 8px;font-family:${RECEIPT_FONT};font-size:13px;line-height:1.5;color:#1d1d1f;background-color:#ffffff;border-bottom:1px solid #d8d8dd;white-space:normal;word-wrap:break-word;overflow-wrap:anywhere;"><div style="font-family:${RECEIPT_FONT};font-size:13px;line-height:1.5;color:#1d1d1f;white-space:normal;word-wrap:break-word;overflow-wrap:anywhere;">${escapeHtml(line.productName)}</div>${skuHtml}</td>`;
}

function productAmountCell(line: OrderEmailLine, locale: import("@/lib/i18n/config").Locale = "ar"): string {
  const quantity = lineQuantity(line);
  const qty = locale === "en" ? "Quantity" : "الكمية";
  const unit = line.unitPriceFormatted?.trim()
    ? `<div style="font-family:${RECEIPT_FONT};font-size:13px;line-height:1.5;color:#1d1d1f;">${escapeHtml(line.unitPriceFormatted.trim())}</div>`
    : "";
  return `<td width="36%" valign="middle" align="right" bgcolor="#ffffff" style="width:36%;padding:10px 8px;font-family:${RECEIPT_FONT};font-size:13px;line-height:1.5;color:#1d1d1f;background-color:#ffffff;border-bottom:1px solid #d8d8dd;"><div style="font-family:${RECEIPT_FONT};font-size:13px;line-height:1.5;color:#1d1d1f;">${qty} ${quantity}</div>${unit}<div style="font-family:${RECEIPT_FONT};font-size:13px;line-height:1.5;font-weight:bold;color:#1d1d1f;">${escapeHtml(line.lineTotalFormatted)}</div></td>`;
}

function renderReceiptLines(lines: OrderEmailLine[] | undefined, locale: import("@/lib/i18n/config").Locale = "ar"): string {
  if (!lines?.length) return "";
  const image = locale === "en" ? "Image" : "صورة";
  const product = locale === "en" ? "Product" : "المنتج";
  const qty = locale === "en" ? "Qty · unit price · total" : "الكمية · سعر الوحدة · الإجمالي";
  const header = `<tr>
    <td width="18%" bgcolor="#f5f5f7" style="width:18%;padding:8px;font-family:${RECEIPT_FONT};font-size:12px;font-weight:bold;color:#1d1d1f;background-color:#f5f5f7;border-bottom:1px solid #d8d8dd;">${image}</td>
    <td width="46%" bgcolor="#f5f5f7" style="width:46%;padding:8px;font-family:${RECEIPT_FONT};font-size:12px;font-weight:bold;color:#1d1d1f;background-color:#f5f5f7;border-bottom:1px solid #d8d8dd;">${product}</td>
    <td width="36%" bgcolor="#f5f5f7" style="width:36%;padding:8px;font-family:${RECEIPT_FONT};font-size:12px;font-weight:bold;color:#1d1d1f;background-color:#f5f5f7;border-bottom:1px solid #d8d8dd;">${qty}</td>
  </tr>`;
  const rows = lines
    .map(
      (line) => `<tr>
        ${productImageCell(line)}
        ${productNameCell(line)}
        ${productAmountCell(line, locale)}
      </tr>`
    )
    .join("");
  return `<tr>
    <td width="100%" style="width:100%;padding:8px 24px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;border-collapse:collapse;table-layout:fixed;background-color:#ffffff;">
        ${header}
        ${rows}
      </table>
    </td>
  </tr>`;
}

function totalRow(label: string, value: string, emphasis: boolean): string {
  if (!value) return "";
  const color = emphasis ? "#1846d1" : "#1d1d1f";
  const weight = emphasis ? "bold" : "normal";
  const bg = emphasis ? "#f5f5f7" : "#ffffff";
  return `<tr>
    <td bgcolor="${bg}" style="padding:7px 0;font-family:${RECEIPT_FONT};font-size:14px;font-weight:${weight};color:${color};background-color:${bg};">${escapeHtml(label)}</td>
    <td align="left" bgcolor="${bg}" style="padding:7px 0;font-family:${RECEIPT_FONT};font-size:14px;font-weight:${weight};color:${color};background-color:${bg};">${escapeHtml(value)}</td>
  </tr>`;
}

function renderReceiptHtml(subject: string, data: OrderEmailContent, logoUrl: string | null | undefined): string {
  const locale = emailLocale(data);
  const address = formatShippingAddress(data.shippingAddress, locale);
  const payment = data.paymentMethod?.trim() ? paymentLabel(data.paymentMethod.trim(), locale) : "";
  const status = data.status?.trim() ? statusLabel(data.status.trim(), locale) : "";
  const logoSrc = escapeHtml(resolveEmailLogoUrl(logoUrl));
  const dir = locale === "en" ? "ltr" : "rtl";
  const hello = locale === "en" ? `Hello ${escapeHtml(data.customerName)},` : `مرحباً ${escapeHtml(data.customerName)}،`;
  const labels = locale === "en"
    ? { name: "Name", email: "Email", phone: "Phone", address: "Address", order: "Order number", payment: "Payment", status: "Status", subtotal: "Subtotal", shipping: "Shipping", discount: "Discount", total: "Order total", thanks: "Thank you for shopping at Doly Stores" }
    : { name: "الاسم", email: "البريد", phone: "الهاتف", address: "العنوان", order: "رقم الطلب", payment: "الدفع", status: "الحالة", subtotal: "المجموع الفرعي", shipping: "الشحن", discount: "الخصم", total: "إجمالي الطلب", thanks: "شكراً لتسوقك من Doly Stores" };
  return `<!DOCTYPE html>
<html lang="${locale}" dir="${dir}">
<body bgcolor="#f5f5f7" style="margin:0;padding:0;background-color:#f5f5f7;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f5f5f7" dir="${dir}" style="width:100%;background-color:#f5f5f7;">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" dir="${dir}" style="width:600px;max-width:600px;background-color:#ffffff;">
          <tr>
            <td width="100%" bgcolor="#1d1d1f" style="width:100%;padding:12px 16px;background-color:#1d1d1f;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#1d1d1f" style="width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;background-color:#1d1d1f;">
                <tr>
                  <td width="32%" align="center" valign="middle" bgcolor="#ffffff" style="width:32%;padding:8px;background-color:#ffffff;border-radius:12px;"><img src="${logoSrc}" alt="EldawlY" width="148" border="0" style="display:block;width:148px;height:auto;max-height:40px;border:0;outline:none;text-decoration:none;" /></td>
                  <td width="34%" valign="middle" align="right" bgcolor="#1d1d1f" style="width:34%;padding:8px 12px;font-family:${RECEIPT_FONT};font-size:22px;line-height:1.3;font-weight:bold;color:#ffffff;background-color:#1d1d1f;"><div style="font-family:${RECEIPT_FONT};font-size:22px;line-height:1.3;font-weight:bold;color:#ffffff;">EldawlY</div></td>
                  <td width="34%" valign="middle" align="right" bgcolor="#1d1d1f" style="width:34%;padding:8px 12px;font-family:${RECEIPT_FONT};font-size:15px;line-height:1.5;color:#ffffff;background-color:#1d1d1f;">${escapeHtml(subject)}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td bgcolor="#1846d1" height="4" style="height:4px;font-size:0;line-height:0;background-color:#1846d1;">&nbsp;</td>
          </tr>
          <tr>
            <td bgcolor="#ffffff" style="padding:20px 24px 0;font-family:${RECEIPT_FONT};font-size:15px;line-height:1.6;color:#1d1d1f;background-color:#ffffff;">${hello}</td>
          </tr>
          <tr>
            <td style="padding:12px 24px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;background-color:#ffffff;">
                ${detailRow(labels.name, data.customerName)}
                ${detailRow(labels.email, data.customerEmail ?? "")}
                ${detailRow(labels.phone, data.customerPhone?.trim() ?? "")}
                ${detailRow(labels.address, address)}
                ${spanRow(`${labels.order}: ${data.orderNumber}`)}
                ${detailRow(labels.payment, payment)}
                ${detailRow(labels.status, status)}
              </table>
            </td>
          </tr>
          ${renderReceiptLines(data.lines, locale)}
          <tr>
            <td style="padding:16px 24px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;background-color:#ffffff;">
                ${totalRow(labels.subtotal, data.subtotalFormatted ?? "", false)}
                ${totalRow(labels.shipping, data.shippingFormatted ?? "", false)}
                ${totalRow(labels.discount, data.discountFormatted ?? "", false)}
                ${totalRow(labels.total, data.totalFormatted, true)}
              </table>
            </td>
          </tr>
          <tr>
            <td bgcolor="#f5f5f7" style="padding:16px 24px 20px;font-family:${RECEIPT_FONT};font-size:13px;line-height:1.6;color:#6e6e73;background-color:#f5f5f7;">${labels.thanks}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function renderReceiptText(subject: string, data: OrderEmailContent): string {
  const locale = emailLocale(data);
  const address = formatShippingAddress(data.shippingAddress, locale);
  const payment = data.paymentMethod?.trim() ? paymentLabel(data.paymentMethod.trim(), locale) : "";
  const status = data.status?.trim() ? statusLabel(data.status.trim(), locale) : "";
  const governorate = data.shippingAddress?.governorate?.trim()
    ? governorateLabel(data.shippingAddress.governorate.trim(), locale)
    : "";
  const labels = locale === "en"
    ? { order: "Order number", status: "Status", customer: "Customer details", name: "Name", phone: "Phone", email: "Email", shippingAddress: "Shipping address", governorate: "Governorate", shippingPrice: "Shipping fee", products: "Products", subtotal: "Subtotal", discount: "Discount", shipping: "Shipping", total: "Total", payment: "Payment", thanks: "Thank you for shopping at Doly Stores" }
    : { order: "رقم الطلب", status: "الحالة", customer: "بيانات العميل", name: "الاسم", phone: "الهاتف", email: "البريد", shippingAddress: "عنوان الشحن", governorate: "المحافظة", shippingPrice: "سعر الشحن", products: "المنتجات", subtotal: "المجموع الفرعي", discount: "الخصم", shipping: "الشحن", total: "الإجمالي", payment: "الدفع", thanks: "شكراً لتسوقك من Doly Stores" };
  return [
    subject,
    "────────────",
    "Doly Stores",
    `${labels.order}: ${data.orderNumber}`,
    status ? `${labels.status}: ${status}` : "",
    "",
    labels.customer,
    `${labels.name}: ${data.customerName}`,
    data.customerPhone?.trim() ? `${labels.phone}: ${data.customerPhone.trim()}` : "",
    data.customerEmail ? `${labels.email}: ${data.customerEmail}` : "",
    "",
    labels.shippingAddress,
    address ? address : "",
    governorate ? `${labels.governorate}: ${governorate}` : "",
    data.shippingFormatted ? `${labels.shippingPrice}: ${data.shippingFormatted}` : "",
    "",
    labels.products,
    renderPlainLines(data.lines, locale),
    "",
    data.subtotalFormatted ? `${labels.subtotal}: ${data.subtotalFormatted}` : "",
    data.discountFormatted ? `${labels.discount}: ${data.discountFormatted}` : "",
    data.shippingFormatted ? `${labels.shipping}: ${data.shippingFormatted}` : "",
    `${labels.total}: ${data.totalFormatted}`,
    payment ? `${labels.payment}: ${payment}` : "",
    "────────────",
    labels.thanks,
  ]
    .filter((part, index, all) => part.length > 0 || (index > 0 && all[index - 1] !== ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function renderNoticeHtml(subject: string, data: OrderEmailContent): string {
  const locale = emailLocale(data);
  const dir = locale === "en" ? "ltr" : "rtl";
  const hello = locale === "en" ? `Hello ${escapeHtml(data.customerName)},` : `مرحباً ${escapeHtml(data.customerName)}،`;
  const order = locale === "en" ? "Order number" : "رقم الطلب";
  const total = locale === "en" ? "Order total" : "إجمالي الطلب";
  const status = locale === "en" ? "Status" : "الحالة";
  const thanks = locale === "en" ? "Thank you for shopping at Doly Stores" : "شكراً لتسوقك من Doly Stores";
  return `<div dir="${dir}" lang="${locale}" style="font-family:${RECEIPT_FONT};">
    <h2>${escapeHtml(subject)}</h2>
    <p>${hello}</p>
    <p>${order}: ${escapeHtml(data.orderNumber)}</p>
    ${renderLineItems(data.lines, locale)}
    <p>${total}: ${escapeHtml(data.totalFormatted)}</p>
    ${data.status ? `<p>${status}: ${escapeHtml(data.status)}</p>` : ""}
    <p>${thanks}</p>
  </div>`;
}

function renderNoticeText(subject: string, data: OrderEmailContent): string {
  const locale = emailLocale(data);
  const plainLines = renderPlainLines(data.lines, locale);
  const hello = locale === "en" ? `Hello ${data.customerName},` : `مرحباً ${data.customerName}،`;
  const order = locale === "en" ? "Order number" : "رقم الطلب";
  const total = locale === "en" ? "Order total" : "إجمالي الطلب";
  const status = locale === "en" ? "Status" : "الحالة";
  const thanks = locale === "en" ? "Thank you for shopping at Doly Stores" : "شكراً لتسوقك من Doly Stores";
  return [
    subject,
    hello,
    `${order}: ${data.orderNumber}`,
    plainLines,
    `${total}: ${data.totalFormatted}`,
    data.status ? `${status}: ${data.status}` : "",
    thanks,
  ]
    .filter((part) => part.length > 0)
    .join("\n");
}

export function buildOrderEmailHtml(
  template: EmailTemplate,
  data: OrderEmailContent,
  logoUrl?: string | null
): EmailPayload {
  const locale = emailLocale(data);
  const subjects: Record<EmailTemplate, string> = locale === "en"
    ? {
        "new-order-admin": `New order #${data.orderNumber}`,
        "order-confirmed-customer": `Your order is confirmed #${data.orderNumber}`,
        "order-shipped": `Your order has shipped #${data.orderNumber}`,
        "order-delivered": `Your order was delivered #${data.orderNumber}`,
        "order-cancelled": `Your order was cancelled #${data.orderNumber}`,
      }
    : {
        "new-order-admin": `طلب جديد #${data.orderNumber}`,
        "order-confirmed-customer": `تأكيد طلبك #${data.orderNumber}`,
        "order-shipped": `تم شحن طلبك #${data.orderNumber}`,
        "order-delivered": `تم تسليم طلبك #${data.orderNumber}`,
        "order-cancelled": `تم إلغاء طلبك #${data.orderNumber}`,
      };
  const subject = subjects[template];
  const receipt = RECEIPT_TEMPLATES.has(template);

  return {
    to: template === "new-order-admin" ? "" : data.customerName,
    subject,
    html: receipt ? renderReceiptHtml(subject, data, logoUrl) : renderNoticeHtml(subject, data),
    text: receipt ? renderReceiptText(subject, data) : renderNoticeText(subject, data),
    reply_to: ORDER_REPLY_TO,
  };
}

function summarizeResults(results: EmailResult[]): EmailResult {
  const failed = results.find((result) => result.status === "failed");
  if (failed) return failed;
  const notConfigured = results.find((result) => result.status === "not-configured");
  if (notConfigured) return notConfigured;
  return results[results.length - 1] ?? { status: "not-configured" };
}

async function readEmailLogoUrl(template: EmailTemplate): Promise<string | undefined> {
  if (!RECEIPT_TEMPLATES.has(template)) return undefined;
  try {
    const branding = await getStorefrontBranding();
    return branding.logoUrl;
  } catch {
    return undefined;
  }
}

export async function sendOrderEmail(
  template: EmailTemplate,
  data: OrderEmailData
): Promise<EmailResult> {
  const payload = buildOrderEmailHtml(template, data, await readEmailLogoUrl(template));
  if (template === "new-order-admin") {
    const resolved = resolveAdminNotificationEmails(await loadAdminNotificationConfig());
    if (resolved.unavailable) {
      logWarn("email.settings-unavailable", { template: "new-order-admin" });
      return { status: "failed", error: "settings unavailable" };
    }
    const admins = resolved.emails;
    if (admins.length === 0) {
      logWarn("email.not-configured", { template: "new-order-admin" });
      return { status: "not-configured" };
    }
    const results: EmailResult[] = [];
    for (const admin of admins) {
      results.push(await sendEmail({ ...payload, to: admin }));
    }
    return summarizeResults(results);
  }

  const to = data.customerEmail?.trim() ?? "";
  if (!to) {
    return { status: "skipped", reason: "no customer email" };
  }
  payload.to = to;
  return sendEmail(payload);
}
