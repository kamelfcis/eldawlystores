import { log, logWarn } from "@/lib/logging";
import { customerWhatsAppHref } from "@/lib/orders/customer-contact";
import { getStoreWhatsapp, normalizeEgyptianMobile } from "@/lib/store-settings";

export type WhatsAppSendResult =
  | { status: "sent"; id: string }
  | { status: "not-configured" }
  | { status: "skipped"; reason: string }
  | { status: "failed"; error: string };

function cloudConfigured(): boolean {
  return Boolean(process.env.WHATSAPP_CLOUD_TOKEN?.trim() && process.env.WHATSAPP_PHONE_NUMBER_ID?.trim());
}

export function toWhatsAppMsisdn(phone: string): string | null {
  const local = normalizeEgyptianMobile(phone);
  if (!local) return null;
  return `20${local.slice(1)}`;
}

export function storeWhatsAppOrderHref(storePhone: string, receipt: string): string | null {
  const href = customerWhatsAppHref(storePhone);
  if (!href) return null;
  return `${href}?text=${encodeURIComponent(receipt)}`;
}

export async function sendWhatsAppText(toPhone: string, body: string): Promise<WhatsAppSendResult> {
  const to = toWhatsAppMsisdn(toPhone);
  if (!to) return { status: "skipped", reason: "invalid-phone" };
  if (!cloudConfigured()) {
    logWarn("whatsapp.not-configured", { to });
    return { status: "not-configured" };
  }

  const token = process.env.WHATSAPP_CLOUD_TOKEN!.trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID!.trim();

  try {
    const response = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { preview_url: false, body },
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      messages?: { id?: string }[];
      error?: { message?: string };
    };
    if (!response.ok) {
      const error = payload.error?.message ?? `HTTP ${response.status}`;
      logWarn("whatsapp.failed", { error });
      return { status: "failed", error };
    }
    const id = payload.messages?.[0]?.id ?? "unknown";
    log("whatsapp.sent", { id });
    return { status: "sent", id };
  } catch (err) {
    const error = err instanceof Error ? err.message : "Unknown error";
    logWarn("whatsapp.failed", { error });
    return { status: "failed", error };
  }
}

export async function deliverOrderWhatsApp(options: {
  receipt: string;
  customerPhone?: string;
}): Promise<{ store: WhatsAppSendResult; customer: WhatsAppSendResult | null }> {
  const storePhone = await getStoreWhatsapp();
  const store = storePhone
    ? await sendWhatsAppText(storePhone, options.receipt)
    : { status: "skipped" as const, reason: "store-phone-missing" };

  const customerPhone = options.customerPhone?.trim() ?? "";
  const customer = customerPhone
    ? await sendWhatsAppText(customerPhone, options.receipt)
    : null;

  return { store, customer };
}
