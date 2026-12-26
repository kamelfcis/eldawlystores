import { z } from "zod";
import { normalizeEgyptianMobile } from "@/lib/store-settings";

const optionalEmail = z
  .string()
  .trim()
  .optional()
  .default("")
  .refine((value) => value.length === 0 || z.string().email().safeParse(value).success, "البريد الإلكتروني غير صالح");

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "الاسم مطلوب"),
  customerEmail: optionalEmail,
  customerPhone: z.string().trim().transform((value, ctx) => {
    const normalized = normalizeEgyptianMobile(value);
    if (!normalized) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "رقم الهاتف غير صالح" });
      return z.NEVER;
    }
    return normalized;
  }),
  governorate: z.string().trim().min(2, "المحافظة مطلوبة"),
  city: z.string().trim().min(1, "المدينة مطلوبة"),
  street: z.string().trim().min(1, "الشارع مطلوب"),
  building: z.string().optional(),
  floor: z.string().optional(),
  promoCode: z.string().optional(),
  paymentMethod: z.enum(["cod"]).default("cod"),
  items: z.array(
    z.object({
      variantId: z.string(),
      quantity: z.number().int().min(1),
    })
  ).min(1, "السلة فارغة"),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
