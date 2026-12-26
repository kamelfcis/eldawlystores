"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { useI18n } from "@/components/i18n/locale-provider";
import { authErrorMessage } from "@/lib/auth/errors";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function AdminLoginForm({ signedInAsCustomer }: { signedInAsCustomer: boolean }) {
  const { locale, messages } = useI18n();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(signedInAsCustomer ? messages.admin.notAdmin : "");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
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

      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (roleRow?.role !== "admin") {
        await supabase.auth.signOut();
        setError(messages.admin.notAdmin);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError(authErrorMessage(null, locale));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-fog px-4">
      <div className="w-full max-w-md space-y-6 rounded-[16px] border border-mist bg-paper-white p-6 shadow-[0_8px_24px_rgb(29_29_31/0.06)]">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[16px] font-bold tracking-[0.057em] text-carbon-ink">Doly</p>
          <LanguageSwitcher compact />
        </div>
        <div className="space-y-2">
          <h1 className="text-[24px] font-bold text-carbon-ink">{messages.admin.loginTitle}</h1>
          <p className="text-[14px] text-graphite">{messages.admin.loginLead}</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            type="email"
            autoComplete="username"
            placeholder={messages.account.email}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <Input
            type="password"
            autoComplete="current-password"
            placeholder={messages.account.password}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error ? <p className="text-sm text-ember-red">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? messages.admin.loggingIn : messages.admin.login}
          </Button>
        </form>
        <p className="text-center text-sm text-graphite">
          <Link href="/" className="text-carbon-ink hover:underline">
            {messages.admin.backToStore}
          </Link>
        </p>
      </div>
    </div>
  );
}
