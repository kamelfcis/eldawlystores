import { NextRequest, NextResponse } from "next/server";
import { listAdminOrders } from "@/lib/orders";
import { localeFromCookieHeader } from "@/lib/i18n/errors";
import { localizeAdminError } from "@/lib/i18n/admin-errors";

export async function GET(request: NextRequest) {
  const locale = localeFromCookieHeader(request.headers.get("cookie"));
  const { orders, error } = await listAdminOrders();
  if (error) return NextResponse.json({ error: localizeAdminError("تعذر قراءة الطلبات", locale) }, { status: 500 });
  return NextResponse.json({ orders });
}
