import { CheckoutForm } from "@/components/checkout/checkout-form";
import { listPublicShippingRates } from "@/lib/store-settings";
import { getI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.checkout.title };
}

export default async function CheckoutPage() {
  const shippingOptions = await listPublicShippingRates();
  return <CheckoutForm shippingOptions={shippingOptions} />;
}
