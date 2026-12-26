import Link from "next/link";
import { BannerForm, DeleteBannerForm, MoveBannerForm } from "@/components/admin/catalog-forms";
import {
  AdminEmpty,
  AdminList,
  AdminListCell,
  AdminListRow,
  AdminPage,
  StatusPill,
} from "@/components/admin/admin-ui";
import { AdminError } from "@/components/admin/admin-error";
import { Button } from "@/components/ui/button";
import { getAdminBanners, getAdminCategoryOptions } from "@/lib/admin/queries";
import { isR2Configured } from "@/lib/storage";
import type { BannerType } from "@/lib/types/database";
import { getI18n } from "@/lib/i18n/server";
import type { Messages } from "@/lib/i18n/messages";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.admin.homepageTitle };
}

const bannerColumns = "lg:grid-cols-[auto_1.6fr_auto_auto]";

const editorEdgeClass: Record<BannerType, string> = {
  hero: "border-t-category-blue",
  offer: "border-t-category-teal",
  announcement: "border-t-category-amber",
};

function sections(messages: Messages): Array<{ type: BannerType; title: string; addLabel: string; helper: string }> {
  return [
    {
      type: "hero",
      title: messages.admin.heroSlider,
      addLabel: messages.admin.newSlide,
      helper: messages.admin.heroHelper,
    },
    {
      type: "offer",
      title: messages.admin.offerCards,
      addLabel: messages.admin.newOffer,
      helper: messages.admin.offerHelper,
    },
    {
      type: "announcement",
      title: messages.admin.announcementBar,
      addLabel: messages.admin.newMessage,
      helper: messages.admin.announcementHelper,
    },
  ];
}

function isBannerType(value: string | undefined): value is BannerType {
  return value === "announcement" || value === "hero" || value === "offer";
}

export default async function AdminHomepagePage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; type?: string }>;
}) {
  const params = await searchParams;
  const { messages } = await getI18n();
  const [{ banners, error }, { categories, error: categoriesError }] = await Promise.all([
    getAdminBanners(),
    getAdminCategoryOptions(),
  ]);
  const r2Enabled = isR2Configured();
  const editing = params.edit && params.edit !== "new" ? banners.find((banner) => banner.id === params.edit) : undefined;

  return (
    <AdminPage title={messages.admin.homepage}>
      <AdminError message={[error, categoriesError].filter(Boolean).join(" ") || null} />
      {params.edit && params.edit !== "new" && !editing ? <AdminEmpty>{messages.admin.bannerMissing}</AdminEmpty> : null}
      {sections(messages).map((section) => {
        const rows = banners
          .filter((banner) => banner.type === section.type)
          .sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id));
        const formOpen =
          (params.edit === "new" && isBannerType(params.type) && params.type === section.type) || editing?.type === section.type;
        return (
          <section key={section.type} id={section.type} className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[16px] font-bold text-carbon-ink">{section.title}</h2>
              <Button asChild variant={formOpen ? "outline" : "default"}>
                <Link href={formOpen ? "/admin/homepage" : `/admin/homepage?edit=new&type=${section.type}`}>
                  {formOpen ? messages.admin.close : section.addLabel}
                </Link>
              </Button>
            </div>
            <p className="text-[14px] text-graphite">{section.helper}</p>
            {formOpen ? (
              <div
                className={`rounded-[8px] border border-mist border-t-2 bg-paper-white p-4 ${editorEdgeClass[section.type]}`}
              >
                <BannerForm
                  key={editing?.type === section.type ? editing.id : `new-${section.type}`}
                  banner={editing?.type === section.type ? editing : undefined}
                  r2Enabled={r2Enabled}
                  bannerType={section.type}
                  categories={categories}
                />
              </div>
            ) : null}
            {rows.length === 0 ? (
              <AdminEmpty>{messages.admin.noItems}</AdminEmpty>
            ) : (
              <AdminList columns={[messages.admin.image, messages.admin.bannerTitle, messages.admin.status, messages.admin.action]} gridClass={bannerColumns}>
                {rows.map((banner, index) => (
                  <AdminListRow key={banner.id} gridClass={bannerColumns}>
                    <AdminListCell label={messages.admin.image}>
                      {banner.image_url ? (
                        <img src={banner.image_url} alt="" className="h-16 w-24 rounded-[8px] object-cover" />
                      ) : (
                        <div className="h-16 w-24 rounded-[8px] border border-mist bg-fog" />
                      )}
                    </AdminListCell>
                    <AdminListCell label={messages.admin.bannerTitle}>
                      <div className="min-w-0 text-[14px]">
                        <p className="text-carbon-ink">{banner.title_ar}{banner.title_en ? ` / ${banner.title_en}` : ""}</p>
                        {banner.subtitle_ar || banner.subtitle_en ? (
                          <p className="text-graphite">{[banner.subtitle_ar, banner.subtitle_en].filter(Boolean).join(" / ")}</p>
                        ) : null}
                        {banner.link_url ? <p className="truncate text-graphite">{banner.link_url}</p> : null}
                      </div>
                    </AdminListCell>
                    <AdminListCell label={messages.admin.status}>
                      <StatusPill>{banner.is_active ? messages.admin.active : messages.admin.inactive}</StatusPill>
                    </AdminListCell>
                    <AdminListCell label={messages.admin.action}>
                      <div className="flex flex-wrap items-center gap-2">
                        <MoveBannerForm id={banner.id} direction="up" disabled={index === 0} />
                        <MoveBannerForm id={banner.id} direction="down" disabled={index === rows.length - 1} />
                        <Link
                          href={`/admin/homepage?edit=${banner.id}`}
                          className="inline-flex h-10 items-center text-[14px] font-bold tracking-[0.038em] text-carbon-ink underline-offset-2 hover:underline"
                        >
                          {messages.admin.edit}
                        </Link>
                        <DeleteBannerForm id={banner.id} />
                      </div>
                    </AdminListCell>
                  </AdminListRow>
                ))}
              </AdminList>
            )}
          </section>
        );
      })}
    </AdminPage>
  );
}
