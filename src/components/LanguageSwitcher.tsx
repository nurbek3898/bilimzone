"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { locales, localeLabels, type Locale } from "@/lib/i18n/config";
import { setLocale } from "@/lib/i18n/actions";

type Props = {
  current: Locale;
  label: string;
  tone?: "light" | "dark";
};

export function LanguageSwitcher({ current, label, tone = "dark" }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function change(next: Locale) {
    if (next === current) return;
    startTransition(async () => {
      await setLocale(next);
      router.refresh();
    });
  }

  const base = tone === "light" ? "border-white/20 bg-white/5" : "border-navy-100 bg-navy-50";
  const active = tone === "light" ? "bg-white text-navy-900" : "bg-navy-900 text-white";
  const idle = tone === "light" ? "text-white/80 hover:text-white" : "text-navy-700 hover:text-navy-900";

  return (
    <div
      role="group"
      aria-label={label}
      aria-busy={pending}
      className={`inline-flex rounded-full border p-0.5 ${base} ${pending ? "opacity-70" : ""}`}
    >
      {locales.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => change(code)}
          disabled={pending}
          aria-pressed={code === current}
          lang={code}
          title={localeLabels[code]}
          className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
            code === current ? active : idle
          }`}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
