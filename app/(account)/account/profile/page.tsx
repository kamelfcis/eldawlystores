import { redirect } from "next/navigation";
import { getSessionRole } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ProfileForm } from "./profile-form";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.nav.profile };
}

export default async function ProfilePage() {
  const session = await getSessionRole();
  if (!session?.userId) redirect("/account/login");

  let email = "";

  if (isSupabaseConfigured()) {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    email = data.user?.email ?? "";
  }

  return <ProfileForm userId={session.userId} email={email} />;
}
