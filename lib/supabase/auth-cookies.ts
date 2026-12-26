const AUTH_COOKIE_PATTERN = /auth-token|sb-.*-auth-token/i;

export function isSupabaseAuthCookieName(name: string): boolean {
  return AUTH_COOKIE_PATTERN.test(name);
}

/** True when the browser likely has a Supabase auth session cookie (skip guest auth round-trips). */
export function hasSupabaseAuthCookies(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.split(";").some((part) => {
    const name = part.trim().split("=")[0] ?? "";
    return isSupabaseAuthCookieName(name);
  });
}