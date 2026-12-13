import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/get-i18n";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/DashboardShell";

type Enrollment = { id: string; course: { id: string; title: string } | null };

export default async function StudentDashboard() {
  const profile = await requireRole(["student"]);
  const { dict } = await getI18n();
  const t = dict.dashboard.student;

  const supabase = await createClient();
  const { data } = await supabase
    .from("enrollments")
    .select("id, course:courses(id, title)")
    .eq("student_id", profile.id)
    .order("enrolled_at", { ascending: false });
  const enrollments = (data ?? []) as unknown as Enrollment[];

  return (
    <DashboardShell profile={profile} title={t.title}>
      <h2 className="text-xl font-extrabold">{t.enrolledTitle}</h2>
      {enrollments.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-navy-200 bg-white p-8">
          <p className="font-bold">{t.enrolledEmpty}</p>
          <p className="mt-1 text-sm text-navy-600">{t.enrolledEmptyHint}</p>
          <Link href="/#courses" className="btn-primary mt-5">
            {t.browse}
          </Link>
        </div>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((item) =>
            item.course ? (
              <li key={item.id} className="rounded-xl bg-white p-5 ring-1 ring-navy-100">
                <Link href={`/courses/${item.course.id}`} className="font-bold hover:text-brand-600">
                  {item.course.title}
                </Link>
              </li>
            ) : null,
          )}
        </ul>
      )}
    </DashboardShell>
  );
}
