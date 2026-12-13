import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/get-i18n";
import { createClient } from "@/lib/supabase/server";
import { UUID_RE } from "@/lib/uuid";
import type { CategoryItem } from "@/lib/data";
import { DashboardShell } from "@/components/DashboardShell";
import { CourseForm } from "@/components/CourseForm";
import { addLesson, deleteCourse, deleteLesson, submitForReview } from "../../actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string }>;
};

type CourseRow = {
  id: string;
  title: string;
  description: string | null;
  category_id: string | null;
  level: string;
  language: string;
  thumbnail_url: string | null;
  status: "draft" | "pending" | "published" | "rejected";
  rejection_reason: string | null;
};
type LessonRow = { id: string; title: string; position: number; duration_seconds: number | null };
type StudentRow = { id: string; student: { full_name: string } | null };

const inputClass =
  "mt-1.5 w-full rounded-xl border border-navy-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20";

export default async function ManageCoursePage({ params, searchParams }: Props) {
  const { id } = await params;
  const { status } = await searchParams;
  if (!UUID_RE.test(id)) notFound();

  const profile = await requireRole(["teacher"]);
  const { locale, dict } = await getI18n();
  const t = dict.tcourse;
  const nameKey = `name_${locale}` as "name_uz" | "name_ru" | "name_en";

  const supabase = await createClient();
  const { data } = await supabase
    .from("courses")
    .select("id, title, description, category_id, level, language, thumbnail_url, status, rejection_reason")
    .eq("id", id)
    .eq("teacher_id", profile.id)
    .maybeSingle();
  if (!data) notFound();
  const course = data as CourseRow;

  const [catRes, lessonRes, studentRes] = await Promise.all([
    supabase.from("categories").select("id, slug, name_uz, name_ru, name_en").order("name_en", { ascending: true }),
    supabase
      .from("lessons")
      .select("id, title, position, duration_seconds")
      .eq("course_id", id)
      .order("position", { ascending: true }),
    supabase.from("enrollments").select("id, student:profiles(full_name)").eq("course_id", id),
  ]);
  const categories = ((catRes.data ?? []) as CategoryItem[]).map((c) => ({ id: c.id, label: c[nameKey] }));
  const lessons = (lessonRes.data ?? []) as LessonRow[];
  const students = (studentRes.data ?? []) as unknown as StudentRow[];

  const messages: Record<string, { ok: boolean; text: string }> = {
    submitted: { ok: true, text: t.submitted },
    "need-lesson": { ok: false, text: t.needLesson },
    "lesson-added": { ok: true, text: t.lessonAdded },
    "lesson-deleted": { ok: true, text: t.lessonDeleted },
    "lesson-error": { ok: false, text: t.lessonFailed },
    error: { ok: false, text: t.errors.generic },
  };
  const message = status ? messages[status] : undefined;
  const canSubmit = course.status === "draft" || course.status === "rejected";

  return (
    <DashboardShell profile={profile} title={t.editTitle}>
      <Link href="/teacher" className="text-sm font-semibold text-brand-600 hover:underline">
        ← {t.back}
      </Link>

      {message && (
        <p
          role={message.ok ? "status" : "alert"}
          className={`mt-4 rounded-lg px-4 py-3 text-sm font-medium ${message.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}
        >
          {message.text}
        </p>
      )}

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <section className="rounded-2xl bg-white p-7 ring-1 ring-navy-100 sm:p-9">
            <CourseForm
              mode="edit"
              labels={t}
              submitting={dict.auth.submitting}
              categories={categories}
              levels={dict.courses.levels}
              courseId={course.id}
              initial={{
                title: course.title,
                description: course.description ?? "",
                categoryId: course.category_id ?? "",
                level: course.level,
                language: course.language,
                thumbnailUrl: course.thumbnail_url,
              }}
            />
          </section>

          <section className="rounded-2xl bg-white p-7 ring-1 ring-navy-100 sm:p-9">
            <h2 className="text-xl font-extrabold">{t.lessonsTitle}</h2>
            {lessons.length === 0 ? (
              <p className="mt-3 text-navy-600">{t.noLessons}</p>
            ) : (
              <ol className="mt-4 divide-y divide-navy-100 rounded-xl ring-1 ring-navy-100">
                {lessons.map((lesson, index) => (
                  <li key={lesson.id} className="flex items-center justify-between gap-4 px-4 py-3">
                    <span className="font-semibold">
                      <span className="mr-3 text-navy-400">{index + 1}</span>
                      {lesson.title}
                      {lesson.duration_seconds ? (
                        <span className="ml-2 text-sm font-normal text-navy-500">
                          · {Math.max(1, Math.round(lesson.duration_seconds / 60))} {dict.course.minutes}
                        </span>
                      ) : null}
                    </span>
                    <form action={deleteLesson}>
                      <input type="hidden" name="courseId" value={course.id} />
                      <input type="hidden" name="lessonId" value={lesson.id} />
                      <button type="submit" className="text-sm font-semibold text-red-700 hover:underline">
                        {t.deleteLesson}
                      </button>
                    </form>
                  </li>
                ))}
              </ol>
            )}

            <form action={addLesson} className="mt-6 space-y-4 border-t border-navy-100 pt-6">
              <input type="hidden" name="courseId" value={course.id} />
              <div>
                <label htmlFor="lesson-title" className="text-sm font-semibold">{t.lessonTitle}</label>
                <input id="lesson-title" name="title" required maxLength={160} className={inputClass} />
              </div>
              <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
                <div>
                  <label htmlFor="lesson-video" className="text-sm font-semibold">{t.lessonVideo}</label>
                  <input id="lesson-video" name="videoUrl" type="url" required placeholder="https://" className={inputClass} />
                </div>
                <div>
                  <label htmlFor="lesson-minutes" className="text-sm font-semibold">{t.lessonMinutes}</label>
                  <input id="lesson-minutes" name="minutes" type="number" min={0} max={1000} defaultValue={0} className={inputClass} />
                </div>
              </div>
              <button type="submit" className="btn-primary">{t.addLesson}</button>
            </form>
          </section>
        </div>

        <div className="space-y-8">
          <section className="rounded-2xl bg-white p-6 ring-1 ring-navy-100">
            <p className="text-sm text-navy-600">{t.statusLabel}</p>
            <p className="mt-1 text-lg font-extrabold">{dict.dashboard.teacher.status[course.status]}</p>
            {course.status === "rejected" && course.rejection_reason && (
              <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
                <span className="font-semibold">{t.rejectedReason}:</span> {course.rejection_reason}
              </p>
            )}
            {canSubmit && (
              <form action={submitForReview} className="mt-4">
                <input type="hidden" name="courseId" value={course.id} />
                <button type="submit" className="btn-primary w-full">{t.submitReview}</button>
                <p className="mt-2 text-xs text-navy-500">{t.reviewHint}</p>
              </form>
            )}
            {course.status === "published" && (
              <Link href={`/courses/${course.id}`} className="mt-4 inline-block text-sm font-semibold text-brand-600 hover:underline">
                {dict.courses.open}
              </Link>
            )}
          </section>

          <section className="rounded-2xl bg-white p-6 ring-1 ring-navy-100">
            <h2 className="text-lg font-extrabold">{t.studentsTitle}</h2>
            {students.length === 0 ? (
              <p className="mt-3 text-sm text-navy-600">{t.noStudents}</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm">
                {students.map((s) => (
                  <li key={s.id} className="font-medium">{s.student?.full_name || "—"}</li>
                ))}
              </ul>
            )}
          </section>

          <details className="rounded-2xl bg-white p-6 ring-1 ring-navy-100">
            <summary className="cursor-pointer font-semibold text-red-700">{t.dangerSummary}</summary>
            <p className="mt-3 text-sm text-navy-600">{t.dangerText}</p>
            <form action={deleteCourse} className="mt-4">
              <input type="hidden" name="courseId" value={course.id} />
              <button type="submit" className="btn bg-red-600 text-white hover:bg-red-700">{t.deleteConfirm}</button>
            </form>
          </details>
        </div>
      </div>
    </DashboardShell>
  );
}
