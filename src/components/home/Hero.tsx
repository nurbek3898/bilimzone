import Link from "next/link";
import { getI18n } from "@/lib/i18n/get-i18n";

export async function Hero() {
  const { dict } = await getI18n();
  const steps = dict.hero.steps;

  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-brand-600/20 blur-3xl"
      />
      <div className="container-page relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:py-28">
        <div className="animate-rise-in">
          <h1 className="max-w-xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            {dict.slogan}
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-white/75 sm:text-lg">
            {dict.hero.subtitle}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/#courses" className="btn-primary !px-6 !py-3.5">
              {dict.hero.ctaPrimary}
            </Link>
            <Link href="/register" className="btn-outline-light !px-6 !py-3.5">
              {dict.hero.ctaSecondary}
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
          <h2 className="text-sm font-bold text-white/90">{dict.hero.pathTitle}</h2>
          <ol className="relative mt-6 space-y-7">
            <span aria-hidden="true" className="absolute bottom-3 left-[15px] top-3 w-0.5 bg-white/10" />
            <span
              aria-hidden="true"
              className="absolute bottom-3 left-[15px] top-3 w-0.5 origin-top animate-fill-down bg-brand-400"
            />
            {steps.map((step, index) => (
              <li key={step.title} className="relative flex gap-4">
                <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-500 text-sm font-bold text-white ring-4 ring-navy-950">
                  {index + 1}
                </span>
                <div>
                  <p className="font-bold">{step.title}</p>
                  <p className="mt-0.5 text-sm text-white/65">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
