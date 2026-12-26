import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n/server";
import { categoryName } from "@/lib/catalog/locale";

export async function generateMetadata() {
  const { messages } = await getI18n();
  return { title: messages.catalog.categories };
}

export default async function CategoriesPage() {
  const [{ locale, messages }, categories] = await Promise.all([getI18n(), getCategories()]);

  return (
    <div className="min-w-0">
      <h1 className="text-[24px] font-bold text-retail-ink">{messages.catalog.categories}</h1>
      {categories.length === 0 ? (
        <p className="mt-6 border-t border-retail-line pt-6 text-[16px] text-retail-ink">{messages.catalog.noCategories}</p>
      ) : (
        <ul className="mt-6 divide-y divide-retail-line border-y border-retail-line">
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/categories/${category.slug}`}
                className="block py-4 text-[16px] text-retail-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-retail-ink"
              >
                {categoryName(category, locale)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
