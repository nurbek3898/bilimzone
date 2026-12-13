import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { getI18n } from "@/lib/i18n/get-i18n";
import type { Profile } from "@/lib/auth";

type Props = {
  profile: Profile;
  title: string;
  children: React.ReactNode;
};

export async function DashboardShell({ profile, title, children }: Props) {
  const { dict } = await getI18n();

  return (
    <>
      <Navbar />
      <main className="min-h-[70vh] bg-navy-50">
        <div className="bg-navy-900 text-white">
          <div className="container-page py-10">
            <p className="text-sm font-semibold text-brand-300">{dict.dashboard.roles[profile.role]}</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{title}</h1>
            <p className="mt-2 text-white/75">
              {dict.dashboard.greeting}, {profile.full_name || profile.email}!
            </p>
          </div>
        </div>
        <div className="container-page py-10">{children}</div>
      </main>
      <Footer />
    </>
  );
}
