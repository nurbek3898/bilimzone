import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/get-i18n";
import { createClient } from "@/lib/supabase/server";
import type { CategoryItem } from "@/lib/data";
import { DashboardShell } from "@/components/DashboardShell";
import { createCategory, deleteCategory } from "../actions";

type Props = { searchParams: Promise<{ status?: string }> };

const inputClass =
  "mt-1.5 w-full rounded-xl border border-navy-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20";

export default async function AdminCategoriesPage({ searchParams }: Props) {
  const profile = await requireRole(["admin"]);
  const { locale, dict } = await getI18n();
  const t = dict.adm;
  const { status } = await searchParams;
  const nameKey = `name_${locale}` as "name_uz" | "name_ru" | "name_en";

  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, slug, name_uz, name_ru, name_en")
    .order("name_en", { ascending: true });
  const categories = (data ?? []) as CategoryItem[];

  return (
    <DashboardShell profile={profile} title={t.categoriesTitle}>
      <Link href="/admin" className="text-sm font-semibold text-brand-600 hover:underline">← {t.back}</Link>

      {status === "ok" && (
        <p role="status" className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-800">{t.ok}</p>
      )}
      {status === "error" && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{t.failed}</p>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <section>
          {categories.length === 0 ? (
            <p className="text-navy-600">{t.noCategories}</p>
          ) : (
            <ul className="divide-y divide-navy-100 rounded-xl bg-white ring-1 ring-navy-100">
              {categories.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-4 px-5 py-3">
                  <span>
                    <span className="font-bold">{c[nameKey]}</span>
                    <span className="ml-2 text-sm text-navy-500">{c.slug}</span>
                  </span>
                  <form action={deleteCategory}>
                    <input type="hidden" name="categoryId" value={c.id} />
                    <button type="submit" className="text-sm font-semibold text-red-700 hover:underline">{t.delete}</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>

        <form action={createCategory} className="h-fit space-y-4 rounded-2xl bg-white p-6 ring-1 ring-navy-100">
          <div>
            <label htmlFor="slug" className="text-sm font-semibold">{t.slug}</label>
            <input id="slug" name="slug" required pattern="[a-z0-9\-]{2,40}" className={inputClass} />
          </div>
          <div>
            <label htmlFor="nameUz" className="text-sm font-semibold">{t.nameUz}</label>
            <input id="nameUz" name="nameUz" required maxLength={60} className={inputClass} />
          </div>
          <div>
            <label htmlFor="nameRu" className="text-sm font-semibold">{t.nameRu}</label>
            <input id="nameRu" name="nameRu" required maxLength={60} className={inputClass} />
          </div>
          <div>
            <label htmlFor="nameEn" className="text-sm font-semibold">{t.nameEn}</label>
            <input id="nameEn" name="nameEn" required maxLength={60} className={inputClass} />
          </div>
          <button type="submit" className="btn-primary">{t.add}</button>
        </form>
      </div>
    </DashboardShell>
  );
}
