"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authErrorMessage, googleAuthUnavailable } from "@/lib/auth/errors";
import { notify } from "@/lib/feedback/notify";
import { continueWithGoogle } from "@/lib/auth/google";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useI18n } from "@/components/i18n/locale-provider";

export function LoginForm({ callbackFailed }: { callbackFailed: boolean }) {
  const router = useRouter();
  const { locale, messages } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(callbackFailed ? googleAuthUnavailable(locale) : "");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const redirectTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimer.current !== null) window.clearTimeout(redirectTimer.current);
    };
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!isSupabaseConfigured()) {
      setError(messages.account.authUnavailable);
      setLoading(false);
      return;
    }

    try {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError || !data.session || !data.user) {
        setError(authErrorMessage(authError, locale));
        return;
      }

      let destination = "/account";
      const [{ data: roleRow }] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", data.user.id).maybeSingle(),
        supabase.from("profiles").select("full_name").eq("id", data.user.id).maybeSingle(),
      ]);
      if (roleRow?.role === "admin") destination = "/admin";

      notify.success(messages.account.loggedIn);
      setRedirecting(true);
      redirectTimer.current = window.setTimeout(() => {
        router.push(destination);
      }, 1200);
    } catch {
      setError(authErrorMessage(null, locale));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError("");
    setGoogleLoading(true);
    try {
      await continueWithGoogle(setError, locale);
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 py-8">
      <h1 className="text-center text-[28px] font-bold text-retail-ink">{messages.account.loginTitle}</h1>
      <p className="text-center text-[14px] text-graphite">{messages.account.loginLead}</p>
      {redirecting ? (
        <p role="status" className="text-center text-[14px] text-graphite">
          {messages.account.redirecting}
        </p>
      ) : (
        <>
          <form onSubmit={handleLogin} className="space-y-4">
            <Input type="email" placeholder={messages.account.email} value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input type="password" placeholder={messages.account.password} value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error && <p className="text-ember-red text-sm">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? messages.account.loggingIn : messages.account.login}
            </Button>
          </form>
          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-mist" /></div>
            <div className="relative flex justify-center text-xs"><span className="bg-fog px-2 text-graphite">{messages.common.or}</span></div>
          </div>
          <Button type="button" variant="outline" className="w-full" onClick={handleGoogleLogin} disabled={googleLoading}>
            {messages.account.google}
          </Button>
          <p className="text-center text-sm text-graphite">
            {messages.account.noAccount}{" "}
            <Link href="/account/signup" className="text-carbon-ink hover:underline">{messages.account.createAccount}</Link>
          </p>
          <p className="text-center text-sm">
            <Link href="/checkout" className="font-bold text-primary hover:underline">
              {messages.cart.checkoutGuest}
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
