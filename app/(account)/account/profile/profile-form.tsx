"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useProfile } from "@/hooks/use-profile";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { authErrorMessage } from "@/lib/auth/errors";
import {
  PASSWORD_CURRENT_REQUIRED,
  PASSWORD_MISMATCH,
  PASSWORD_TOO_SHORT,
  validatePasswordChange,
} from "@/lib/account/password-validation";
import { notify } from "@/lib/feedback/notify";
import { useI18n } from "@/components/i18n/locale-provider";

const fieldClass = "space-y-1.5";
const labelClass = "text-[14px] font-bold text-retail-ink";

function emailChangeNeedsConfirmation(requestedEmail: string, user: User | null): boolean {
  if (!user) return false;
  if (user.new_email) return true;
  return (user.email ?? "").toLowerCase() !== requestedEmail.toLowerCase();
}

function hasEmailPasswordIdentity(user: User | null): boolean {
  return (user?.identities ?? []).some((identity) => identity.provider === "email");
}

export function ProfileForm({ userId, email: sessionEmail }: { userId: string | null; email: string }) {
  const router = useRouter();
  const { locale, messages } = useI18n();
  const { data } = useProfile(userId);
  const queryClient = useQueryClient();
  const [profileDraft, setProfileDraft] = useState<{ fullName: string; phone: string } | null>(null);
  const [emailDraft, setEmailDraft] = useState<string | null>(null);
  const fullName = profileDraft?.fullName ?? data?.full_name ?? "";
  const phone = profileDraft?.phone ?? data?.phone ?? "";
  const email = emailDraft ?? sessionEmail;
  const baselineEmail = sessionEmail;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const requiresCurrentPassword = hasEmailPasswordIdentity(authUser);

  useEffect(() => {
    if (!userId) {
      router.replace("/account/login");
    }
  }, [userId, router]);

  useEffect(() => {
    if (!userId || !isSupabaseConfigured()) return;
    const supabase = createClient();
    void supabase.auth.getUser().then(({ data: userData }) => {
      setAuthUser(userData.user ?? null);
    });
  }, [userId]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!userId || !isSupabaseConfigured()) {
      setError(messages.account.saveFailed);
      return;
    }

    const nextEmail = email.trim();
    if (!nextEmail) {
      setError(messages.account.saveFailed);
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { data: updated, error: profileError } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim() || null,
          phone: phone.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", userId)
        .select("id")
        .maybeSingle();

      if (profileError || !updated) {
        setError(messages.account.saveFailed);
        return;
      }

      const emailChanged = nextEmail.toLowerCase() !== baselineEmail.trim().toLowerCase();
      if (emailChanged) {
        const { data: authData, error: emailError } = await supabase.auth.updateUser({ email: nextEmail });
        if (emailError) {
          setError(authErrorMessage(emailError, locale));
          return;
        }
        if (emailChangeNeedsConfirmation(nextEmail, authData.user)) {
          setEmailDraft(authData.user?.email ?? baselineEmail);
          notify.warning(messages.account.emailConfirmNotice);
        } else {
          setEmailDraft(null);
        }
      }

      setProfileDraft(null);
      await queryClient.invalidateQueries({ queryKey: ["profile", userId] });
      notify.success(messages.account.saved);
    } catch {
      setError(messages.account.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError("");

    if (!userId || !isSupabaseConfigured()) {
      setPasswordError(messages.account.saveFailed);
      return;
    }

    const validationError = validatePasswordChange({
      currentPassword,
      newPassword,
      confirmPassword,
      requiresCurrent: requiresCurrentPassword,
    });
    if (validationError) {
      setPasswordError(
        validationError === PASSWORD_TOO_SHORT
          ? messages.auth.weakPassword
          : validationError === PASSWORD_MISMATCH
            ? messages.account.passwordMismatch
            : validationError === PASSWORD_CURRENT_REQUIRED
              ? messages.account.passwordCurrentRequired
              : messages.account.passwordSame
      );
      return;
    }

    setPasswordSaving(true);
    try {
      const supabase = createClient();
      const loginEmail = authUser?.email ?? baselineEmail;

      if (requiresCurrentPassword) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: loginEmail,
          password: currentPassword,
        });
        if (signInError) {
          setPasswordError(authErrorMessage(signInError, locale));
          return;
        }
      }

      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) {
        setPasswordError(authErrorMessage(updateError, locale));
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      notify.success(messages.account.passwordChanged);
      const { data: userData } = await supabase.auth.getUser();
      setAuthUser(userData.user ?? null);
    } catch {
      setPasswordError(messages.account.saveFailed);
    } finally {
      setPasswordSaving(false);
    }
  }

  if (!userId) return null;

  return (
    <div className="max-w-md space-y-6">
      <h1 className="text-2xl font-bold text-retail-ink">{messages.nav.profile}</h1>

      <Card className="border-retail-line">
        <CardHeader>
          <CardTitle className="text-base text-retail-ink">{messages.account.personalData}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className={fieldClass}>
              <label htmlFor="profile-full-name" className={labelClass}>
                {messages.account.fullName}
              </label>
              <Input
                id="profile-full-name"
                value={fullName}
                onChange={(e) =>
                  setProfileDraft((current) => ({
                    fullName: e.target.value,
                    phone: current?.phone ?? data?.phone ?? "",
                  }))
                }
                autoComplete="name"
                className="h-10"
              />
            </div>
            <div className={fieldClass}>
              <label htmlFor="profile-phone" className={labelClass}>
                {messages.account.phone}
              </label>
              <Input
                id="profile-phone"
                value={phone}
                onChange={(e) =>
                  setProfileDraft((current) => ({
                    fullName: current?.fullName ?? data?.full_name ?? "",
                    phone: e.target.value,
                  }))
                }
                inputMode="tel"
                dir="ltr"
                autoComplete="tel"
                className="h-10"
              />
            </div>
            <div className={fieldClass}>
              <label htmlFor="profile-email" className={labelClass}>
                {messages.account.email}
              </label>
              <Input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmailDraft(e.target.value)}
                dir="ltr"
                autoComplete="email"
                className="h-10"
              />
            </div>
            {error ? <p className="text-sm text-ember-red">{error}</p> : null}
            <Button type="submit" disabled={saving} className="h-10 min-h-10">
              {saving ? messages.account.saving : messages.common.save}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-retail-line">
        <CardHeader>
          <CardTitle className="text-base text-retail-ink">{messages.account.changePassword}</CardTitle>
        </CardHeader>
        <CardContent>
          {!requiresCurrentPassword ? (
            <p className="mb-4 text-[14px] text-graphite">{messages.account.googlePasswordNotice}</p>
          ) : null}
          <form onSubmit={handlePasswordChange} className="space-y-4">
            {requiresCurrentPassword ? (
              <div className={fieldClass}>
                <label htmlFor="profile-current-password" className={labelClass}>
                  {messages.account.currentPassword}
                </label>
                <Input
                  id="profile-current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                  className="h-10"
                />
              </div>
            ) : null}
            <div className={fieldClass}>
              <label htmlFor="profile-new-password" className={labelClass}>
                {messages.account.newPassword}
              </label>
              <Input
                id="profile-new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                className="h-10"
              />
            </div>
            <div className={fieldClass}>
              <label htmlFor="profile-confirm-password" className={labelClass}>
                {messages.account.confirmPassword}
              </label>
              <Input
                id="profile-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                className="h-10"
              />
            </div>
            {passwordError ? <p className="text-sm text-ember-red">{passwordError}</p> : null}
            <Button type="submit" disabled={passwordSaving} className="h-10 min-h-10">
              {passwordSaving ? messages.account.updating : messages.account.updatePassword}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
