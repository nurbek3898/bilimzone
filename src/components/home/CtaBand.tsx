import Link from "next/link";
import { getI18n } from "@/lib/i18n/get-i18n";

export async function CtaBand() {
  const { dict } = await getI18n();

  return (
    <section aria-labelledby="cta-title" className="bg-brand-500 py-14 text-white">
      <div className="container-page flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <h2 id="cta-title" className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {dict.cta.title}
          </h2>
          <p className="mt-2 text-white/85">{dict.cta.text}</p>
        </div>
        <Link href="/register" className="btn-light shrink-0 !px-7 !py-3.5">
          {dict.cta.button}
        </Link>
      </div>
    </section>
  );
}
