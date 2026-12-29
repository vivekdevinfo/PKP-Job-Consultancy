import type { Metadata } from "next";
import { Suspense } from "react";
import { VerifyEmail } from "./VerifyEmail";

export const metadata: Metadata = { title: "Verify your email", robots: { index: false } };

export default function VerifyEmailPage() {
  return (
    <div className="bg-surface px-4 py-12 sm:py-16">
      <Suspense fallback={<div className="mx-auto h-48 max-w-md rounded-2xl bg-white" />}>
        <VerifyEmail />
      </Suspense>
    </div>
  );
}
