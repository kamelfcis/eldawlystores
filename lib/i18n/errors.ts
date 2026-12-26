import type { Locale } from "./config";
import { getMessages, interpolate } from "./messages";

const CHECKOUT_ERROR_KEYS = {
  "البريد الإلكتروني غير صالح": "invalidEmail",
  "الاسم مطلوب": "nameRequired",
  "رقم الهاتف غير صالح": "invalidPhone",
  "المحافظة مطلوبة": "governorateRequired",
  "المدينة مطلوبة": "cityRequired",
  "الشارع مطلوب": "streetRequired",
  "السلة فارغة": "emptyCart",
  "بيانات غير صالحة": "invalid",
  "طلبات كثيرة — حاول لاحقاً": "tooMany",
  "حدث خطأ في الخادم": "serverError",
  "منتج غير موجود في السلة": "productMissing",
  "المحافظة غير متاحة": "governorateUnavailable",
  "تعذر إتمام الطلب": "checkoutFailed",
  "إتمام الطلب غير متاح — مفتاح الخدمة في Supabase غير مُعد": "checkoutUnavailable",
  "عنوان الشحن غير مكتمل": "incompleteAddress",
  "طريقة الدفع غير مدعومة": "unsupportedPayment",
  "كمية غير صالحة": "invalidQuantity",
  "المنتج غير متاح": "productUnavailable",
  "المخزون غير كافٍ": "insufficientStock",
  "كود الخصم غير صالح": "promoInvalid",
  "انتهت صلاحية كود الخصم": "promoExpired",
  "تم استخدام كود الخصم بالكامل": "promoUsedUp",
} as const;

export function localizeCheckoutError(message: string, locale: Locale): string {
  if (locale === "ar") return message;
  const messages = getMessages(locale).checkout;
  const key = CHECKOUT_ERROR_KEYS[message as keyof typeof CHECKOUT_ERROR_KEYS];
  if (key) return messages[key];

  const stockPrefix = "المخزون غير كافٍ لـ ";
  if (message.startsWith(stockPrefix)) {
    return interpolate(messages.insufficientStockFor, { name: message.slice(stockPrefix.length) });
  }

  const minOrder = message.match(/^الحد الأدنى للطلب (.+) ج\.م$/);
  if (minOrder?.[1]) {
    return interpolate(messages.promoMinOrder, { amount: minOrder[1] });
  }

  return message;
}

export function localeFromCookieHeader(cookieHeader: string | null): Locale {
  if (!cookieHeader) return "ar";
  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("doly-locale="));
  const value = match?.slice("doly-locale=".length);
  return value === "en" ? "en" : "ar";
}
