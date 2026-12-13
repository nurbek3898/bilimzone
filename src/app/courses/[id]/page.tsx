import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getI18n } from "@/lib/i18n/get-i18n";
import { localeLabels, type Locale } from "@/lib/i18n/config";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { UUID_RE } from "@/lib/uuid";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { enroll } from "../actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string }>;
};

type CourseRow = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  level: "beginner" | "intermediate" | "advanced";
  language: Locale;
  status: "draft" | "pending" | "published" | "rejected";
  category: { name_uz: string; name_ru: string; name_en: string } | null;
  teacher: { full_name: string } | null;
};

type LessonRow = { id: string; title: string; position: number; duration_seconds: number | null };

export default async function CourseDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { status } = await searchParams;
  if (!UUID_RE.test(id) || !isSupabaseConfigured()) notFound();

  const { locale, dict } = await getI18n();
  const t = dict.course;
  const supabase = await createClient();

  const { data } = await supabase
    .from("courses")
    .select(
      "id, title, description, thumbnail_url, level, language, status, category:categories(name_uz, name_ru, name_en), teacher:profiles(full_name)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const course = data as unknown as CourseRow;

  const [lessonsRes, profile] = await Promise.all([
    supabase
      .from("course_curriculum")
      .select("id, title, position, duration_seconds")
      .eq("course_id", id)
      .order("position", { ascending: true }),
    getCurrentProfile(),
  ]);
  const lessons = (lessonsRes.data ?? []) as LessonRow[];
  const totalMinutes = Math.round(lessons.reduce((sum, l) => sum + (l.duration_seconds ?? 0), 0) / 60);

  let enrolled = false;
  if (profile?.role === "student") {
    const { data: row } = await supabase
      .from("enrollments")
      .select("id")
      .eq("course_id", id)
      .eq("student_id", profile.id)
      .maybeSingle();
    enrolled = Boolean(row);
  }

  const nameKey = `name_${locale}` as "name_uz" | "name_ru" | "name_en";

  return (
    <>
      <Navbar />
      <main className="bg-navy-50">
        <div className="bg-navy-900 text-white">
          <div className="container-page py-10">
            <p className="text-sm font-semibold text-brand-300">
              {course.category ? course.category[nameKey] : dict.courses.noCategory}
              {" · "}
              {dict.courses.levels[course.level]}
              {" · "}
              {localeLabels[course.language]}
            </p>
            <h1 className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">{course.title}</h1>
            {course.teacher && (
              <p className="mt-3 text-white/75">
                {t.teacher}: {course.teacher.full_name}
              </p>
            )}
          </div>
        </div>

        <div className="container-page grid gap-8 py-10 lg:grid-cols-[1.6fr_1fr]">
          <div>
            {status === "enrolled" && (
              <p role="status" className="mb-6 rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
                {t.justEnrolled}
              </p>
            )}
            {status === "error" && (
              <p role="alert" className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                {t.actionFailed}
              </p>
            )}
            {course.status !== "published" && (
              <p role="status" className="mb-6 rounded-lg bg-amber-100 px-4 py-3 text-sm font-medium text-amber-900">
                {t.unpublished}
              </p>
            )}

            {course.thumbnail_url && (
              <div className="relative mb-6 aspect-video overflow-hidden rounded-2xl bg-navy-800">
                <Image src={course.thumbnail_url} alt="" fill sizes="(min-width: 1024px) 700px, 100vw" className="object-cover" priority />
              </div>
            )}

            {course.description && (
              <p className="whitespace-pre-line leading-relaxed text-navy-800">{course.description}</p>
            )}

            <h2 className="mt-10 text-xl font-extrabold">{t.curriculum}</h2>
            {lessons.length === 0 ? (
              <p className="mt-3 text-navy-600">{t.noLessons}</p>
            ) : (
              <ol className="mt-4 divide-y divide-navy-100 rounded-xl bg-white ring-1 ring-navy-100">
                {lessons.map((lesson, index) => (
                  <li key={lesson.id} className="flex items-center justify-between gap-4 px-5 py-4">
                    <span className="font-semibold">
                      <span className="mr-3 text-navy-400">{index + 1}</span>
                      {lesson.title}
                    </span>
                    {lesson.duration_seconds ? (
                      <span className="shrink-0 text-sm text-navy-500">
                        {Math.max(1, Math.round(lesson.duration_seconds / 60))} {t.minutes}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ol>
            )}
          </div>

          <aside className="h-fit rounded-2xl bg-white p-6 ring-1 ring-navy-100">
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-navy-600">{t.lessons}</dt>
                <dd className="font-bold">{lessons.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-navy-600">{t.duration}</dt>
                <dd className="font-bold">{totalMinutes} {t.minutes}</dd>
              </div>
            </dl>

            <div className="mt-6">
              {!profile ? (
                <Link href={`/login?next=/courses/${course.id}`} className="btn-primary w-full">
                  {t.loginToEnroll}
                </Link>
              ) : profile.role !== "student" ? (
                <p className="text-sm text-navy-600">{t.staffNote}</p>
              ) : enrolled ? (
                <div>
                  <p className="rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-800">{t.enrolledBadge}</p>
                  <p className="mt-3 text-sm text-navy-600">{t.enrolledNote}</p>
                </div>
              ) : course.status === "published" ? (
                <form action={enroll}>
                  <input type="hidden" name="courseId" value={course.id} />
                  <button type="submit" className="btn-primary w-full">{t.enroll}</button>
                </form>
              ) : null}
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
