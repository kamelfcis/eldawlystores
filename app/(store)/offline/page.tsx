import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.pages.offlineTitle };
}

export default async function OfflinePage() {
  const { messages } = await getI18n();
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <h1 className="text-[24px] font-bold tracking-[0.038em] text-retail-ink">{messages.pages.offlineHeading}</h1>
      <p className="mt-4 text-[16px] text-retail-muted">{messages.pages.offlineLead}</p>
      <Link
        href="/"
        className="mt-8 inline-flex h-10 items-center rounded-[4px] bg-carbon-ink px-4 text-[14px] font-bold tracking-[0.038em] text-paper-white"
      >
        {messages.order.backToStore}
      </Link>
    </div>
  );
}
