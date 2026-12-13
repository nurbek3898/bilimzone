"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { getDictionary, getI18n } from "@/lib/i18n/get-i18n";
import { isLocale } from "@/lib/i18n/config";
import { setLocale } from "@/lib/i18n/actions";
import type { FormState } from "@/lib/form-state";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const { dict } = await getI18n();
  const profile = await getCurrentProfile();
  if (!profile) return { status: "error", message: dict.auth.errors.sessionExpired };

  const fullName = String(formData.get("fullName") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim().slice(0, 500);
  const language = formData.get("language");

  if (fullName.length < 2) return { status: "error", message: dict.auth.errors.nameShort };
  if (!isLocale(language)) return { status: "error", message: dict.profile.saveFailed };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, bio: bio || null, preferred_locale: language })
    .eq("id", profile.id);

  const next = getDictionary(language);
  if (error) return { status: "error", message: next.profile.saveFailed };

  await setLocale(language);
  revalidatePath("/", "layout");
  return { status: "success", message: next.profile.saved };
}
