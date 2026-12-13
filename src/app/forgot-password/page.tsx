import { getI18n } from "@/lib/i18n/get-i18n";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthForm } from "@/components/auth/AuthForm";

export default async function ForgotPasswordPage() {
  const { dict } = await getI18n();

  return (
    <AuthCard title={dict.auth.forgotTitle} subtitle={dict.auth.forgotSubtitle}>
      <AuthForm kind="forgot" labels={dict.auth} />
    </AuthCard>
  );
}
