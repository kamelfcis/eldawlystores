import Link from "next/link";
import { CategoryForm, DeleteCategoryForm } from "@/components/admin/catalog-forms";
import { AdminEmpty, AdminList, AdminListCell, AdminListRow, AdminPage } from "@/components/admin/admin-ui";
import { AdminError } from "@/components/admin/admin-error";
import { Button } from "@/components/ui/button";
import { getAdminCatalog } from "@/lib/admin/queries";
import { isR2Configured } from "@/lib/storage";
import { getI18n } from "@/lib/i18n/server";
import { interpolate } from "@/lib/i18n/messages";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.admin.categoriesTitle };
}

const categoryColumns = "lg:grid-cols-[1.4fr_1fr_2fr_auto]";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const params = await searchParams;
  const { messages } = await getI18n();
  const { categories, error } = await getAdminCatalog();
  const r2Enabled = isR2Configured();
  const editing = params.edit && params.edit !== "new" ? categories.find((category) => category.id === params.edit) : undefined;
  const creating = params.edit === "new";

  return (
    <AdminPage
      title={messages.admin.categories}
      action={
        <Button asChild variant="outline">
          <Link href={creating ? "/admin/categories" : "/admin/categories?edit=new"}>
            {creating ? messages.admin.close : messages.admin.newCategory}
          </Link>
        </Button>
      }
    >
      <AdminError message={error} />
      {params.edit ? (
        <section className="rounded-[8px] border border-mist bg-paper-white p-4">
          {params.edit !== "new" && !editing ? (
            <AdminEmpty>{messages.admin.categoryMissing}</AdminEmpty>
          ) : (
            <CategoryForm category={editing} r2Enabled={r2Enabled} />
          )}
        </section>
      ) : null}
      {categories.length === 0 ? (
        <AdminEmpty>{messages.admin.noCategories}</AdminEmpty>
      ) : (
        <AdminList columns={[messages.admin.name, messages.admin.path, messages.admin.description, messages.admin.action]} gridClass={categoryColumns}>
          {categories.map((category) => (
            <AdminListRow key={category.id} gridClass={categoryColumns}>
              <AdminListCell label={messages.admin.name}>
                <span className="text-carbon-ink">{category.name_ar}{category.name_en ? ` / ${category.name_en}` : ""}</span>
              </AdminListCell>
              <AdminListCell label={messages.admin.path}>
                <span className="font-mono text-graphite">{category.slug}</span>
              </AdminListCell>
              <AdminListCell label={messages.admin.description}>
                <span className="text-graphite">{[category.description_ar, category.description_en].filter(Boolean).join(" / ") || "—"}</span>
              </AdminListCell>
              <AdminListCell label={messages.admin.action}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-graphite">{interpolate(messages.admin.sortValue, { count: category.sort_order })}</span>
                  <Link
                    href={`/admin/categories?edit=${category.id}`}
                    className="inline-flex h-10 items-center font-bold tracking-[0.038em] text-carbon-ink underline-offset-2 hover:underline"
                  >
                    {messages.admin.edit}
                  </Link>
                  <DeleteCategoryForm id={category.id} />
                </div>
              </AdminListCell>
            </AdminListRow>
          ))}
        </AdminList>
      )}
    </AdminPage>
  );
}
