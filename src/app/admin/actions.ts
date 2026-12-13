"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { UUID_RE } from "@/lib/uuid";

const ROLES = ["student", "teacher", "admin"] as const;

function str(formData: FormData, name: string): string {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim() : "";
}

export async function updateUserRole(formData: FormData): Promise<void> {
  // Permission check on the server: only administrators can reach this code.
  const admin = await requireRole(["admin"]);

  const userId = str(formData, "userId");
  const role = str(formData, "role");

  const valid =
    UUID_RE.test(userId) &&
    (ROLES as readonly string[]).includes(role) &&
    userId !== admin.id; // an admin can't change their own role by accident

  if (!valid) redirect("/admin?status=error");

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);

  redirect(error ? "/admin?status=error" : "/admin?status=updated");
}

export async function reviewCourse(formData: FormData): Promise<void> {
  await requireRole(["admin"]);

  const courseId = str(formData, "courseId");
  const decision = str(formData, "decision");
  const reason = str(formData, "reason").slice(0, 500);

  if (!UUID_RE.test(courseId) || (decision !== "approve" && decision !== "reject")) {
    redirect("/admin/courses?status=error");
  }

  const changes =
    decision === "approve"
      ? { status: "published", rejection_reason: null }
      : { status: "rejected", rejection_reason: reason || null };

  const supabase = await createClient();
  const { data, error } = await supabase.from("courses").update(changes).eq("id", courseId).select("id");

  redirect(`/admin/courses?status=${error || !data || data.length === 0 ? "error" : "ok"}`);
}

export async function deleteCourseAsAdmin(formData: FormData): Promise<void> {
  await requireRole(["admin"]);

  const courseId = str(formData, "courseId");
  if (!UUID_RE.test(courseId)) redirect("/admin/courses?status=error");

  const supabase = await createClient();
  const { error } = await supabase.from("courses").delete().eq("id", courseId);
  redirect(`/admin/courses?status=${error ? "error" : "ok"}`);
}

export async function createCategory(formData: FormData): Promise<void> {
  await requireRole(["admin"]);

  const slug = str(formData, "slug").toLowerCase();
  const nameUz = str(formData, "nameUz");
  const nameRu = str(formData, "nameRu");
  const nameEn = str(formData, "nameEn");

  const valid =
    /^[a-z0-9-]{2,40}$/.test(slug) &&
    [nameUz, nameRu, nameEn].every((n) => n.length >= 2 && n.length <= 60);
  if (!valid) redirect("/admin/categories?status=error");

  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .insert({ slug, name_uz: nameUz, name_ru: nameRu, name_en: nameEn });

  redirect(`/admin/categories?status=${error ? "error" : "ok"}`);
}

export async function deleteCategory(formData: FormData): Promise<void> {
  await requireRole(["admin"]);

  const id = str(formData, "categoryId");
  if (!UUID_RE.test(id)) redirect("/admin/categories?status=error");

  const supabase = await createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  redirect(`/admin/categories?status=${error ? "error" : "ok"}`);
}
