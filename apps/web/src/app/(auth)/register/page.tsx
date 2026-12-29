import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default function RegisterPage() {
  return (
    <div className="bg-surface px-4 py-12 sm:py-16">
      <Suspense fallback={<div className="mx-auto h-[640px] max-w-md rounded-2xl bg-white" />}>
        <RegisterForm />
      </Suspense>
    </div>
  );
}
