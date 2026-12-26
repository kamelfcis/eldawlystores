import type { Messages } from "@/lib/i18n/messages";

export function stockLabel(stock: number, messages?: Messages): string {
  if (stock <= 0) return messages?.product.outOfStock ?? "نفذت الكمية";
  if (stock <= 5) return messages?.product.lowStock ?? "مخزون منخفض";
  return messages?.product.inStock ?? "متوفر";
}
