"use client";

import { useI18n } from "@/components/i18n/locale-provider";

export function CheckoutStepper() {
  const { messages } = useI18n();
  const steps = [
    { id: 1, label: messages.pages.checkoutContact },
    { id: 2, label: messages.pages.checkoutAddress },
    { id: 3, label: messages.pages.checkoutReview },
  ] as const;

  return (
    <ol className="flex items-center justify-between gap-2" aria-label={messages.pages.checkoutSteps}>
      {steps.map((step, index) => (
        <li key={step.id} className="flex min-w-0 flex-1 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-carbon-ink text-[14px] font-bold text-paper-white">
            {step.id}
          </span>
          <span className="truncate text-[14px] font-bold text-retail-ink">{step.label}</span>
          {index < steps.length - 1 ? (
            <span aria-hidden className="ms-auto hidden h-px flex-1 bg-mist sm:block" />
          ) : null}
        </li>
      ))}
    </ol>
  );
}
