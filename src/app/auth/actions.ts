"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getI18n } from "@/lib/i18n/get-i18n";
import { EMAIL_PATTERN, safeNext } from "@/lib/auth-utils";
import type { FormState } from "@/lib/form-state";

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

async function getOrigin(): Promise<string> {
  const h = await headers();
  return h.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

const error = (message: string): FormState => ({ status: "error", message });

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const { locale, dict } = await getI18n();
  const e = dict.auth.errors;
  if (!isSupabaseConfigured()) return error(dict.errors.dbNotConfigured);

  const fullName = text(formData, "fullName").trim();
  const email = text(formData, "email").trim().toLowerCase();
  const password = text(formData, "password");
  // SECURITY: only "student" or "teacher" is accepted here. "admin" can never be chosen at sign-up.
  const role = text(formData, "role") === "teacher" ? "teacher" : "student";

  if (fullName.length < 2) return error(e.nameShort);
  if (!EMAIL_PATTERN.test(email)) return error(e.emailInvalid);
  if (password.length < 8) return error(e.passwordShort);

  const supabase = await createClient();
  const origin = await getOrigin();

  const { data, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, role, locale },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (signUpError) {
    if (signUpError.code === "user_already_exists" || signUpError.code === "email_exists") {
      return error(e.emailTaken);
    }
    if (signUpError.status === 429 || signUpError.code === "over_email_send_rate_limit") {
      return error(e.rateLimit);
    }
    return error(e.generic);
  }

  // Supabase returns a user with no identities when the email is already registered.
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    return error(e.emailTaken);
  }

  // When email confirmation is turned off in Supabase, a session exists right away.
  if (data.session) redirect("/dashboard");

  return { status: "success", message: dict.auth.registerSuccess };
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const { dict } = await getI18n();
  const e = dict.auth.errors;
  if (!isSupabaseConfigured()) return error(dict.errors.dbNotConfigured);

  const email = text(formData, "email").trim().toLowerCase();
  const password = text(formData, "password");
  const next = safeNext(text(formData, "next"));

  if (!EMAIL_PATTERN.test(email)) return error(e.emailInvalid);
  if (password.length === 0) return error(e.invalidCredentials);

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

  if (signInError) {
    if (signInError.code === "email_not_confirmed") return error(e.emailNotConfirmed);
    if (signInError.status === 429) return error(e.rateLimit);
    return error(e.invalidCredentials);
  }

  redirect(next);
}

export async function signOut(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}

export async function requestPasswordReset(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { dict } = await getI18n();
  const e = dict.auth.errors;
  if (!isSupabaseConfigured()) return error(dict.errors.dbNotConfigured);

  const email = text(formData, "email").trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) return error(e.emailInvalid);

  const supabase = await createClient();
  const origin = await getOrigin();
  const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  if (resetError && (resetError.status === 429 || resetError.code === "over_email_send_rate_limit")) {
    return error(e.rateLimit);
  }

  // The same answer whether or not the email exists, so accounts can't be probed.
  return { status: "success", message: dict.auth.forgotSuccess };
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const { dict } = await getI18n();
  const e = dict.auth.errors;
  if (!isSupabaseConfigured()) return error(dict.errors.dbNotConfigured);

  const password = text(formData, "password");
  if (password.length < 8) return error(e.passwordShort);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return error(e.sessionExpired);

  const { error: updateError } = await supabase.auth.updateUser({ password });
  if (updateError) return error(e.generic);

  redirect("/dashboard");
}
