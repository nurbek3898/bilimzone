"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/profile/actions";
import { initialFormState } from "@/lib/form-state";
import { locales, localeLabels, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/uz";

type Props = {
  labels: Dictionary["profile"];
  submitting: string;
  initial: { email: string; fullName: string; bio: string; language: Locale };
};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-navy-200 bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20";

export function ProfileForm({ labels, submitting, initial }: Props) {
  const [state, formAction, pending] = useActionState(updateProfile, initialFormState);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <div>
        <label htmlFor="email" className="text-sm font-semibold">
          {labels.email}
        </label>
        <input id="email" value={initial.email} readOnly disabled className={`${inputClass} bg-navy-50 text-navy-500`} />
      </div>

      <div>
        <label htmlFor="fullName" className="text-sm font-semibold">
          {labels.fullName}
        </label>
        <input
          id="fullName"
          name="fullName"
          defaultValue={initial.fullName}
          required
          autoComplete="name"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="bio" className="text-sm font-semibold">
          {labels.bio}
        </label>
        <textarea id="bio" name="bio" rows={4} maxLength={500} defaultValue={initial.bio} className={inputClass} />
      </div>

      <div>
        <label htmlFor="language" className="text-sm font-semibold">
          {labels.language}
        </label>
        <select id="language" name="language" defaultValue={initial.language} className={inputClass}>
          {locales.map((code) => (
            <option key={code} value={code}>
              {localeLabels[code]}
            </option>
          ))}
        </select>
      </div>

      {state.status === "error" && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {state.message}
        </p>
      )}
      {state.status === "success" && (
        <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? submitting : labels.save}
      </button>
    </form>
  );
}
