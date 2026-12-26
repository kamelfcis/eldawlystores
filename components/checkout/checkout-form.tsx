"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/cart-provider";
import { reviewCheckoutTotals } from "@/lib/checkout/review";
import { isCheckoutSuccess } from "@/lib/checkout/success";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseAuthCookies } from "@/lib/supabase/auth-cookies";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoadingButton } from "@/components/loading/loading-button";
import { ROUTE_OPERATION_ID, startOperation } from "@/lib/loading/operations";
import { useI18n } from "@/components/i18n/locale-provider";
import { governorateLabel } from "@/lib/i18n/governorates";
import { interpolate } from "@/lib/i18n/messages";
import { cartItemName } from "@/lib/catalog/locale";
import { notify } from "@/lib/feedback/notify";
import { hapticCheckoutSuccess, playCheckoutSuccessSound } from "@/lib/haptics";

export interface CheckoutShippingOption {
  governorate: string;
  ratePiasters: number;
}

interface CheckoutPrefill {
  customerName: string;
  customerPhone: string;
  governorate: string;
  city: string;
  street: string;
  building: string;
  floor: string;
}

const EMPTY_PREFILL: CheckoutPrefill = {
  customerName: "",
  customerPhone: "",
  governorate: "",
  city: "",
  street: "",
  building: "",
  floor: "",
};

function fillIfEmpty(form: HTMLFormElement, name: string, value: string) {
  if (!value) return;
  const field = form.elements.namedItem(name);
  if (field instanceof HTMLInputElement && !field.value) field.value = value;
}

