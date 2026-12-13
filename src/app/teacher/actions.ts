"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/get-i18n";
import { UUID_RE } from "@/lib/uuid";
import type { FormState } from "@/lib/form-state";

const LEVELS = ["beginner", "intermediate", "advanced"] as const;
const LANGS = ["uz", "ru", "en"] as const;
const MAX_IMAGE = 2 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type Values = {
  title: string;
  description: string | null;
  category_id: string | null;
  level: (typeof LEVELS)[number];
  language: (typeof LANGS)[number];
};

function str(formData: FormData, name: string): string {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim() : "";
}

const fail = (message: string): FormState => ({ status: "error", message });

/** Validates the course form on the server. Returns the clean values and the optional image file. */
async function parseCourseForm(
  formData: FormData,
): Promise<{ ok: true; values: Values; file: File | null } | { ok: false; message: string }> {
  const { dict } = await getI18n();
  const e = dict.tcourse.errors;

  const title = str(formData, "title");
  const description = str(formData, "description").slice(0, 3000);
  const categoryId = str(formData, "categoryId");
  const level = str(formData, "level");
  const language = str(formData, "language");

  if (title.length < 3 || title.length > 160) return { ok: false, message: e.titleShort };
  if (!(LEVELS as readonly string[]).includes(level)) return { ok: false, message: e.generic };
  if (!(LANGS as readonly string[]).includes(language)) return { ok: false, message: e.generic };
  if (categoryId && !UUID_RE.test(categoryId)) return { ok: false, message: e.generic };

  const raw = formData.get("thumbnail");
  let file: File | null = null;
  if (raw instanceof File && raw.size > 0) {
    if (!(raw.type in IMAGE_TYPES)) return { ok: false, message: e.imageInvalid };
    if (raw.size > MAX_IMAGE) return { ok: false, message: e.imageTooBig };
    file = raw;
  }

  return {
    ok: true,
    file,
    values: {
      title,
      description: description || null,
      category_id: categoryId || null,
      level: level as Values["level"],
      language: language as Values["language"],
    },
  };
}

async function uploadThumbnail(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  file: File,
): Promise<string | null> {
  const path = `${userId}/${crypto.randomUUID()}.${IMAGE_TYPES[file.type]}`;
  const { error } = await supabase.storage
    .from("course-thumbnails")
    .upload(path, file, { contentType: file.type });
  if (error) return null;
  return supabase.storage.from("course-thumbnails").getPublicUrl(path).data.publicUrl;
}

export async function createCourse(_prev: FormState, formData: FormData): Promise<FormState> {
  const { dict } = await getI18n();
  const profile = await requireRole(["teacher"]);

  const parsed = await parseCourseForm(formData);
  if (!parsed.ok) return fail(parsed.message);

  const supabase = await createClient();
  let thumbnailUrl: string | null = null;
  if (parsed.file) {
    thumbnailUrl = await uploadThumbnail(supabase, profile.id, parsed.file);
    if (!thumbnailUrl) return fail(dict.tcourse.errors.upload);
  }

  const { data, error } = await supabase
    .from("courses")
    .insert({ ...parsed.values, teacher_id: profile.id, thumbnail_url: thumbnailUrl, status: "draft" })
    .select("id")
    .single();

  if (error || !data) return fail(dict.tcourse.errors.generic);
  redirect(`/teacher/courses/${(data as { id: string }).id}`);
}

export async function updateCourse(_prev: FormState, formData: FormData): Promise<FormState> {
  const { dict } = await getI18n();
  const profile = await requireRole(["teacher"]);

  const courseId = str(formData, "courseId");
  if (!UUID_RE.test(courseId)) return fail(dict.tcourse.errors.generic);

  const parsed = await parseCourseForm(formData);
  if (!parsed.ok) return fail(parsed.message);

  const supabase = await createClient();
  const changes: Record<string, unknown> = { ...parsed.values };
  if (parsed.file) {
    const url = await uploadThumbnail(supabase, profile.id, parsed.file);
    if (!url) return fail(dict.tcourse.errors.upload);
    changes.thumbnail_url = url;
  }

  const { data, error } = await supabase
    .from("courses")
    .update(changes)
    .eq("id", courseId)
    .eq("teacher_id", profile.id)
    .select("id");

  if (error || !data || data.length === 0) return fail(dict.tcourse.errors.generic);
  return { status: "success", message: dict.tcourse.saved };
}

function courseIdFrom(formData: FormData): string {
  const id = str(formData, "courseId");
  if (!UUID_RE.test(id)) redirect("/teacher");
  return id;
}

export async function submitForReview(formData: FormData): Promise<void> {
  const profile = await requireRole(["teacher"]);
  const courseId = courseIdFrom(formData);
  const supabase = await createClient();

  const { count } = await supabase
    .from("lessons")
    .select("id", { count: "exact", head: true })
    .eq("course_id", courseId);
  if (!count) redirect(`/teacher/courses/${courseId}?status=need-lesson`);

  const { data, error } = await supabase
    .from("courses")
    .update({ status: "pending", rejection_reason: null })
    .eq("id", courseId)
    .eq("teacher_id", profile.id)
    .in("status", ["draft", "rejected"])
    .select("id");

  const ok = !error && data && data.length > 0;
  redirect(`/teacher/courses/${courseId}?status=${ok ? "submitted" : "error"}`);
}

export async function deleteCourse(formData: FormData): Promise<void> {
  const profile = await requireRole(["teacher"]);
  const courseId = courseIdFrom(formData);
  const supabase = await createClient();

  const { error } = await supabase.from("courses").delete().eq("id", courseId).eq("teacher_id", profile.id);
  redirect(error ? `/teacher/courses/${courseId}?status=error` : "/teacher");
}

export async function addLesson(formData: FormData): Promise<void> {
  await requireRole(["teacher"]);
  const courseId = courseIdFrom(formData);

  const title = str(formData, "title");
  const videoUrl = str(formData, "videoUrl");
  const minutes = Number(str(formData, "minutes") || "0");

  let validUrl = false;
  try {
    validUrl = new URL(videoUrl).protocol === "https:";
  } catch {
    validUrl = false;
  }
  const valid =
    title.length >= 1 && title.length <= 160 && validUrl && Number.isFinite(minutes) && minutes >= 0 && minutes <= 1000;
  if (!valid) redirect(`/teacher/courses/${courseId}?status=lesson-error`);

  const supabase = await createClient();
  const { count } = await supabase
    .from("lessons")
    .select("id", { count: "exact", head: true })
    .eq("course_id", courseId);

  // RLS makes sure only the owner of the course can add lessons to it.
  const { error } = await supabase.from("lessons").insert({
    course_id: courseId,
    title,
    video_url: videoUrl,
    duration_seconds: Math.round(minutes * 60),
    position: count ?? 0,
  });

  redirect(`/teacher/courses/${courseId}?status=${error ? "lesson-error" : "lesson-added"}`);
}

export async function deleteLesson(formData: FormData): Promise<void> {
  await requireRole(["teacher"]);
  const courseId = courseIdFrom(formData);
  const lessonId = str(formData, "lessonId");
  if (!UUID_RE.test(lessonId)) redirect(`/teacher/courses/${courseId}`);

  const supabase = await createClient();
  const { error } = await supabase.from("lessons").delete().eq("id", lessonId).eq("course_id", courseId);
  redirect(`/teacher/courses/${courseId}?status=${error ? "lesson-error" : "lesson-deleted"}`);
}
