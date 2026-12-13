"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn, signUp, requestPasswordReset, updatePassword } from "@/app/auth/actions";
import { initialFormState, type FormState } from "@/lib/form-state";
import type { Dictionary } from "@/lib/i18n/dictionaries/uz";

type Kind = "login" | "register" | "forgot" | "reset";

type Props = {
  kind: Kind;
  labels: Dictionary["auth"];
  next?: string;
  defaultRole?: "student" | "teacher";
};

const actions: Record<Kind, (prev: FormState, formData: FormData) => Promise<FormState>> = {
  login: signIn,
  register: signUp,
  forgot: requestPasswordReset,
  reset: updatePassword,
};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-navy-200 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-navy-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20";

function Field(props: {
  id: string;
  label: string;
  type?: string;
  autoComplete?: string;
  hint?: string;
  minLength?: number;
}) {
  return (
    <div>
      <label htmlFor={props.id} className="text-sm font-semibold">
        {props.label}
      </label>
      <input
        id={props.id}
        name={props.id}
        type={props.type ?? "text"}
        autoComplete={props.autoComplete}
        minLength={props.minLength}
        required
        className={inputClass}
      />
      {props.hint && <p className="mt-1 text-xs text-navy-500">{props.hint}</p>}
    </div>
  );
}

export function AuthForm({ kind, labels, next, defaultRole = "student" }: Props) {
  const [state, formAction, pending] = useActionState(actions[kind], initialFormState);

  const submitLabel = {
    login: labels.submitLogin,
    register: labels.submitRegister,
    forgot: labels.submitForgot,
    reset: labels.submitReset,
  }[kind];

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {kind === "register" && (
        <Field id="fullName" label={labels.fullName} autoComplete="name" />
      )}

      {kind !== "reset" && (
        <Field id="email" label={labels.email} type="email" autoComplete="email" />
      )}

      {kind !== "forgot" && (
        <Field
          id="password"
          label={kind === "reset" ? labels.newPassword : labels.password}
          type="password"
          autoComplete={kind === "login" ? "current-password" : "new-password"}
          minLength={kind === "login" ? undefined : 8}
          hint={kind === "login" ? undefined : labels.passwordHint}
        />
      )}

      {kind === "register" && (
        <fieldset>
          <legend className="text-sm font-semibold">{labels.role}</legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {(
              [
                ["student", labels.roleStudent],
                ["teacher", labels.roleTeacher],
              ] as const
            ).map(([value, label]) => (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-navy-200 px-4 py-3 text-sm font-medium has-[:checked]:border-brand-500 has-[:checked]:bg-brand-500/5"
              >
                <input
                  type="radio"
                  name="role"
                  value={value}
                  defaultChecked={value === defaultRole}
                  className="accent-brand-500"
                />
                {label}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-navy-500">{labels.roleHint}</p>
        </fieldset>
      )}

      {kind === "login" && <input type="hidden" name="next" value={next ?? "/dashboard"} />}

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

      <button
        type="submit"
        disabled={pending}
        className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? labels.submitting : submitLabel}
      </button>

      {kind === "login" && (
        <p className="text-center text-sm">
          <Link href="/forgot-password" className="font-semibold text-brand-600 hover:underline">
            {labels.forgotLink}
          </Link>
        </p>
      )}
      {kind === "login" && (
        <p className="text-center text-sm text-navy-600">
          {labels.noAccount}{" "}
          <Link href="/register" className="font-semibold text-brand-600 hover:underline">
            {labels.submitRegister}
          </Link>
        </p>
      )}
      {kind === "register" && (
        <p className="text-center text-sm text-navy-600">
          {labels.haveAccount}{" "}
          <Link href="/login" className="font-semibold text-brand-600 hover:underline">
            {labels.submitLogin}
          </Link>
        </p>
      )}
      {kind === "forgot" && (
        <p className="text-center text-sm">
          <Link href="/login" className="font-semibold text-brand-600 hover:underline">
            {labels.backToLogin}
          </Link>
        </p>
      )}
    </form>
  );
}
