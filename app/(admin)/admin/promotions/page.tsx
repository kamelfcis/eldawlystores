import Link from "next/link";
import { PromotionForm } from "@/components/admin/catalog-forms";
import { PromotionsList } from "@/components/admin/promotions-list";
import { AdminEmpty, AdminPage } from "@/components/admin/admin-ui";
import { AdminError } from "@/components/admin/admin-error";
import { Button } from "@/components/ui/button";
import { getAdminPromotions } from "@/lib/admin/queries";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.admin.promotionsTitle };
}

export default async function AdminPromotionsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const params = await searchParams;
  const { messages } = await getI18n();
  const { promotions, error } = await getAdminPromotions();
  const editing = params.edit && params.edit !== "new" ? promotions.find((promotion) => promotion.id === params.edit) : undefined;
  const creating = params.edit === "new";

  return (
    <AdminPage
      title={messages.admin.promotions}
      action={
        <Button asChild variant="outline">
          <Link href={creating ? "/admin/promotions" : "/admin/promotions?edit=new"}>
            {creating ? messages.admin.close : messages.admin.newPromotion}
          </Link>
        </Button>
      }
    >
      <AdminError message={error} />
      {params.edit ? (
        <section className="rounded-[8px] border border-mist bg-paper-white p-4">
          {params.edit !== "new" && !editing ? (
            <AdminEmpty>{messages.admin.promotionMissing}</AdminEmpty>
          ) : (
            <PromotionForm promotion={editing} />
          )}
        </section>
      ) : null}
      {promotions.length === 0 ? (
        <AdminEmpty>{messages.admin.noPromotions}</AdminEmpty>
      ) : (
        <PromotionsList promotions={promotions} />
      )}
    </AdminPage>
  );
}
