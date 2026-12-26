import Link from "next/link";
import { BrandForm, DeleteBrandForm } from "@/components/admin/catalog-forms";
import { AdminEmpty, AdminList, AdminListCell, AdminListRow, AdminPage } from "@/components/admin/admin-ui";
import { AdminError } from "@/components/admin/admin-error";
import { Button } from "@/components/ui/button";
import { getAdminCatalog } from "@/lib/admin/queries";
import { isR2Configured } from "@/lib/storage";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.admin.brandsTitle };
}

const brandColumns = "lg:grid-cols-[auto_1.4fr_1fr_auto]";

export default async function AdminBrandsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const params = await searchParams;
  const { messages } = await getI18n();
  const { brands, error } = await getAdminCatalog();
  const r2Enabled = isR2Configured();
  const editing = params.edit && params.edit !== "new" ? brands.find((brand) => brand.id === params.edit) : undefined;
  const creating = params.edit === "new";

  return (
    <AdminPage
      title={messages.admin.brands}
      action={
        <Button asChild variant="outline">
          <Link href={creating ? "/admin/brands" : "/admin/brands?edit=new"}>
            {creating ? messages.admin.close : messages.admin.newBrand}
          </Link>
        </Button>
      }
    >
      <AdminError message={error} />
      {params.edit ? (
        <section className="rounded-[8px] border border-mist bg-paper-white p-4">
          {params.edit !== "new" && !editing ? (
            <AdminEmpty>{messages.admin.brandMissing}</AdminEmpty>
          ) : (
            <BrandForm brand={editing} r2Enabled={r2Enabled} />
          )}
        </section>
      ) : null}
      {brands.length === 0 ? (
        <AdminEmpty>{messages.admin.noBrands}</AdminEmpty>
      ) : (
        <AdminList columns={[messages.admin.logo, messages.admin.name, messages.admin.path, messages.admin.action]} gridClass={brandColumns}>
          {brands.map((brand) => (
            <AdminListRow key={brand.id} gridClass={brandColumns}>
              <AdminListCell label={messages.admin.logo}>
                {brand.logo_url ? (
                  <img src={brand.logo_url} alt="" className="h-10 w-10 rounded-[8px] object-cover" />
                ) : (
                  <span className="block h-10 w-10 rounded-[8px] bg-fog" />
                )}
              </AdminListCell>
              <AdminListCell label={messages.admin.name}>
                <span className="text-carbon-ink">{brand.name}{brand.name_ar ? ` / ${brand.name_ar}` : ""}</span>
              </AdminListCell>
              <AdminListCell label={messages.admin.path}>
                <span className="font-mono text-graphite">{brand.slug}</span>
              </AdminListCell>
              <AdminListCell label={messages.admin.action}>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/brands?edit=${brand.id}`}
                    className="inline-flex h-10 items-center font-bold tracking-[0.038em] text-carbon-ink underline-offset-2 hover:underline"
                  >
                    {messages.admin.edit}
                  </Link>
                  <DeleteBrandForm id={brand.id} />
                </div>
              </AdminListCell>
            </AdminListRow>
          ))}
        </AdminList>
      )}
    </AdminPage>
  );
}
