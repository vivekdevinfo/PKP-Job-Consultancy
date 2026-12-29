"use client";

import Link from "next/link";
import { useState } from "react";
import { Alert, AuthCard, Field, SubmitButton } from "@/components/Form";
import { api, ApiError } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ message: string }>("/auth/forgot-password", {
        method: "POST",
        body: { email: new FormData(e.currentTarget).get("email") },
      });
      setMessage(res.message);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-surface px-4 py-12 sm:py-16">
      <AuthCard title="Reset your password" subtitle="Enter your account email and we will send you a reset link.">
        {message ? <Alert kind="success">{message}</Alert> : (
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {error && <Alert kind="error">{error}</Alert>}
            <Field label="Email" name="email" type="email" autoComplete="email" required />
            <SubmitButton busy={busy}>Send reset link</SubmitButton>
          </form>
        )}
        <p className="mt-6 text-center text-sm"><Link href="/login" className="font-semibold text-royal-700 hover:underline">Back to sign in</Link></p>
      </AuthCard>
    </div>
  );
}
