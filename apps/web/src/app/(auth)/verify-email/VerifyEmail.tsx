"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Alert, AuthCard } from "@/components/Form";
import { api, ApiError } from "@/lib/api";

export function VerifyEmail() {
  const token = useSearchParams().get("token") ?? "";
  const [state, setState] = useState<{ kind: "pending" | "ok" | "error"; text: string }>(() =>
    token
      ? { kind: "pending", text: "Verifying your email…" }
      : { kind: "error", text: "This link is incomplete. Please use the link from your email." });
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current || !token) return;
    sent.current = true;
    api<{ message: string }>("/auth/verify-email", { method: "POST", body: { token } })
      .then((r) => setState({ kind: "ok", text: r.message }))
      .catch((e) => setState({ kind: "error", text: e instanceof ApiError ? e.message : "Verification failed." }));
  }, [token]);

  return (
    <AuthCard title="Email verification">
      <Alert kind={state.kind === "ok" ? "success" : state.kind === "error" ? "error" : "info"}>{state.text}</Alert>
      <p className="mt-6 text-center text-sm"><Link href="/login" className="font-semibold text-royal-700 hover:underline">Go to sign in</Link></p>
    </AuthCard>
  );
}
