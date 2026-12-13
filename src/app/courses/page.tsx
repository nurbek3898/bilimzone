import Link from "next/link";
import { getI18n } from "@/lib/i18n/get-i18n";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { CategoryItem, CourseCard } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CourseCardItem } from "@/components/CourseCardItem";

type Props = { searchParams: Promise<{ q?: string; category?: string; level?: string }> };

const LEVELS = ["beginner", "intermediate", "advanced"] as const;

const selectClass =
  "mt-1.5 w-full rounded-xl border border-navy-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20";

export default async function CatalogPage({ searchParams }: Props) {
  const { locale, dict } = await getI18n();
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 80);
  const level = (LEVELS as readonly string[]).includes(params.level ?? "") ? params.level : undefined;
  const categorySlug = (params.category ?? "").trim();
  const nameKey = `name_${locale}` as "name_uz" | "name_ru" | "name_en";

  let categories: CategoryItem[] = [];
  let courses: CourseCard[] = [];
  const configured = isSupabaseConfigured();

  if (configured) {
    const supabase = await createClient();
    const catRes = await supabase
      .from("categories")
      .select("id, slug, name_uz, name_ru, name_en")
      .order("name_en", { ascending: true });
    categories = (catRes.data ?? []) as CategoryItem[];

    let query = supabase
      .from("courses")
      .select(
        "id, title, description, thumbnail_url, level, category:categories(name_uz, name_ru, name_en), teacher:profiles(full_name)",
      )
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(48);

    if (q) query = query.ilike("title", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
    if (level) query = query.eq("level", level);

    const category = categories.find((c) => c.slug === categorySlug);
    if (categorySlug && !category) {
      courses = [];
    } else {
      if (category) query = query.eq("category_id", category.id);
      const res = await query;
      courses = (res.data ?? []) as unknown as CourseCard[];
    }
  }

  return (
    <>
      <Navbar />
      <main className="bg-navy-50">
        <div className="bg-navy-900 text-white">
          <div className="container-page py-10">
            <h1 className="text-3xl font-extrabold tracking-tight">{dict.catalog.title}</h1>
            <p className="mt-2 text-white/75">{dict.catalog.subtitle}</p>
          </div>
        </div>

        <div className="container-page py-10">
          {!configured && (
            <p role="status" className="mb-6 rounded-lg bg-amber-100 px-4 py-3 text-sm font-medium text-amber-900">
              {dict.errors.dbNotConfigured}
            </p>
          )}

          <form method="get" className="grid gap-4 rounded-2xl bg-white p-5 ring-1 ring-navy-100 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] lg:items-end">
            <div>
              <label htmlFor="q" className="text-sm font-semibold">{dict.catalog.searchLabel}</label>
              <input
                id="q"
                name="q"
                type="search"
                defaultValue={q}
                placeholder={dict.catalog.searchPlaceholder}
                className={selectClass}
              />
            </div>
            <div>
              <label htmlFor="category" className="text-sm font-semibold">{dict.catalog.categoryLabel}</label>
              <select id="category" name="category" defaultValue={categorySlug} className={selectClass}>
                <option value="">{dict.catalog.all}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>{c[nameKey]}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="level" className="text-sm font-semibold">{dict.catalog.levelLabel}</label>
              <select id="level" name="level" defaultValue={level ?? ""} className={selectClass}>
                <option value="">{dict.catalog.all}</option>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>{dict.courses.levels[l]}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary">{dict.catalog.filter}</button>
              <Link href="/courses" className="btn border border-navy-200 text-navy-800 hover:bg-navy-50">
                {dict.catalog.reset}
              </Link>
            </div>
          </form>

          {courses.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-navy-200 bg-white p-8">
              <p className="font-bold">{dict.catalog.empty}</p>
              <p className="mt-1 text-sm text-navy-600">{dict.catalog.emptyHint}</p>
            </div>
          ) : (
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <li key={course.id}>
                  <CourseCardItem course={course} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
