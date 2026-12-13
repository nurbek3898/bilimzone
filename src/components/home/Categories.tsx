import Link from "next/link";
import { getI18n } from "@/lib/i18n/get-i18n";
import type { CategoryItem } from "@/lib/data";

export async function Categories({ categories }: { categories: CategoryItem[] }) {
  const { locale, dict } = await getI18n();

  return (
    <section id="categories" aria-labelledby="categories-title" className="bg-white py-16 sm:py-20">
      <div className="container-page">
        <h2 id="categories-title" className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {dict.categories.title}
        </h2>
        <p className="mt-3 text-navy-600">{dict.categories.subtitle}</p>

        {categories.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-navy-200 bg-navy-50 p-8">
            <p className="font-bold">{dict.categories.empty}</p>
            <p className="mt-1 text-sm text-navy-600">{dict.categories.emptyHint}</p>
          </div>
        ) : (
          <ul className="mt-8 flex flex-wrap gap-3">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/courses?category=${encodeURIComponent(category.slug)}`}
                  className="inline-flex rounded-full border border-navy-200 px-5 py-2.5 text-sm font-semibold text-navy-800 transition-colors hover:border-brand-500 hover:bg-brand-500 hover:text-white"
                >
                  {category[`name_${locale}` as "name_uz" | "name_ru" | "name_en"]}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
