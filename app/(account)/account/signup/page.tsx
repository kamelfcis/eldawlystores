import { redirect } from "next/navigation";
import { getSessionRole } from "@/lib/auth";
import { loginRedirect } from "@/lib/auth/login-redirect";
import { SignupForm } from "./signup-form";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.account.signupTitle };
}

export default async function SignupPage() {
  const session = await getSessionRole();
  const destination = loginRedirect(session?.userId ?? null);
  if (destination) redirect(destination);

  return <SignupForm />;
}
