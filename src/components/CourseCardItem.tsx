import Image from "next/image";
import Link from "next/link";
import { getI18n } from "@/lib/i18n/get-i18n";
import type { CourseCard } from "@/lib/data";

export async function CourseCardItem({ course }: { course: CourseCard }) {
  const { locale, dict } = await getI18n();
  const nameKey = `name_${locale}` as "name_uz" | "name_ru" | "name_en";

  return (
    <Link
      href={`/courses/${course.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-navy-100 transition-shadow hover:shadow-lg hover:shadow-navy-900/10"
    >
      <div className="relative aspect-video bg-navy-800">
        {course.thumbnail_url ? (
          <Image
            src={course.thumbnail_url}
            alt=""
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center bg-gradient-to-br from-navy-800 to-navy-950 text-5xl font-extrabold text-white/30">
            {course.title.slice(0, 1).toUpperCase()}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-brand-600">
          {course.category ? course.category[nameKey] : dict.courses.noCategory}
          {" · "}
          {dict.courses.levels[course.level]}
        </p>
        <h3 className="mt-2 text-lg font-bold leading-snug">{course.title}</h3>
        {course.description && (
          <p className="mt-2 line-clamp-2 text-sm text-navy-600">{course.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm">
          <span className="truncate text-navy-600">
            {course.teacher ? `${dict.courses.teacher}: ${course.teacher.full_name}` : ""}
          </span>
          <span className="shrink-0 font-semibold text-brand-600 group-hover:underline">
            {dict.courses.open}
          </span>
        </div>
      </div>
    </Link>
  );
}
