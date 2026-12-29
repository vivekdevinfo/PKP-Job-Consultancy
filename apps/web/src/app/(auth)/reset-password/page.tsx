import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "./ResetPasswordForm";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default function ResetPasswordPage() {
  return (
    <div className="bg-surface px-4 py-12 sm:py-16">
      <Suspense fallback={<div className="mx-auto h-80 max-w-md rounded-2xl bg-white" />}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
