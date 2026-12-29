import type { Metadata } from "next";
import { Suspense } from "react";
import { JobsSearch } from "./JobsSearch";

export const metadata: Metadata = {
  title: "Find Jobs",
  description: "Search verified job openings across India on PKP Career Connect.",
};

export default function JobsPage() {
  return (
    <div className="bg-surface">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
        <h1 className="text-[32px] font-bold">Find jobs</h1>
        <Suspense fallback={<div className="mt-6 h-16 rounded-2xl bg-white" />}>
          <JobsSearch />
        </Suspense>
      </div>
    </div>
  );
}
