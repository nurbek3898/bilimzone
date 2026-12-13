import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/get-i18n";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/DashboardShell";

type CourseRow = {
  id: string;
  title: string;
  status: "draft" | "pending" | "published" | "rejected";
};

export default async function TeacherDashboard() {
  const profile = await requireRole(["teacher"]);
  const { dict } = await getI18n();
  const t = dict.dashboard.teacher;

  const supabase = await createClient();
  const { data } = await supabase
    .from("courses")
    .select("id, title, status")
    .eq("teacher_id", profile.id)
    .order("created_at", { ascending: false });
  const courses = (data ?? []) as CourseRow[];

  return (
    <DashboardShell profile={profile} title={t.title}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-extrabold">{t.coursesTitle}</h2>
        <Link href="/teacher/courses/new" className="btn-primary">
          {dict.tcourse.createButton}
        </Link>
      </div>
      {courses.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-navy-200 bg-white p-8">
          <p className="font-bold">{t.coursesEmpty}</p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-navy-100 rounded-xl bg-white ring-1 ring-navy-100">
          {courses.map((course) => (
            <li key={course.id} className="flex items-center justify-between gap-4 px-5 py-4">
              <Link href={`/teacher/courses/${course.id}`} className="font-bold hover:text-brand-600">
                {course.title}
              </Link>
              <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
                {t.status[course.status]}
              </span>
            </li>
          ))}
        </ul>
      )}
    </DashboardShell>
  );
}
