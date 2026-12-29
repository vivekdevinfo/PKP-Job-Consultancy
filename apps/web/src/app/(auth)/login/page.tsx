import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="bg-surface px-4 py-12 sm:py-16"><LoginForm /></div>
  );
}
