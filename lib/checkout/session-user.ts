import type { NextRequest } from "next/server";
import { isSupabaseAuthCookieName } from "@/lib/supabase/auth-cookies";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function requestHasAuthCookies(request: NextRequest): boolean {
  return request.cookies.getAll().some((cookie) => isSupabaseAuthCookieName(cookie.name));
}

/** Returns auth.users.id for logged-in checkout, null for guests. */
export async function getCheckoutSessionUserId(request?: NextRequest): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  if (request && !requestHasAuthCookies(request)) return null;
  try {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user?.id ?? null;
  } catch {
    return null;
  }
}
