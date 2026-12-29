"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Alert, AuthCard, Field, SubmitButton } from "@/components/Form";
import { api, ApiError } from "@/lib/api";

type Role = "CANDIDATE" | "EMPLOYER";

export function RegisterForm() {
  const params = useSearchParams();
  const [role, setRole] = useState<Role>(params.get("role") === "EMPLOYER" ? "EMPLOYER" : "CANDIDATE");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await api("/auth/register", {
        method: "POST",
        body: {
          role,
          fullName: f.get("fullName"),
          email: f.get("email"),
          phone: f.get("phone") || null,
          password: f.get("password"),
          acceptTerms: f.get("acceptTerms") === "on",
          acceptPrivacyNotice: f.get("acceptPrivacyNotice") === "on",
          marketingOptIn: f.get("marketingOptIn") === "on",
        },
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err : null);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <AuthCard title="Check your email">
        <Alert kind="success">We have sent a verification link to your email address. It expires in 48 hours.</Alert>
        <p className="mt-6 text-center text-sm"><Link href="/login" className="font-semibold text-royal-700 hover:underline">Go to sign in</Link></p>
      </AuthCard>
    );
  }

  const fieldError = (name: string) => error?.problem.errors?.[name];

  return (
    <AuthCard title="Create your account" subtitle="Free for job seekers. Employers can post jobs after verification.">
      <fieldset className="mb-5">
        <legend className="text-sm font-semibold">I am</legend>
        <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup">
          {([["CANDIDATE", "Looking for a job"], ["EMPLOYER", "Hiring talent"]] as const).map(([value, label]) => (
            <label key={value} className={`cursor-pointer rounded-lg border px-3 py-2.5 text-center text-sm font-semibold ${role === value ? "border-royal-700 bg-royal-50 text-royal-800" : "border-slate-300"}`}>
              <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && !error.problem.errors && <Alert kind="error">{error.message}</Alert>}
        <Field label="Full name" name="fullName" autoComplete="name" required error={fieldError("fullName")} />
        <Field label={role === "EMPLOYER" ? "Work email" : "Email"} name="email" type="email" autoComplete="email" required error={fieldError("email")} />
        <Field label="Mobile number (optional)" name="phone" type="tel" autoComplete="tel" error={fieldError("phone")} />
        <Field label="Password" name="password" type="password" autoComplete="new-password" required hint="At least 8 characters." error={fieldError("password")} />
        <div className="space-y-2 text-sm">
          <label className="flex gap-2">
            <input type="checkbox" name="acceptTerms" className="mt-1" required />
            <span>I agree to the <Link href="/legal/terms" className="text-royal-700 underline">Terms and Conditions</Link>.</span>
          </label>
          {fieldError("acceptTerms") && <p className="text-red-700">{fieldError("acceptTerms")}</p>}
          <label className="flex gap-2">
            <input type="checkbox" name="acceptPrivacyNotice" className="mt-1" required />
            <span>I have read the <Link href="/legal/privacy" className="text-royal-700 underline">Privacy Policy</Link> and agree to PKP processing my data to provide this service.</span>
          </label>
          {fieldError("acceptPrivacyNotice") && <p className="text-red-700">{fieldError("acceptPrivacyNotice")}</p>}
          <label className="flex gap-2">
            <input type="checkbox" name="marketingOptIn" className="mt-1" />
            <span>Send me career tips and updates (optional).</span>
          </label>
        </div>
        <SubmitButton busy={busy}>Create account</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        Already registered? <Link href="/login" className="font-semibold text-royal-700 hover:underline">Sign in</Link>
      </p>
    </AuthCard>
  );
}
