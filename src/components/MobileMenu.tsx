"use client";

import { useState } from "react";
import Link from "next/link";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { signOut } from "@/app/auth/actions";
import type { Locale } from "@/lib/i18n/config";

type Props = {
  links: { href: string; label: string }[];
  locale: Locale;
  signedIn: boolean;
  dashboardHref: string;
  labels: {
    open: string;
    close: string;
    language: string;
    login: string;
    register: string;
    dashboard: string;
    profile: string;
    logout: string;
  };
};

export function MobileMenu({ links, locale, signedIn, dashboardHref, labels }: Props) {
  const [open, setOpen] = useState(false);

  const allLinks = signedIn
    ? [
        ...links,
        { href: dashboardHref, label: labels.dashboard },
        { href: "/profile", label: labels.profile },
      ]
    : links;

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? labels.close : labels.open}
        className="grid h-10 w-10 place-items-center rounded-lg border border-white/20 text-white"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          {open ? (
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          )}
        </svg>
      </button>

      {open && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full border-t border-white/10 bg-navy-950 px-5 pb-6 pt-4 shadow-xl"
        >
          <nav className="flex flex-col gap-1">
            {allLinks.map((link) => (
              <Link
                key={link.href + link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-semibold text-white/90 hover:bg-white/10"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <LanguageSwitcher current={locale} label={labels.language} tone="light" />
          </div>
          {signedIn ? (
            <form action={signOut} className="mt-4">
              <button type="submit" className="btn-outline-light w-full">
                {labels.logout}
              </button>
            </form>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link href="/login" onClick={() => setOpen(false)} className="btn-outline-light">
                {labels.login}
              </Link>
              <Link href="/register" onClick={() => setOpen(false)} className="btn-primary">
                {labels.register}
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
