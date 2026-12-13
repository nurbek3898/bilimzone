import Link from "next/link";
import { getI18n } from "@/lib/i18n/get-i18n";
import { getCurrentProfile, dashboardPathFor } from "@/lib/auth";
import { signOut } from "@/app/auth/actions";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";

export async function Navbar() {
  const { locale, dict } = await getI18n();
  const profile = await getCurrentProfile();

  const links = [
    { href: "/", label: dict.nav.home },
    { href: "/#courses", label: dict.nav.courses },
    { href: "/#categories", label: dict.nav.categories },
    { href: "/#teachers", label: dict.nav.teachers },
  ];

  const user = profile
    ? {
        name: profile.full_name || profile.email,
        dashboardHref: dashboardPathFor(profile.role),
      }
    : null;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/95 backdrop-blur">
      <div className="container-page relative flex h-16 items-center justify-between gap-4">
        <Logo light />

        <nav aria-label={dict.nav.mainNav} className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-white/80 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher current={locale} label={dict.nav.language} tone="light" />
          {user ? (
            <>
              <Link
                href={user.dashboardHref}
                className="max-w-[10rem] truncate px-2 text-sm font-semibold text-white/90 hover:text-white"
              >
                {dict.nav.dashboard}
              </Link>
              <Link href="/profile" className="px-2 text-sm font-semibold text-white/90 hover:text-white">
                {dict.nav.profile}
              </Link>
              <form action={signOut}>
                <button type="submit" className="btn-outline-light !py-2">
                  {dict.nav.logout}
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="px-2 text-sm font-semibold text-white/90 hover:text-white">
                {dict.nav.login}
              </Link>
              <Link href="/register" className="btn-primary !py-2">
                {dict.nav.register}
              </Link>
            </>
          )}
        </div>

        <MobileMenu
          links={links}
          locale={locale}
          signedIn={user !== null}
          dashboardHref={user?.dashboardHref ?? "/dashboard"}
          labels={{
            open: dict.nav.openMenu,
            close: dict.nav.closeMenu,
            language: dict.nav.language,
            login: dict.nav.login,
            register: dict.nav.register,
            dashboard: dict.nav.dashboard,
            profile: dict.nav.profile,
            logout: dict.nav.logout,
          }}
        />
      </div>
    </header>
  );
}
