"use client";

import { createContext, useContext, useMemo } from "react";
import type { Locale } from "@/lib/i18n/config";
import { localeDir } from "@/lib/i18n/config";
import { interpolate, type Messages } from "@/lib/i18n/messages";
import { formatMoney } from "@/lib/money";

interface LocaleContextValue {
  locale: Locale;
  dir: "rtl" | "ltr";
  messages: Messages;
  t: (template: string, values?: Record<string, string | number>) => string;
  money: (piasters: number) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: Messages;
  children?: React.ReactNode;
}) {
  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dir: localeDir(locale),
      messages,
      t: (template, values) => (values ? interpolate(template, values) : template),
      money: (piasters) => formatMoney(piasters, locale),
    }),
    [locale, messages]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useI18n() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useI18n must be used within LocaleProvider");
  return context;
}
