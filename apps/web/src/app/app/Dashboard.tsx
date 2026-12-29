"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError, type Me } from "@/lib/api";

const roleLabels: Record<string, string> = {
  CANDIDATE: "Job seeker",
  EMPLOYER: "Employer",
  RECRUITER: "PKP recruiter",
  CONSULTANT: "Career consultant",
  ADMIN: "Administrator",
  SUPER_ADMIN: "Super administrator",
};

const nextSteps: Record<string, { title: string; body: string }[]> = {
  CANDIDATE: [
    { title: "Complete your profile", body: "Profile, experience, education and skills (sprint 2)." },
    { title: "Upload your resume", body: "PDF or DOCX, scanned for safety before use (sprint 2)." },
    { title: "Search and apply", body: "Verified jobs with application tracking (sprint 4)." },
  ],
  EMPLOYER: [
    { title: "Add your company", body: "Company profile and verification documents (sprint 3)." },
    { title: "Post a job", body: "Reviewed by PKP before it goes live (sprint 3)." },
    { title: "Review applicants", body: "Move candidates through your pipeline (sprint 4)." },
  ],
};

export function Dashboard() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    api<Me>("/me")
      .then(setMe)
      .catch((e) => {
        if (e instanceof ApiError && e.problem.status === 401) router.replace("/login");
      });
  }, [router]);

  async function signOut() {
    await api("/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/");
    router.refresh();
  }

  if (!me) {
    return <div className="mx-auto max-w-[1200px] px-4 py-16 text-slate-500" role="status">Loading your dashboard…</div>;
  }

  const primary = me.roles[0] ?? "CANDIDATE";
  return (
    <div className="bg-surface">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-brand">{roleLabels[primary] ?? primary}</p>
            <h1 className="mt-1 text-[32px] font-bold">Welcome, {me.fullName.split(" ")[0]}</h1>
            <p className="mt-1 text-slate-600">{me.email}</p>
          </div>
          <button onClick={signOut} className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold hover:bg-slate-50">Sign out</button>
        </div>
        <h2 className="mt-10 text-xl font-bold">Your next steps</h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {(nextSteps[primary] ?? []).map((s) => (
            <li key={s.title} className="rounded-(--radius-card) border border-slate-200 bg-white p-5">
              <h3 className="font-bold">{s.title}</h3>
              <p className="mt-1 text-[15px] text-slate-600">{s.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-slate-600">
          Need help? See <Link href="/legal/grievance" className="text-royal-700 underline">Grievance and Support</Link>.
        </p>
      </div>
    </div>
  );
}
