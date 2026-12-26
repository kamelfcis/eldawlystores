import { notFound } from "next/navigation";
import { getCategoryBySlug, getProducts, getCategories, getCategoryBrandMap } from "@/lib/catalog";
import { poundsToPiasters } from "@/lib/money";
import { ProductGrid } from "@/components/product/product-grid";
import { CategoryRail } from "@/components/home/category-rail";
import { CategoryHero } from "@/components/catalog/category-hero";
import { ProductFilters } from "@/components/product/product-filters";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { getI18n } from "@/lib/i18n/server";
import { brandName, categoryDescription, categoryName } from "@/lib/catalog/locale";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    page?: string;
    sort?: string;
    brand?: string;
    min?: string;
    max?: string;
    availability?: string;
  }>;
}

const SORTS = ["price_asc", "price_desc", "newest", "rating"] as const;
type Sort = (typeof SORTS)[number];

function parseSort(value?: string): Sort | undefined {
  if (value && (SORTS as readonly string[]).includes(value)) return value as Sort;
  return undefined;
}

function poundsParamToPiasters(value?: string): number | undefined {
  if (!value || !/^\d+(\.\d+)?$/.test(value)) return undefined;
  const pounds = Number(value);
  if (!Number.isFinite(pounds)) return undefined;
  return poundsToPiasters(pounds);
}

export async function generateMetadata({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await getCategoryBySlug(slug);
  const { locale, messages } = await getI18n();
  if (!category) return { title: messages.catalog.categoryMissing };
  const brands = (await getCategoryBrandMap())[category.id] ?? [];
  const brand = brands.find((item) => item.slug === sp.brand);
  const title = categoryName(category, locale);
  return { title: brand ? `${title} ${brandName(brand, locale)}` : title };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const [{ locale, messages }, category] = await Promise.all([getI18n(), getCategoryBySlug(slug)]);
  if (!category) notFound();

  const page = Number(sp.page) || 1;
  const sort = parseSort(sp.sort);

  const brandMap = await getCategoryBrandMap();
  const categoryBrands = brandMap[category.id] ?? [];
  const activeBrand = categoryBrands.find((item) => item.slug === sp.brand) ?? null;
  const title = activeBrand
    ? `${categoryName(category, locale)} ${brandName(activeBrand, locale)}`
    : categoryName(category, locale);

  const [result, categories] = await Promise.all([
    getProducts({
      categorySlug: slug,
      brandSlug: activeBrand?.slug,
      sort,
      page,
      minPrice: poundsParamToPiasters(sp.min),
      maxPrice: poundsParamToPiasters(sp.max),
      availability: sp.availability === "in_stock" ? "in_stock" : undefined,
    }),
    getCategories(),
  ]);

  function pageHref(pageNum: number) {
    const query = new URLSearchParams();
    if (sp.sort) query.set("sort", sp.sort);
    if (activeBrand) query.set("brand", activeBrand.slug);
    if (sp.min) query.set("min", sp.min);
    if (sp.max) query.set("max", sp.max);
    if (sp.availability) query.set("availability", sp.availability);
    query.set("page", String(pageNum));
    return `/categories/${slug}?${query.toString()}`;
  }

  return (
    <div className="min-w-0">
      <Breadcrumb
        items={[
          { label: messages.nav.home, href: "/" },
          { label: categoryName(category, locale), href: activeBrand ? `/categories/${slug}` : undefined },
          ...(activeBrand ? [{ label: brandName(activeBrand, locale) }] : []),
        ]}
      />
      <CategoryHero
        title={title}
        total={result.total}
        description={activeBrand ? null : categoryDescription(category, locale)}
        imageUrl={category.image_url}
      />
      <section className="mt-2 border-t border-retail-line pt-2" aria-label={messages.home.shopByCategory}>
        <h2 className="mb-2 text-[16px] font-bold tracking-[0.038em] text-retail-ink">{messages.home.shopByCategory}</h2>
        <CategoryRail categories={categories} activeSlug={slug} showAll />
      </section>
      <div className="mt-6 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <ProductFilters
          brands={categoryBrands}
          basePath={`/categories/${slug}`}
          layout="sidebar"
          currentSort={sp.sort}
          currentBrand={activeBrand?.slug}
          currentMin={sp.min}
          currentMax={sp.max}
          currentAvailability={sp.availability}
        />
        <div className="min-w-0">
          {result.products.length === 0 ? (
            <div className="py-16 text-center text-graphite">
              <p className="text-[16px]">{messages.product.noProducts}</p>
              <a href={`/categories/${slug}`} className="mt-3 inline-block text-[14px] font-bold text-retail-ink">
                {messages.catalog.clearFilters}
              </a>
            </div>
          ) : (
            <ProductGrid products={result.products} />
          )}
          {result.totalPages > 1 ? (
            <div className="flex justify-center gap-2 pt-4">
              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
                <a
                  key={p}
                  href={pageHref(p)}
                  className={`rounded-[4px] border px-3 py-1 text-sm ${
                    p === page ? "border-carbon-ink bg-carbon-ink text-white" : "border-mist"
                  }`}
                >
                  {p}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
