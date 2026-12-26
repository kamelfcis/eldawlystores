import { headers } from "next/headers";
import { getAccountMenu } from "@/lib/auth";
import { assertAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { getI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = (await headers()).get("x-doly-path") ?? "";
  if (pathname === "/admin/login") {
    return children;
  }

  await assertAdmin();
  const [{ messages }, account] = await Promise.all([getI18n(), getAccountMenu()]);
  const name = account?.name || account?.email || messages.admin.manager;

  return <AdminShell name={name}>{children}</AdminShell>;
}
