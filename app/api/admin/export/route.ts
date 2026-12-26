import { NextRequest, NextResponse } from "next/server";
import { buildXlsx } from "@/lib/admin/excel";
import { getAdminCatalog, parseAdminCatalogFilters } from "@/lib/admin/queries";
import { formatMoney } from "@/lib/money";
import { listAdminOrders } from "@/lib/orders";
import type { OrderStatus, ProductStatus } from "@/lib/types/database";
import { getI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";


function xlsxResponse(bytes: Uint8Array, filename: string) {
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

export async function GET(request: NextRequest) {
  const resource = request.nextUrl.searchParams.get("resource");
  const { locale, messages } = await getI18n();
  const productStatusLabels: Record<ProductStatus, string> = {
    draft: messages.admin.draft,
    active: messages.admin.active,
    archived: messages.admin.archived,
  };
  const orderStatusLabels: Record<OrderStatus, string> = {
    pending: messages.status.pending,
    confirmed: messages.status.confirmed,
    shipped: messages.status.shipped,
    delivered: messages.status.delivered,
    cancelled: messages.status.cancelled,
    rejected: messages.status.rejected,
  };

  if (resource === "products") {
    const filters = parseAdminCatalogFilters({
      name: request.nextUrl.searchParams.get("name"),
      sku: request.nextUrl.searchParams.get("sku"),
      category: request.nextUrl.searchParams.get("category"),
      brand: request.nextUrl.searchParams.get("brand"),
      status: request.nextUrl.searchParams.get("status"),
      stock: request.nextUrl.searchParams.get("stock"),
    });
    const { products, error } = await getAdminCatalog(filters);
    if (error) return NextResponse.json({ error: locale === "en" ? "Could not export products" : "تعذر تصدير المنتجات" }, { status: 500 });

    const bytes = await buildXlsx(
      messages.admin.products,
      [messages.admin.nameAr, messages.admin.nameEn, "SKU", messages.admin.price, messages.admin.stock, messages.admin.status],
      products.map((product) => [
        product.name_ar,
        product.name_en ?? "",
        product.sku,
        formatMoney(product.price_piasters, locale),
        product.stock,
        productStatusLabels[product.status],
      ])
    );
    return xlsxResponse(bytes, "products.xlsx");
  }

  if (resource === "orders") {
    const { orders, error } = await listAdminOrders();
    if (error) return NextResponse.json({ error: locale === "en" ? "Could not export orders" : "تعذر تصدير الطلبات" }, { status: 500 });

    const bytes = await buildXlsx(
      messages.admin.orders,
      [messages.admin.orderNumber, messages.admin.customer, messages.admin.status, messages.admin.total],
      orders.map((order) => [
        order.orderNumber,
        order.customerName,
        orderStatusLabels[order.status],
        formatMoney(order.totalPiasters, locale),
      ])
    );
    return xlsxResponse(bytes, "orders.xlsx");
  }

  return NextResponse.json({ error: locale === "en" ? "The export type is invalid" : "نوع التصدير غير صالح" }, { status: 400 });
}
