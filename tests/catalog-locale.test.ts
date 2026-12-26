import { describe, expect, it } from "vitest";
import {
  bannerTitle,
  brandName,
  cartItemName,
  categoryName,
  localizeSpecs,
  productName,
} from "@/lib/catalog/locale";

describe("catalog locale", () => {
  it("picks Arabic or English catalog text", () => {
    expect(categoryName({ name_ar: "موبايلات", name_en: "Mobiles" }, "ar")).toBe("موبايلات");
    expect(categoryName({ name_ar: "موبايلات", name_en: "Mobiles" }, "en")).toBe("Mobiles");
    expect(productName({ name_ar: "آيفون 15", name_en: "iPhone 15" }, "en")).toBe("iPhone 15");
    expect(brandName({ name: "Apple", name_ar: "أبل" }, "ar")).toBe("أبل");
    expect(brandName({ name: "Apple", name_ar: "أبل" }, "en")).toBe("Apple");
    expect(bannerTitle({ title_ar: "عروض الموبايلات", title_en: "Mobile offers" }, "en")).toBe("Mobile offers");
  });

  it("falls back when one language is missing", () => {
    expect(productName({ name_ar: "آيفون 15", name_en: null }, "en")).toBe("آيفون 15");
    expect(cartItemName({ productName: "آيفون 15", productNameEn: "iPhone 15" }, "en")).toBe("iPhone 15");
  });

  it("localizes product specs", () => {
    expect(
      localizeSpecs([{ label: "الذاكرة", value: "12 جيجا", label_en: "Memory", value_en: "12 GB" }], "en")
    ).toEqual([{ label: "Memory", value: "12 GB", label_en: "Memory", value_en: "12 GB" }]);
  });
});
