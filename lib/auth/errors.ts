import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";

export const GOOGLE_AUTH_UNAVAILABLE = "تسجيل الدخول بحساب Google غير متاح حالياً";

type AuthErrorLike = {
  code?: string | null;
  message?: string | null;
};

/**
 * Maps Supabase Auth failures to Arabic. The raw `error.message` is never returned.
 */
export function authErrorMessage(error: AuthErrorLike | null | undefined, locale: Locale = "ar"): string {
  const copy = getMessages(locale).auth;
  const code = error?.code?.toLowerCase() ?? "";
  const message = error?.message?.toLowerCase() ?? "";

  if (
    code === "email_address_invalid" ||
    message.includes("unable to validate email") ||
    message.includes("invalid email")
  ) {
    return copy.invalidEmail;
  }

  if (
    code === "weak_password" ||
    message.includes("password should be at least") ||
    message.includes("weak and easy to guess")
  ) {
    return copy.weakPassword;
  }

  if (
    code === "invalid_credentials" ||
    message.includes("invalid login credentials") ||
    message.includes("invalid credentials")
  ) {
    return copy.wrongPassword;
  }

  if (code === "email_not_confirmed" || message.includes("email not confirmed")) {
    return copy.emailNotConfirmed;
  }

  return copy.generic;
}

/** @deprecated Use authErrorMessage — kept for plan/checklist naming */
export const mapAuthError = authErrorMessage;

export function googleAuthUnavailable(locale: Locale = "ar"): string {
  return getMessages(locale).auth.googleUnavailable;
}

export const EMAIL_CONFIRMATION_MESSAGE =
  "تم إنشاء حسابك. يرجى التحقق من بريدك الإلكتروني لتأكيد الحساب قبل تسجيل الدخول.";
