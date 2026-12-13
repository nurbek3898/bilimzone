import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/get-i18n";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/DashboardShell";
import { deleteCourseAsAdmin, reviewCourse } from "../actions";

type Props = { searchParams: Promise<{ status?: string }> };

type Row = {
  id: string;
  title: string;
  status: "draft" | "pending" | "published" | "rejected";
  teacher: { full_name: string } | null;
};

const ORDER: Record<Row["status"], number> = { pending: 0, draft: 1, rejected: 2, published: 3 };

export default async function AdminCoursesPage({ searchParams }: Props) {
  const profile = await requireRole(["admin"]);
  const { dict } = await getI18n();
  const t = dict.adm;
  const { status } = await searchParams;

  const supabase = await createClient();
  const { data } = await supabase
    .from("courses")
    .select("id, title, status, teacher:profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(200);
  const courses = ((data ?? []) as unknown as Row[]).sort((a, b) => ORDER[a.status] - ORDER[b.status]);

  return (
    <DashboardShell profile={profile} title={t.coursesTitle}>
      <Link href="/admin" className="text-sm font-semibold text-brand-600 hover:underline">← {t.back}</Link>

      {status === "ok" && (
        <p role="status" className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-800">{t.ok}</p>
      )}
      {status === "error" && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{t.failed}</p>
      )}

      {courses.length === 0 ? (
        <p className="mt-6 text-navy-600">{t.noCourses}</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {courses.map((course) => (
            <li key={course.id} className="rounded-xl bg-white p-5 ring-1 ring-navy-100">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Link href={`/courses/${course.id}`} className="font-bold hover:text-brand-600">{course.title}</Link>
                  <p className="text-sm text-navy-600">
                    {t.teacher}: {course.teacher?.full_name || "—"}
                  </p>
                </div>
                <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
                  {dict.dashboard.teacher.status[course.status]}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-start gap-3">
                {course.status !== "published" && (
                  <form action={reviewCourse}>
                    <input type="hidden" name="courseId" value={course.id} />
                    <input type="hidden" name="decision" value="approve" />
                    <button type="submit" className="btn-primary !py-2">{t.approve}</button>
                  </form>
                )}
                {course.status !== "rejected" && (
                  <form action={reviewCourse} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="courseId" value={course.id} />
                    <input type="hidden" name="decision" value="reject" />
                    <input
                      name="reason"
                      maxLength={500}
                      placeholder={t.reason}
                      aria-label={t.reason}
                      className="rounded-lg border border-navy-200 px-3 py-2 text-sm"
                    />
                    <button type="submit" className="btn border border-navy-200 !py-2 text-navy-800 hover:bg-navy-50">{t.reject}</button>
                  </form>
                )}
                <form action={deleteCourseAsAdmin}>
                  <input type="hidden" name="courseId" value={course.id} />
                  <button type="submit" className="btn !py-2 text-red-700 hover:bg-red-50">{t.delete}</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardShell>
  );
}
