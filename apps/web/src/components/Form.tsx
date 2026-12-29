"use client";

import type { InputHTMLAttributes, ReactNode } from "react";

export function Field({ label, name, error, hint, ...props }:
  { label: string; name: string; error?: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const describedBy = [error ? `${name}-error` : null, hint ? `${name}-hint` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-semibold text-navy-900">{label}</label>
      <input id={name} name={name} aria-invalid={!!error} aria-describedby={describedBy}
        className={`mt-1.5 block w-full rounded-lg border px-3 py-2.5 text-base text-navy-900 focus:border-royal-700 focus:outline-none focus:ring-2 focus:ring-royal-700/30 ${error ? "border-red-700" : "border-slate-300"}`}
        {...props} />
      {hint && !error && <p id={`${name}-hint`} className="mt-1 text-sm text-slate-500">{hint}</p>}
      {error && <p id={`${name}-error`} className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}

export function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={busy} aria-busy={busy}
      className="w-full rounded-lg bg-royal-700 px-4 py-3 font-semibold text-white hover:bg-royal-800 disabled:cursor-not-allowed disabled:opacity-60">
      {busy ? "Please wait…" : children}
    </button>
  );
}

export function Alert({ kind, children }: { kind: "error" | "success" | "info"; children: ReactNode }) {
  const styles = {
    error: "border-red-200 bg-red-50 text-red-800",
    success: "border-emerald-200 bg-emerald-soft text-emerald-brand-dark",
    info: "border-blue-200 bg-royal-50 text-royal-800",
  }[kind];
  return (
    <div role={kind === "error" ? "alert" : "status"} className={`rounded-lg border px-4 py-3 text-sm ${styles}`}>
      {children}
    </div>
  );
}

export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold">{title}</h1>
      {subtitle && <p className="mt-2 text-[15px] text-slate-600">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}
