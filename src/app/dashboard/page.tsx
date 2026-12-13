import { redirect } from "next/navigation";
import { dashboardPathFor, getCurrentProfile } from "@/lib/auth";

/** Sends each signed-in user to the dashboard of their own role. */
export default async function DashboardRedirect() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  redirect(dashboardPathFor(profile.role));
}
