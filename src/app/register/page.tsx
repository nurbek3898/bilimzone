import { redirect } from "next/navigation";
import { getI18n } from "@/lib/i18n/get-i18n";
import { getCurrentProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthForm } from "@/components/auth/AuthForm";

type Props = { searchParams: Promise<{ role?: string }> };

export default async function RegisterPage({ searchParams }: Props) {
  const { dict } = await getI18n();
  const params = await searchParams;

  if (await getCurrentProfile()) redirect("/dashboard");

  return (
    <AuthCard title={dict.auth.registerTitle} subtitle={dict.auth.registerSubtitle}>
      {!isSupabaseConfigured() && (
        <p role="status" className="mb-5 rounded-lg bg-amber-100 px-4 py-3 text-sm font-medium text-amber-900">
          {dict.errors.dbNotConfigured}
        </p>
      )}
      <AuthForm
        kind="register"
        labels={dict.auth}
        defaultRole={params.role === "teacher" ? "teacher" : "student"}
      />
    </AuthCard>
  );
}
