import Link from "next/link";
import type { Category } from "@/lib/types/database";
import { getI18n } from "@/lib/i18n/server";
import { categoryName } from "@/lib/catalog/locale";

export async function CategoryStrip({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;
  const { locale, messages } = await getI18n();

  return (
    <nav aria-label={messages.nav.categories} className="hidden border-b border-retail-line bg-paper-white lg:block">
      <div className="mx-auto flex h-10 w-full max-w-[1440px] items-center gap-5 overflow-x-auto px-4">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/categories/${category.slug}`}
            className="shrink-0 text-[14px] font-bold tracking-[0.038em] text-slate hover:text-retail-ink"
          >
            {categoryName(category, locale)}
          </Link>
        ))}
        <Link href="/categories" className="ms-auto shrink-0 text-[14px] font-bold tracking-[0.038em] text-retail-ink">
          {messages.home.viewAll}
        </Link>
      </div>
    </nav>
  );
}
