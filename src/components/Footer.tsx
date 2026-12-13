import Link from "next/link";
import { getI18n } from "@/lib/i18n/get-i18n";
import { Logo } from "./Logo";

export async function Footer() {
  const { dict } = await getI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy-950 text-white/70">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">{dict.footer.tagline}</p>
          <p className="mt-3 text-sm font-semibold text-white">{dict.slogan}</p>
        </div>

        <nav aria-label={dict.footer.platform}>
          <h2 className="text-sm font-bold text-white">{dict.footer.platform}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/#courses" className="hover:text-white">{dict.nav.courses}</Link></li>
            <li><Link href="/#categories" className="hover:text-white">{dict.nav.categories}</Link></li>
            <li><Link href="/#teachers" className="hover:text-white">{dict.nav.teachers}</Link></li>
          </ul>
        </nav>

        <nav aria-label={dict.footer.account}>
          <h2 className="text-sm font-bold text-white">{dict.footer.account}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/login" className="hover:text-white">{dict.nav.login}</Link></li>
            <li><Link href="/register" className="hover:text-white">{dict.nav.register}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-5 text-xs">
          © {year} BilimZone. {dict.footer.rights}
        </p>
      </div>
    </footer>
  );
}
