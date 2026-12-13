import Link from "next/link";
import { getI18n } from "@/lib/i18n/get-i18n";

export async function TeacherSection() {
  const { dict } = await getI18n();

  return (
    <section id="teachers" aria-labelledby="teachers-title" className="bg-navy-900 py-16 text-white sm:py-20">
      <div className="container-page grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h2 id="teachers-title" className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {dict.teachers.title}
          </h2>
          <p className="mt-4 max-w-md text-white/75">{dict.teachers.text}</p>
          <Link href="/register?role=teacher" className="btn-primary mt-8">
            {dict.teachers.cta}
          </Link>
        </div>
        <ul className="space-y-4">
          {dict.teachers.points.map((point) => (
            <li key={point} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <svg className="mt-0.5 shrink-0 text-brand-400" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10.5l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
