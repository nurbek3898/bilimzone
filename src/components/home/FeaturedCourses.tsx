import Link from "next/link";
import { getI18n } from "@/lib/i18n/get-i18n";
import type { CourseCard } from "@/lib/data";
import { CourseCardItem } from "@/components/CourseCardItem";

export async function FeaturedCourses({ courses }: { courses: CourseCard[] }) {
  const { dict } = await getI18n();

  return (
    <section id="courses" aria-labelledby="courses-title" className="bg-navy-50 py-16 sm:py-20">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="courses-title" className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {dict.courses.title}
            </h2>
            <p className="mt-3 text-navy-600">{dict.courses.subtitle}</p>
          </div>
          <Link href="/courses" className="btn-primary">
            {dict.catalog.title}
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-navy-200 bg-white p-8">
            <p className="font-bold">{dict.courses.empty}</p>
            <p className="mt-1 text-sm text-navy-600">{dict.courses.emptyHint}</p>
          </div>
        ) : (
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <li key={course.id}>
                <CourseCardItem course={course} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
