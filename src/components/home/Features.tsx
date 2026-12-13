import { getI18n } from "@/lib/i18n/get-i18n";

export async function Features() {
  const { dict } = await getI18n();

  return (
    <section aria-labelledby="features-title" className="bg-white py-16 sm:py-24">
      <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 id="features-title" className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:sticky lg:top-28 lg:self-start">
          {dict.features.title}
        </h2>
        <ul className="divide-y divide-navy-100 border-y border-navy-100">
          {dict.features.items.map((item) => (
            <li key={item.title} className="grid gap-1 py-6 sm:grid-cols-[14rem_1fr] sm:gap-8">
              <h3 className="font-bold">{item.title}</h3>
              <p className="text-navy-600">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
