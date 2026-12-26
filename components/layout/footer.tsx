import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import { getStoreWhatsapp } from "@/lib/store-settings";
import { getI18n } from "@/lib/i18n/server";
import { categoryName } from "@/lib/catalog/locale";

export async function Footer() {
  const [{ locale, messages }, categories, whatsapp] = await Promise.all([
    getI18n(),
    getCategories(),
    getStoreWhatsapp(),
  ]);
  const whatsappHref = whatsapp ? `https://wa.me/20${whatsapp.slice(1)}` : null;

  return (
    <footer className="mt-auto border-t border-mist bg-paper-white">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-8">
        <div className="grid grid-cols-1 gap-8 text-sm sm:grid-cols-3">
          <div>
            <h3 className="mb-3 font-semibold text-retail-ink">Doly Stores</h3>
            <p className="text-graphite">{messages.footer.tagline}</p>
            <p className="mt-2 text-graphite">{messages.footer.cod}</p>
          </div>
          <div>
            <h3 className="mb-3 font-semibold text-retail-ink">{messages.footer.categories}</h3>
            <ul className="space-y-2 text-graphite">
              {categories.length > 0 ? (
                categories.slice(0, 8).map((category) => (
                  <li key={category.id}>
                    <Link href={`/categories/${category.slug}`} className="hover:text-carbon-ink">
                      {categoryName(category, locale)}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link href="/products" className="hover:text-carbon-ink">
                    {messages.footer.allProducts}
                  </Link>
                </li>
              )}
              <li>
                <Link href="/products" className="hover:text-carbon-ink">
                  {messages.footer.allProducts}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="mb-3 font-semibold text-retail-ink">{messages.footer.help}</h3>
            <ul className="space-y-2 text-graphite">
              <li>{messages.footer.shipping}</li>
              <li>{messages.footer.returns}</li>
              <li>
                <Link href="/account/login" className="text-[13px] text-graphite hover:text-carbon-ink">
                  {messages.footer.optionalAccount}
                </Link>
              </li>
            </ul>
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-retail-line px-4 py-2 text-[14px] font-bold text-retail-ink hover:bg-fog"
              >
                {messages.footer.whatsapp}
              </a>
            ) : null}
          </div>
        </div>
        <div className="mt-8 border-t border-mist pt-4 text-center text-xs text-graphite">
          © {new Date().getFullYear()} Doly Stores. {messages.footer.rights}
        </div>
      </div>
    </footer>
  );
}
