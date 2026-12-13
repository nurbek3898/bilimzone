"use client";

import { useActionState } from "react";
import { createCourse, updateCourse } from "@/app/teacher/actions";
import { initialFormState } from "@/lib/form-state";
import { locales, localeLabels } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/uz";

type Props = {
  mode: "create" | "edit";
  labels: Dictionary["tcourse"];
  submitting: string;
  categories: { id: string; label: string }[];
  levels: Record<"beginner" | "intermediate" | "advanced", string>;
  courseId?: string;
  initial?: {
    title: string;
    description: string;
    categoryId: string;
    level: string;
    language: string;
    thumbnailUrl: string | null;
  };
};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-navy-200 bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20";

export function CourseForm({ mode, labels, submitting, categories, levels, courseId, initial }: Props) {
  const [state, formAction, pending] = useActionState(
    mode === "create" ? createCourse : updateCourse,
    initialFormState,
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {courseId && <input type="hidden" name="courseId" value={courseId} />}

      <div>
        <label htmlFor="title" className="text-sm font-semibold">{labels.title}</label>
        <input id="title" name="title" required maxLength={160} defaultValue={initial?.title ?? ""} className={inputClass} />
      </div>

      <div>
        <label htmlFor="description" className="text-sm font-semibold">{labels.description}</label>
        <textarea id="description" name="description" rows={5} maxLength={3000} defaultValue={initial?.description ?? ""} className={inputClass} />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="categoryId" className="text-sm font-semibold">{labels.category}</label>
          <select id="categoryId" name="categoryId" defaultValue={initial?.categoryId ?? ""} className={inputClass}>
            <option value="">{labels.noCategory}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="level" className="text-sm font-semibold">{labels.level}</label>
          <select id="level" name="level" defaultValue={initial?.level ?? "beginner"} className={inputClass}>
            {(Object.keys(levels) as (keyof typeof levels)[]).map((key) => (
              <option key={key} value={key}>{levels[key]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="language" className="text-sm font-semibold">{labels.language}</label>
          <select id="language" name="language" defaultValue={initial?.language ?? "uz"} className={inputClass}>
            {locales.map((code) => (
              <option key={code} value={code}>{localeLabels[code]}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="thumbnail" className="text-sm font-semibold">{labels.thumbnail}</label>
        <input
          id="thumbnail"
          name="thumbnail"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="mt-1.5 block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-navy-900 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-white hover:file:bg-navy-700"
        />
        <p className="mt-1 text-xs text-navy-500">{labels.thumbnailHint}</p>
      </div>

      {state.status === "error" && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{state.message}</p>
      )}
      {state.status === "success" && (
        <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-800">{state.message}</p>
      )}

      <button type="submit" disabled={pending} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? submitting : mode === "create" ? labels.create : labels.save}
      </button>
    </form>
  );
}
