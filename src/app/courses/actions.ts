"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { UUID_RE } from "@/lib/uuid";

export async function enroll(formData: FormData): Promise<void> {
  const courseId = formData.get("courseId");
  if (typeof courseId !== "string" || !UUID_RE.test(courseId)) redirect("/courses");

  const profile = await getCurrentProfile();
  if (!profile) redirect(`/login?next=/courses/${courseId}`);
  if (profile.role !== "student") redirect(`/courses/${courseId}?status=error`);

  const supabase = await createClient();
  // RLS only allows a student to enroll themselves in a published course.
  const { error } = await supabase
    .from("enrollments")
    .insert({ student_id: profile.id, course_id: courseId });

  // 23505 = already enrolled, which is fine.
  const ok = !error || error.code === "23505";
  redirect(`/courses/${courseId}?status=${ok ? "enrolled" : "error"}`);
}
