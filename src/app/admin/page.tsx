import Link from "next/link";
import { requireRole, type Role } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/get-i18n";
import { createClient } from "@/lib/supabase/server";
import type { PlatformStats } from "@/lib/data";
import { DashboardShell } from "@/components/DashboardShell";
import { updateUserRole } from "./actions";

type UserRow = { id: string; full_name: string; role: Role; created_at: string };

type Props = { searchParams: Promise<{ status?: string }> };

export default async function AdminDashboard({ searchParams }: Props) {
  const profile = await requireRole(["admin"]);
  const { locale, dict } = await getI18n();
  const t = dict.dashboard.admin;
  const params = await searchParams;

  const supabase = await createClient();
  const [statsRes, usersRes] = await Promise.all([
    supabase.rpc("platform_stats"),
    supabase
      .from("profiles")
      .select("id, full_name, role, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const stats = statsRes.error ? null : (statsRes.data as PlatformStats | null);
  const users = (usersRes.data ?? []) as UserRow[];
  const fmt = new Intl.NumberFormat(locale === "uz" ? "uz-UZ" : locale);
  const dateFmt = new Intl.DateTimeFormat(locale === "uz" ? "uz-UZ" : locale, { dateStyle: "medium" });

  const cards = stats
    ? [
        { label: dict.stats.courses, value: stats.courses },
        { label: dict.stats.students, value: stats.students },
        { label: dict.stats.teachers, value: stats.teachers },
        { label: dict.stats.lessons, value: stats.lessons },
      ]
    : [];

  return (
    <DashboardShell profile={profile} title={t.title}>
      <nav className="mb-8 flex flex-wrap gap-3">
        <Link href="/admin/courses" className="btn-primary">{dict.adm.coursesTitle}</Link>
        <Link href="/admin/categories" className="btn border border-navy-200 bg-white text-navy-800 hover:bg-navy-50">
          {dict.adm.categoriesTitle}
        </Link>
      </nav>
      {params.status === "updated" && (
        <p role="status" className="mb-6 rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
          {t.updated}
        </p>
      )}
      {params.status === "error" && (
        <p role="alert" className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {t.updateFailed}
        </p>
      )}

      {cards.length > 0 && (
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {cards.map((card) => (
            <div key={card.label} className="rounded-xl bg-white p-5 ring-1 ring-navy-100">
              <dd className="text-3xl font-extrabold">{fmt.format(card.value)}</dd>
              <dt className="mt-1 text-sm text-navy-600">{card.label}</dt>
            </div>
          ))}
        </dl>
      )}

      <h2 className="mt-10 text-xl font-extrabold">{t.usersTitle}</h2>
      {users.length === 0 ? (
        <p className="mt-4 text-navy-600">{t.empty}</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl bg-white ring-1 ring-navy-100">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="border-b border-navy-100 text-navy-600">
              <tr>
                <th className="px-5 py-3 font-semibold">{t.name}</th>
                <th className="px-5 py-3 font-semibold">{t.joined}</th>
                <th className="px-5 py-3 font-semibold">{t.role}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-5 py-3 font-semibold">
                    {user.full_name || "—"} {user.id === profile.id && <span className="text-navy-500">{t.you}</span>}
                  </td>
                  <td className="px-5 py-3 text-navy-600">{dateFmt.format(new Date(user.created_at))}</td>
                  <td className="px-5 py-3">
                    {user.id === profile.id ? (
                      dict.dashboard.roles[user.role]
                    ) : (
                      <form action={updateUserRole} className="flex items-center gap-2">
                        <input type="hidden" name="userId" value={user.id} />
                        <select
                          name="role"
                          defaultValue={user.role}
                          aria-label={t.role}
                          className="rounded-lg border border-navy-200 bg-white px-3 py-1.5"
                        >
                          <option value="student">{dict.dashboard.roles.student}</option>
                          <option value="teacher">{dict.dashboard.roles.teacher}</option>
                          <option value="admin">{dict.dashboard.roles.admin}</option>
                        </select>
                        <button type="submit" className="rounded-lg bg-navy-900 px-3 py-1.5 font-semibold text-white hover:bg-navy-700">
                          {t.save}
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
