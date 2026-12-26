import Link from "next/link";
import { getBanners, getCategories, getCategoryProductRails } from "@/lib/catalog";
import { CategoryRail } from "@/components/home/category-rail";
import { HeroSection } from "@/components/home/hero-section";
import { ProductRail } from "@/components/product/product-rail";
import { getI18n } from "@/lib/i18n/server";
import { categoryName } from "@/lib/catalog/locale";

function byOrder<T extends { sort_order: number; id: string }>(rows: T[]) {
  return [...rows].sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id));
}

const sectionRule = "mt-8 pt-2 lg:mt-10";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.nav.home };
}

export default async function HomePage() {
  const [{ locale, messages }, banners, categories, rails] = await Promise.all([
    getI18n(),
    getBanners(),
    getCategories(),
    getCategoryProductRails(),
  ]);

  const heroes = byOrder(banners.filter((banner) => banner.type === "hero"));
  const offers = byOrder(banners.filter((banner) => banner.type === "offer"));
  const showHero = [...heroes, ...offers].some((banner) => (banner.image_url?.trim() ?? "").length > 0);
  const showCategories = categories.length > 0;

  return (
    <div className="-mx-4 -mt-4 min-w-0 sm:-mt-6">
      {showHero ? (
        <div className="px-0 sm:px-4">
          <HeroSection heroes={heroes} offers={offers} />
        </div>
      ) : null}
      <div className={showHero ? "store-sheet px-4 pb-6" : "px-4"}>
        {showCategories ? (
          <section aria-label={messages.home.shopByCategory}>
            <h2 className="mb-3 text-[22px] font-extrabold leading-[1.1] text-retail-ink sm:text-[28px]">{messages.home.shopByCategory}</h2>
            <CategoryRail categories={categories} autoSlide />
          </section>
        ) : null}
        {rails.map((rail, index) => {
          const separated = showCategories || index > 0;
          return (
            <section
              key={rail.category.id}
              className={separated ? `min-w-0 ${sectionRule}` : "min-w-0"}
            >
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h2 className="min-w-0 break-words text-[22px] font-extrabold leading-[1.1] text-retail-ink sm:text-[28px]">{categoryName(rail.category, locale)}</h2>
                <Link href={`/categories/${rail.category.slug}`} className="shrink-0 text-[14px] font-bold text-primary">
                  {messages.home.viewAll}
                </Link>
              </div>
              <ProductRail products={rail.products} />
            </section>
          );
        })}
      </div>
    </div>
  );
}
