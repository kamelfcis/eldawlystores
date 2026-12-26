import Link from "next/link";
import { Button } from "@/components/ui/button";
import { OrderWhatsAppHandoff } from "@/components/checkout/order-whatsapp-handoff";
import { formatMoney } from "@/lib/money";
import { getOrderByAccessToken } from "@/lib/orders";
import { formatOrderReceipt, formatReceiptAddress, receiptFromGuestOrder } from "@/lib/orders/receipt";
import { storeWhatsAppOrderHref } from "@/lib/whatsapp";
import { getStoreWhatsapp } from "@/lib/store-settings";
import { getI18n } from "@/lib/i18n/server";
import { interpolate } from "@/lib/i18n/messages";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.order.details };
}

interface OrderPageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ confirmed?: string }>;
}

export default async function OrderConfirmationPage({ params, searchParams }: OrderPageProps) {
  const { token } = await params;
  const sp = await searchParams;
  const isConfirmed = sp.confirmed === "1";
  const [{ locale, messages }, lookup, whatsapp] = await Promise.all([
    getI18n(),
    getOrderByAccessToken(token),
    getStoreWhatsapp(),
  ]);

  const receipt =
    lookup.status === "found"
      ? formatOrderReceipt(receiptFromGuestOrder(lookup.order, locale), {
          heading: interpolate(messages.order.heading, { number: lookup.order.order_number }),
          locale,
        })
      : "";
  const whatsappHref = whatsapp && receipt ? storeWhatsAppOrderHref(whatsapp, receipt) : whatsapp ? `https://wa.me/20${whatsapp.slice(1)}` : null;
  const money = (piasters: number) => formatMoney(piasters, locale);

  return (
    <div className="mx-auto max-w-lg space-y-6 py-8">
      {lookup.status === "found" ? (
        <div className="space-y-5">
          {isConfirmed && whatsappHref ? (
            <OrderWhatsAppHandoff href={whatsappHref} orderNumber={lookup.order.order_number} />
          ) : null}
          <div className="text-center">
            {isConfirmed ? (
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-ice text-2xl text-primary" aria-hidden>
                ✓
              </div>
            ) : null}
            <h1 className="text-[28px] font-extrabold text-retail-ink">
              {isConfirmed ? messages.order.confirmed : messages.order.details}
            </h1>
            {isConfirmed ? (
              <p className="mt-2 text-[15px] text-retail-muted">
                {messages.order.confirmedLead}
              </p>
            ) : null}
          </div>

          <section className="rounded-[24px] border border-retail-line bg-paper-white p-5 shadow-[0_8px_24px_rgb(29_29_31/0.06)]">
            <p className="text-[13px] text-retail-muted">{messages.order.number}</p>
            <p className="font-mono text-[18px] font-bold text-retail-ink" dir="ltr">
              {lookup.order.order_number}
            </p>
            <p className="mt-2 text-[14px] text-retail-muted">
              {interpolate(messages.order.status, { status: messages.status[lookup.order.status] })}
            </p>
            <div className="mt-4 space-y-1 text-[14px] text-retail-ink">
              <p>{lookup.order.customer_name}</p>
              {lookup.order.customer_phone ? <p dir="ltr">{lookup.order.customer_phone}</p> : null}
              {lookup.order.customer_email ? <p>{lookup.order.customer_email}</p> : null}
              {formatReceiptAddress(lookup.order.shipping_address, locale) ? (
                <p className="text-retail-muted">{formatReceiptAddress(lookup.order.shipping_address, locale)}</p>
              ) : null}
              <p className="text-retail-muted">
                {interpolate(messages.order.payment, {
                  method: lookup.order.payment_method === "cod" ? messages.order.cod : lookup.order.payment_method,
                })}
              </p>
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {lookup.order.order_items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 border-b border-retail-line pb-2">
                  <span>
                    {item.product_name} × {item.quantity}
                  </span>
                  <span>{money(item.unit_price_piasters * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1 text-[14px]">
              <div className="flex justify-between text-retail-muted">
                <span>{messages.checkout.subtotal}</span>
                <span>{money(lookup.order.subtotal_piasters)}</span>
              </div>
              <div className="flex justify-between text-retail-muted">
                <span>{messages.checkout.shipping}</span>
                <span>{money(lookup.order.shipping_piasters)}</span>
              </div>
              {lookup.order.discount_piasters > 0 ? (
                <div className="flex justify-between text-retail-muted">
                  <span>{messages.order.discount}</span>
                  <span>{money(lookup.order.discount_piasters)}</span>
                </div>
              ) : null}
              <p className="pt-2 text-[18px] font-extrabold text-retail-ink">
                {messages.cart.total}: {money(lookup.order.total_piasters)}
              </p>
            </div>
          </section>

          {receipt ? (
            <section className="rounded-[24px] bg-ice p-5">
              <h2 className="mb-3 text-[16px] font-extrabold text-retail-ink">{messages.order.receipt}</h2>
              <pre className="whitespace-pre-wrap font-sans text-[14px] leading-7 text-retail-ink">{receipt}</pre>
            </section>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4 text-center">
          {isConfirmed ? (
            <>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ice text-2xl text-primary" aria-hidden>
                ✓
              </div>
              <h1 className="text-2xl font-bold">{messages.order.confirmed}</h1>
              <p className="text-retail-muted">{messages.order.thanks}</p>
            </>
          ) : (
            <h1 className="text-2xl font-bold">{messages.order.details}</h1>
          )}
          <p className="text-sm text-retail-muted">
            {lookup.status === "not-configured" ? messages.order.unavailable : messages.order.missing}
          </p>
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button asChild>
          <Link href="/">{messages.order.backToStore}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/products">{messages.order.shopMore}</Link>
        </Button>
        {whatsappHref ? (
          <Button asChild variant="outline">
            <Link href={whatsappHref} target="_blank" rel="noopener noreferrer">
              {messages.order.sendWhatsapp}
            </Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
