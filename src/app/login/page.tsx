import { redirect } from "next/navigation";
import { getI18n } from "@/lib/i18n/get-i18n";
import { getCurrentProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth-utils";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthForm } from "@/components/auth/AuthForm";

type Props = { searchParams: Promise<{ next?: string; error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { dict } = await getI18n();
  const params = await searchParams;

  if (await getCurrentProfile()) redirect("/dashboard");

  return (
    <AuthCard title={dict.auth.loginTitle} subtitle={dict.auth.loginSubtitle}>
      {!isSupabaseConfigured() && (
        <p role="status" className="mb-5 rounded-lg bg-amber-100 px-4 py-3 text-sm font-medium text-amber-900">
          {dict.errors.dbNotConfigured}
        </p>
      )}
      {params.error === "link" && (
        <p role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {dict.auth.errors.linkInvalid}
        </p>
      )}
      <AuthForm kind="login" labels={dict.auth} next={safeNext(params.next)} />
    </AuthCard>
  );
}
