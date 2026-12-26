import { NextRequest, NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/checkout/schema";
import { processCheckout } from "@/lib/checkout";
import { getCheckoutSessionUserId } from "@/lib/checkout/session-user";
import { localeFromCookieHeader, localizeCheckoutError } from "@/lib/i18n/errors";
import { getMessages } from "@/lib/i18n/messages";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60_000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count++;
  return true;
}

export async function POST(request: NextRequest) {
  const locale = localeFromCookieHeader(request.headers.get("cookie"));
  const copy = getMessages(locale);
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: copy.checkout.tooMany }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: localizeCheckoutError(parsed.error.errors[0]?.message ?? copy.checkout.invalid, locale) },
        { status: 400 }
      );
    }

    const userId = await getCheckoutSessionUserId(request);
    const result = await processCheckout(parsed.data, userId);
    if (!result.success) {
      return NextResponse.json({ error: localizeCheckoutError(result.error ?? copy.checkout.invalid, locale) }, { status: 400 });
    }

    return NextResponse.json({
      orderId: result.orderId,
      orderNumber: result.orderNumber,
      accessToken: result.accessToken,
    });
  } catch {
    return NextResponse.json({ error: copy.checkout.serverError }, { status: 500 });
  }
}
