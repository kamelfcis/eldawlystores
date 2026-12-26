import type { Locale } from "./config";

const GOVERNORATE_EN: Record<string, string> = {
  القاهرة: "Cairo",
  الجيزة: "Giza",
  الإسكندرية: "Alexandria",
  الدقهلية: "Dakahlia",
  الشرقية: "Sharqia",
  القليوبية: "Qalyubia",
  "كفر الشيخ": "Kafr El Sheikh",
  الغربية: "Gharbia",
  المنوفية: "Monufia",
  البحيرة: "Beheira",
  دمياط: "Damietta",
  بورسعيد: "Port Said",
  الإسماعيلية: "Ismailia",
  السويس: "Suez",
  "شمال سيناء": "North Sinai",
  "جنوب سيناء": "South Sinai",
  "بني سويف": "Beni Suef",
  الفيوم: "Faiyum",
  المنيا: "Minya",
  أسيوط: "Assiut",
  سوهاج: "Sohag",
  قنا: "Qena",
  الأقصر: "Luxor",
  أسوان: "Aswan",
  "البحر الأحمر": "Red Sea",
  "الوادي الجديد": "New Valley",
  مطروح: "Matrouh",
};

export function governorateLabel(name: string, locale: Locale): string {
  if (locale === "ar") return name;
  return GOVERNORATE_EN[name] ?? name;
}
