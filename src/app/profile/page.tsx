import { requireRole } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/get-i18n";
import { DashboardShell } from "@/components/DashboardShell";
import { ProfileForm } from "@/components/ProfileForm";

export default async function ProfilePage() {
  const profile = await requireRole(["student", "teacher", "admin"]);
  const { dict } = await getI18n();

  return (
    <DashboardShell profile={profile} title={dict.profile.title}>
      <div className="max-w-xl rounded-2xl bg-white p-7 ring-1 ring-navy-100 sm:p-9">
        <p className="mb-6 text-sm text-navy-600">{dict.profile.subtitle}</p>
        <ProfileForm
          labels={dict.profile}
          submitting={dict.auth.submitting}
          initial={{
            email: profile.email,
            fullName: profile.full_name,
            bio: profile.bio ?? "",
            language: profile.preferred_locale,
          }}
        />
      </div>
    </DashboardShell>
  );
}
