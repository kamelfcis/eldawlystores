import { getI18n } from "@/lib/i18n/server";
import { localizeAdminError } from "@/lib/i18n/admin-errors";

export async function AdminError({ message }: { message: string | null | undefined }) {
  if (!message) return null;
  const { locale } = await getI18n();
  return (
    <p className="rounded-[4px] border border-mist bg-paper-white px-3 py-2 text-[14px] text-carbon-ink">
      {localizeAdminError(message, locale)}
    </p>
  );
}
