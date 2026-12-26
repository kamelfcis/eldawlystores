import { redirect } from "next/navigation";
import { getSessionRole } from "@/lib/auth";
import { AdminLoginForm } from "./login-form";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.admin.loginTitle };
}

export default async function AdminLoginPage() {
  const session = await getSessionRole();
  if (session?.role === "admin") redirect("/admin");

  return <AdminLoginForm signedInAsCustomer={Boolean(session)} />;
}
