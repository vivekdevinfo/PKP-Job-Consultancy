"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Alert, AuthCard, Field, SubmitButton } from "@/components/Form";
import { api, ApiError } from "@/lib/api";

export function ResetPasswordForm() {
  const token = useSearchParams().get("token") ?? "";
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("password") !== f.get("confirm")) {
      setError(new ApiError({ status: 400, code: "MISMATCH", detail: "The two passwords do not match." }));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api("/auth/reset-password", { method: "POST", body: { token, password: f.get("password") } });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err : null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard title="Choose a new password">
      {done ? (
        <>
          <Alert kind="success">Password updated. You have been signed out on other devices.</Alert>
          <p className="mt-6 text-center text-sm"><Link href="/login" className="font-semibold text-royal-700 hover:underline">Sign in</Link></p>
        </>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {!token && <Alert kind="error">This link is incomplete. Please use the link from your email.</Alert>}
          {error && <Alert kind="error">{error.problem.errors?.password ?? error.message}</Alert>}
          <Field label="New password" name="password" type="password" autoComplete="new-password" required hint="At least 8 characters." />
          <Field label="Confirm new password" name="confirm" type="password" autoComplete="new-password" required />
          <SubmitButton busy={busy}>Update password</SubmitButton>
        </form>
      )}
    </AuthCard>
  );
}
