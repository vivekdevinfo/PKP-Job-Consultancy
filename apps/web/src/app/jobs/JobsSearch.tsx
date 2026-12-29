"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/Icon";

/** Search results arrive in sprint 4 (GET /api/v1/jobs). Until then this is an honest empty state. */
export function JobsSearch() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const location = params.get("location") ?? "";
  return (
    <>
      <form action="/jobs" method="get" role="search" className="mt-6 flex flex-col gap-2 rounded-2xl bg-white p-2 ring-1 ring-slate-200 sm:flex-row">
        <label className="flex-1"><span className="sr-only">Job title, skill or company</span>
          <input name="q" defaultValue={q} placeholder="Job title, skill or company" className="w-full rounded-xl px-3 py-2.5 focus:outline-none" />
        </label>
        <label className="flex-1"><span className="sr-only">Location</span>
          <input name="location" defaultValue={location} placeholder="City or remote" className="w-full rounded-xl px-3 py-2.5 focus:outline-none" />
        </label>
        <button className="rounded-xl bg-royal-700 px-6 py-3 font-semibold text-white hover:bg-royal-800">Search</button>
      </form>
      <div className="mt-8 rounded-(--radius-card) border border-dashed border-slate-300 bg-white p-10 text-center">
        <Icon name="shield" className="mx-auto h-8 w-8 text-emerald-brand" />
        <p className="mt-3 font-semibold">No verified openings are published yet{q ? ` for “${q}”` : ""}.</p>
        <p className="mt-1 text-sm text-slate-600">Every job on PKP is reviewed before it goes live. Create a profile and we will tell you when matching jobs arrive.</p>
        <Link href="/register?role=CANDIDATE" className="mt-5 inline-block rounded-lg bg-royal-700 px-5 py-2.5 font-semibold text-white hover:bg-royal-800">Create a profile</Link>
      </div>
    </>
  );
}
