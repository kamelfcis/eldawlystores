import { googleAuthUnavailable } from "@/lib/auth/errors";
import { isSupabaseConfigured, getSupabaseAnonKey } from "@/lib/supabase/config";
import type { Locale } from "@/lib/i18n/config";

export async function continueWithGoogle(setError: (message: string) => void, locale: Locale = "ar") {
  const unavailable = googleAuthUnavailable(locale);
  if (!isSupabaseConfigured()) {
    setError(unavailable);
    return;
  }

  try {
    const { createClient } = await import("@/lib/supabase/client");
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        skipBrowserRedirect: true,
      },
    });
    if (error || !data.url) {
      setError(unavailable);
      return;
    }

    const anonKey = getSupabaseAnonKey();
    const response = await fetch(data.url, {
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
    });
    if (!response.ok) {
      setError(unavailable);
      return;
    }

    const body: unknown = await response.json();
    const nextUrl =
      body && typeof body === "object" && "url" in body && typeof body.url === "string"
        ? body.url
        : null;
    if (!nextUrl) {
      setError(unavailable);
      return;
    }

    window.location.assign(nextUrl);
  } catch {
    setError(unavailable);
  }
}
