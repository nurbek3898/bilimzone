import { getI18n } from "@/lib/i18n/get-i18n";
import type { PlatformStats } from "@/lib/data";

export async function Stats({ stats }: { stats: PlatformStats | null }) {
  if (!stats) return null;
  const { locale, dict } = await getI18n();
  const fmt = new Intl.NumberFormat(locale === "uz" ? "uz-UZ" : locale);

  const items = [
    { label: dict.stats.courses, value: stats.courses },
    { label: dict.stats.students, value: stats.students },
    { label: dict.stats.teachers, value: stats.teachers },
    { label: dict.stats.lessons, value: stats.lessons },
  ];

  return (
    <section aria-labelledby="stats-title" className="border-b border-navy-100 bg-white">
      <div className="container-page py-10">
        <h2 id="stats-title" className="sr-only">
          {dict.stats.title}
        </h2>
        <dl className="grid grid-cols-2 gap-y-8 sm:grid-cols-4">
          {items.map((item) => (
            <div key={item.label} className="sm:border-l sm:border-navy-100 sm:pl-6 sm:first:border-l-0 sm:first:pl-0">
              <dd className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
                {fmt.format(item.value)}
              </dd>
              <dt className="mt-1 text-sm font-medium text-navy-500">{item.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
