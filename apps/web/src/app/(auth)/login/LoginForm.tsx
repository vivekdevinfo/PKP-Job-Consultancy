"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, AuthCard, Field, SubmitButton } from "@/components/Form";
import { api, ApiError, type Me } from "@/lib/api";

export function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [email, setEmail] = useState("");
  const [resent, setResent] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await api<Me>("/auth/login", { method: "POST", body: { email: form.get("email"), password: form.get("password") } });
      router.push("/app");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err : null);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    await api("/auth/resend-verification", { method: "POST", body: { email } }).catch(() => undefined);
    setResent(true);
  }

  return (
    <AuthCard title="Sign in" subtitle="Welcome back to PKP Career Connect.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && (
          <Alert kind="error">
            {error.message}
            {error.problem.code === "EMAIL_NOT_VERIFIED" && !resent && (
              <> <button type="button" onClick={resend} className="font-semibold underline">Resend the link</button></>
            )}
          </Alert>
        )}
        {resent && <Alert kind="info">If your account is waiting for verification, a new link is on its way.</Alert>}
        <Field label="Email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required />
        <div className="text-right text-sm">
          <Link href="/forgot-password" className="font-semibold text-royal-700 hover:underline">Forgot password?</Link>
        </div>
        <SubmitButton busy={busy}>Sign in</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        New to PKP? <Link href="/register" className="font-semibold text-royal-700 hover:underline">Create an account</Link>
      </p>
    </AuthCard>
  );
}