export function CheckoutForm({ shippingOptions }: { shippingOptions: CheckoutShippingOption[] }) {
  const { cart, ready: cartReady, totalPiasters, clear } = useCart();
  const { locale, messages, money } = useI18n();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [prefill, setPrefill] = useState<CheckoutPrefill>(EMPTY_PREFILL);
  const [governorate, setGovernorate] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured() || !hasSupabaseAuthCookies()) return;
    let cancelled = false;

    async function loadPrefill() {
      try {
        const supabase = createClient();
        const { data: sessionData } = await supabase.auth.getSession();
        const user = sessionData.session?.user;
        if (!user || cancelled) return;

        const [{ data: profile }, { data: addresses }] = await Promise.all([
          supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
          supabase
            .from("addresses")
            .select("governorate, city, street, building, floor, phone")
            .eq("user_id", user.id)
            .eq("is_default", true)
            .limit(1),
        ]);

        if (cancelled) return;
        const address = addresses?.[0];
        const next: CheckoutPrefill = {
          customerName: profile?.full_name ?? "",
          customerPhone: address?.phone?.trim() || profile?.phone || "",
          governorate: address?.governorate ?? "",
          city: address?.city ?? "",
          street: address?.street ?? "",
          building: address?.building ?? "",
          floor: address?.floor ?? "",
        };
        setPrefill(next);
        setGovernorate((current) => current || next.governorate);
      } catch {
        if (!cancelled) setPrefill(EMPTY_PREFILL);
      }
    }

    void loadPrefill();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    fillIfEmpty(form, "customerName", prefill.customerName);
    fillIfEmpty(form, "customerPhone", prefill.customerPhone);
    fillIfEmpty(form, "city", prefill.city);
    fillIfEmpty(form, "street", prefill.street);
    fillIfEmpty(form, "building", prefill.building);
    fillIfEmpty(form, "floor", prefill.floor);
  }, [prefill, cartReady]);

  if (!cartReady) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-graphite" role="status">{messages.cart.loading}</p>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-graphite">{messages.cart.emptyShort}</p>
      </div>
    );
  }

  const ratesMissing = shippingOptions.length === 0;
  const governorateNames = shippingOptions.map((option) => option.governorate);
  const governorateOptions =
    !ratesMissing && prefill.governorate && !governorateNames.includes(prefill.governorate)
      ? [prefill.governorate, ...governorateNames]
      : governorateNames;
  const selectedRate = shippingOptions.find((option) => option.governorate === governorate);
  const reviewTotals = reviewCheckoutTotals(totalPiasters, selectedRate?.ratePiasters ?? null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    if (ratesMissing) {
      setError(messages.checkout.noGovernorates);
      return;
    }
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const payload = {
      customerName: form.get("customerName") as string,
      customerEmail: "",
      customerPhone: form.get("customerPhone") as string,
      governorate: form.get("governorate") as string,
      city: form.get("city") as string,
      street: form.get("street") as string,
      building: (form.get("building") as string) || undefined,
      floor: (form.get("floor") as string) || undefined,
      promoCode: (form.get("promoCode") as string) || undefined,
      paymentMethod: "cod" as const,
      items: cart.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
    };

    let confirmed = false;
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; accessToken?: string };
      if (!res.ok || !isCheckoutSuccess(data)) {
        setError(data.error ?? messages.common.error);
        return;
      }
      clear();
      hapticCheckoutSuccess();
      playCheckoutSuccessSound();
      notify.success(messages.checkout.orderSuccess, {
        id: "checkout-order-success",
        duration: 5500,
        className: "notify-checkout-success",
      });
      startOperation(ROUTE_OPERATION_ID);
      router.push(`/order/${data.accessToken}?confirmed=1`);
      confirmed = true;
    } catch {
      setError(messages.common.connectionError);
    } finally {
      if (!confirmed) setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">{messages.checkout.title}</h1>
        <p className="text-[15px] leading-relaxed text-retail-muted">
          {messages.checkout.guestLead}
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-5" aria-busy={loading}>
        <fieldset className="space-y-3 rounded-[20px] border border-retail-line bg-paper-white p-4">
          <legend className="px-1 text-[16px] font-bold text-retail-ink">{messages.checkout.contact}</legend>
          <div className="space-y-1.5">
            <label htmlFor="customerName" className="text-[15px] font-bold text-retail-ink">{messages.checkout.fullName}</label>
            <Input id="customerName" name="customerName" autoComplete="name" required />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="customerPhone" className="text-[15px] font-bold text-retail-ink">{messages.checkout.phone}</label>
            <Input
              id="customerPhone"
              name="customerPhone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder="01xxxxxxxxx"
              required
            />
          </div>
        </fieldset>

        <fieldset className="space-y-3 rounded-[20px] border border-retail-line bg-paper-white p-4">
          <legend className="px-1 text-[16px] font-bold text-retail-ink">{messages.checkout.shippingAddress}</legend>
          {ratesMissing ? (
            <p className="text-sm text-ember-red">{messages.checkout.noGovernorates}</p>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="governorate" className="text-[15px] font-bold text-retail-ink">{messages.checkout.governorate}</label>
              <select
                id="governorate"
                name="governorate"
                required
                value={governorate}
                onChange={(event) => setGovernorate(event.target.value)}
                className="flex h-12 w-full rounded-full border border-retail-line bg-ice px-4 text-base sm:text-sm"
              >
                <option value="">{messages.checkout.chooseGovernorate}</option>
                {governorateOptions.map((name) => (
                  <option key={name} value={name}>
                    {governorateLabel(name, locale)}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="space-y-1.5">
            <label htmlFor="city" className="text-[15px] font-bold text-retail-ink">{messages.checkout.city}</label>
            <Input id="city" name="city" autoComplete="address-level2" required />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="street" className="text-[15px] font-bold text-retail-ink">{messages.checkout.street}</label>
            <Input id="street" name="street" autoComplete="street-address" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="building" className="text-[15px] font-bold text-retail-ink">{messages.checkout.building}</label>
              <Input id="building" name="building" placeholder={messages.common.optional} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="floor" className="text-[15px] font-bold text-retail-ink">{messages.checkout.floor}</label>
              <Input id="floor" name="floor" placeholder={messages.common.optional} />
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-3 rounded-[20px] border border-retail-line bg-paper-white p-4">
          <legend className="px-1 text-[16px] font-bold text-retail-ink">{messages.checkout.review}</legend>
          <ul className="space-y-3">
            {cart.items.map((item) => (
              <li key={item.variantId} className="flex gap-3 border-b border-mist pb-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[12px] bg-fog">
                  <Image src={item.imageUrl} alt={cartItemName(item, locale)} fill className="object-contain p-1" sizes="64px" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[14px] font-medium text-retail-ink">{cartItemName(item, locale)}</p>
                  <p className="text-sm text-graphite">{interpolate(messages.cart.quantity, { count: item.quantity })}</p>
                </div>
                <p className="text-sm font-semibold text-retail-ink">{money(item.unitPricePiasters * item.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="space-y-1.5">
            <label htmlFor="promoCode" className="text-[15px] font-bold text-retail-ink">{messages.checkout.promo}</label>
            <Input id="promoCode" name="promoCode" placeholder={messages.common.optional} />
          </div>
          <p className="text-sm text-graphite">{messages.checkout.paymentCod}</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>{messages.checkout.subtotal}</span>
              <span>{money(reviewTotals.subtotalPiasters)}</span>
            </div>
            {reviewTotals.shippingPiasters != null && reviewTotals.orderTotalPiasters != null ? (
              <>
                <div className="flex justify-between text-graphite">
                  <span>{messages.checkout.shipping}</span>
                  <span>{money(reviewTotals.shippingPiasters)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-retail-ink">
                  <span>{messages.cart.total}</span>
                  <span>{money(reviewTotals.orderTotalPiasters)}</span>
                </div>
              </>
            ) : null}
          </div>
        </fieldset>

        {error ? <p className="text-sm text-ember-red">{error}</p> : null}

        <LoadingButton type="submit" size="lg" className="w-full" pending={loading} pendingLabel={messages.checkout.confirming} disabled={ratesMissing}>
          {messages.checkout.confirm}
        </LoadingButton>
      </form>
    </div>
  );
}
