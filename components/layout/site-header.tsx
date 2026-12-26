import { Suspense } from "react";
import { getBanners, getCategories, getCategoryBrandMap } from "@/lib/catalog";
import { getAccountMenu } from "@/lib/auth";
import { getStorefrontBranding } from "@/lib/store-settings";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { CategoryStrip } from "@/components/layout/category-strip";
import { Header } from "@/components/layout/header";
import { HeaderSkeleton } from "@/components/loading/skeletons";
import { getI18n } from "@/lib/i18n/server";
import { bannerTitle } from "@/lib/catalog/locale";

export function SiteHeader() {
  return (
    <Suspense fallback={<SiteHeaderFallback />}>
      <SiteHeaderReady />
    </Suspense>
  );
}

function SiteHeaderFallback() {
  return (
    <div className="sticky top-0 z-40">
      <div className="h-12 bg-carbon-ink" />
      <HeaderSkeleton />
    </div>
  );
}

async function SiteHeaderReady() {
  const [banners, categories, brandsByCategory, account, branding, { locale }] = await Promise.all([
    getBanners(),
    getCategories(),
    getCategoryBrandMap(),
    getAccountMenu(),
    getStorefrontBranding(),
    getI18n(),
  ]);

  return (
    <div className="sticky top-0 z-40">
      <AnnouncementBar
        branding={branding}
        messages={banners
          .filter((banner) => banner.type === "announcement")
          .map((banner) => ({
            title: bannerTitle(banner, locale),
            href: banner.link_url,
            imageUrl: banner.image_url,
          }))}
      />
      <Header categories={categories} brandsByCategory={brandsByCategory} account={account} logoUrl={branding.logoUrl} />
      <CategoryStrip categories={categories} />
    </div>
  );
}
