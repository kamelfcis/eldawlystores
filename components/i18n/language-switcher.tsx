"use client";

import { useRouter } from "next/navigation";
import { useI18n } from "@/components/i18n/locale-provider";
import { setLocale } from "@/lib/i18n/actions";
import type { Locale } from "@/lib/i18n/config";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, messages } = useI18n();
  const router = useRouter();

  async function choose(next: Locale) {
    if (next === locale) return;
    await setLocale(next);
    router.refresh();
  }

  return (
    <div
      className="inline-flex items-center rounded-full border border-retail-line bg-paper-white p-0.5"
      role="group"
      aria-label={messages.common.language}
    >
      <button
        type="button"
        onClick={() => void choose("ar")}
        aria-pressed={locale === "ar"}
        className={`inline-flex min-h-9 items-center rounded-full px-2.5 text-[13px] font-bold ${
          locale === "ar" ? "bg-primary text-paper-white" : "text-retail-ink hover:bg-ice"
        }`}
      >
        {compact ? "ع" : messages.common.arabic}
      </button>
      <button
        type="button"
        onClick={() => void choose("en")}
        aria-pressed={locale === "en"}
        className={`inline-flex min-h-9 items-center rounded-full px-2.5 text-[13px] font-bold ${
          locale === "en" ? "bg-primary text-paper-white" : "text-retail-ink hover:bg-ice"
        }`}
      >
        {compact ? "EN" : messages.common.english}
      </button>
    </div>
  );
}
