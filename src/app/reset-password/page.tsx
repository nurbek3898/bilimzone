import { redirect } from "next/navigation";
import { getI18n } from "@/lib/i18n/get-i18n";
import { getCurrentProfile } from "@/lib/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthForm } from "@/components/auth/AuthForm";

export default async function ResetPasswordPage() {
  const { dict } = await getI18n();

  // The reset link signs the user in first (see /auth/callback). Without a session there is nothing to reset.
  if (!(await getCurrentProfile())) redirect("/login?error=link");

  return (
    <AuthCard title={dict.auth.resetTitle} subtitle={dict.auth.resetSubtitle}>
      <AuthForm kind="reset" labels={dict.auth} />
    </AuthCard>
  );
}
