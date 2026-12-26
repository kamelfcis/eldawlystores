"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authErrorMessage } from "@/lib/auth/errors";
import { notify } from "@/lib/feedback/notify";
import { continueWithGoogle } from "@/lib/auth/google";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useI18n } from "@/components/i18n/locale-provider";

export function SignupForm() {
  const router = useRouter();
  const { locale, messages } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!isSupabaseConfigured()) {
      setError(messages.account.signupUnavailable);
      setLoading(false);
      return;
    }

    try {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (authError) {
        setError(authErrorMessage(authError, locale));
        return;
      }
      const confirmed = Boolean(data.user?.email_confirmed_at);
      if (data.session && confirmed) {
        router.push("/account");
        return;
      }
      if (data.session) {
        await supabase.auth.signOut();
      }
      notify.info(messages.account.signupConfirm);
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
    <div className="max-w-md mx-auto space-y-6 py-8">
      <h1 className="text-2xl font-bold text-center">{messages.account.signupTitle}</h1>
      <p className="text-center text-[14px] text-graphite">{messages.account.signupLead}</p>
      <form onSubmit={handleSignup} className="space-y-4">
        <Input placeholder={messages.checkout.fullName} value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        <Input type="email" placeholder={messages.account.email} value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input type="password" placeholder={messages.account.passwordHint} value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
        {error && <p className="text-ember-red text-sm">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? messages.account.signingUp : messages.account.signupTitle}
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
        {messages.account.haveAccount}{" "}
        <Link href="/account/login" className="text-carbon-ink hover:underline">{messages.account.loginTitle}</Link>
      </p>
    </div>
  );
}
