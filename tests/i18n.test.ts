import { describe, expect, it } from "vitest";
import { ar } from "@/lib/i18n/ar";
import { en } from "@/lib/i18n/en";
import { interpolate } from "@/lib/i18n/messages";
import { governorateLabel } from "@/lib/i18n/governorates";
import { localizeCheckoutError } from "@/lib/i18n/errors";
import { formatMoney } from "@/lib/money";
import { isLocale, localeDir, localeFromAcceptLanguage } from "@/lib/i18n/config";

function keysOf(value: unknown, prefix = ""): string[] {
  if (!value || typeof value !== "object") return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, nested]) =>
    keysOf(nested, prefix ? `${prefix}.${key}` : key)
  );
}

describe("i18n", () => {
  it("keeps Arabic and English dictionaries on the same keys", () => {
    expect(keysOf(en).sort()).toEqual(keysOf(ar).sort());
  });

  it("interpolates placeholders", () => {
    expect(interpolate("Qty {count}", { count: 2 })).toBe("Qty 2");
  });

  it("resolves locale helpers", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(localeDir("ar")).toBe("rtl");
    expect(localeDir("en")).toBe("ltr");
    expect(localeFromAcceptLanguage("en-US,en;q=0.9")).toBe("en");
    expect(localeFromAcceptLanguage("ar-EG,ar;q=0.9")).toBe("ar");
  });

  it("translates governorates and checkout errors", () => {
    expect(governorateLabel("القاهرة", "en")).toBe("Cairo");
    expect(governorateLabel("القاهرة", "ar")).toBe("القاهرة");
    expect(localizeCheckoutError("رقم الهاتف غير صالح", "en")).toBe("Enter a valid phone number");
  });

  it("formats money in both locales", () => {
    expect(formatMoney(499900, "ar")).toContain("ج.م");
    expect(formatMoney(499900, "en")).toContain("EGP");
  });
});
