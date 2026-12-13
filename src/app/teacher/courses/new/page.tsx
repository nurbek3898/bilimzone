import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/get-i18n";
import { createClient } from "@/lib/supabase/server";
import type { CategoryItem } from "@/lib/data";
import { DashboardShell } from "@/components/DashboardShell";
import { CourseForm } from "@/components/CourseForm";

export default async function NewCoursePage() {
  const profile = await requireRole(["teacher"]);
  const { locale, dict } = await getI18n();
  const nameKey = `name_${locale}` as "name_uz" | "name_ru" | "name_en";

  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, slug, name_uz, name_ru, name_en")
    .order("name_en", { ascending: true });
  const categories = ((data ?? []) as CategoryItem[]).map((c) => ({ id: c.id, label: c[nameKey] }));

  return (
    <DashboardShell profile={profile} title={dict.tcourse.newTitle}>
      <Link href="/teacher" className="text-sm font-semibold text-brand-600 hover:underline">
        ← {dict.tcourse.back}
      </Link>
      <div className="mt-4 max-w-2xl rounded-2xl bg-white p-7 ring-1 ring-navy-100 sm:p-9">
        <CourseForm
          mode="create"
          labels={dict.tcourse}
          submitting={dict.auth.submitting}
          categories={categories}
          levels={dict.courses.levels}
        />
      </div>
    </DashboardShell>
  );
}
