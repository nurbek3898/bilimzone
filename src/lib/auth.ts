import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export type Role = "student" | "teacher" | "admin";

export type Profile = {
  id: string;
  full_name: string;
  role: Role;
  preferred_locale: "uz" | "ru" | "en";
  bio: string | null;
  email: string;
};

export function dashboardPathFor(role: Role): string {
  if (role === "admin") return "/admin";
  if (role === "teacher") return "/teacher";
  return "/student";
}

/** Returns the signed-in user's profile, or null. The session is verified with Supabase (getUser). */
export async function getCurrentProfile(): Promise<Profile | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, role, preferred_locale, bio")
    .eq("id", user.id)
    .single();
  if (!data) return null;

  return { ...(data as Omit<Profile, "email">), email: user.email ?? "" };
}

/** Server-side permission check. Redirects to login, or to the user's own dashboard. */
export async function requireRole(roles: Role[]): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (!roles.includes(profile.role)) redirect(dashboardPathFor(profile.role));
  return profile;
}
