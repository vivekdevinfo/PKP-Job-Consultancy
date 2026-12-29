import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { legalPages, site } from "@/lib/site";

export function generateStaticParams() {
  return Object.keys(legalPages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: legalPages[slug] ?? "Legal" };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const title = legalPages[slug];
  if (!title) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-[32px] font-bold">{title}</h1>
      <div role="note" className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        Draft placeholder. This page must be written or reviewed by a qualified lawyer before PKP Career Connect launches.
      </div>
      {slug === "grievance" && (
        <dl className="mt-8 space-y-3">
          <div><dt className="font-semibold">Grievance officer</dt><dd className="text-slate-600">{site.grievanceOfficer}</dd></div>
          <div><dt className="font-semibold">Support email</dt><dd className="text-slate-600">{site.email}</dd></div>
          <div><dt className="font-semibold">Address</dt><dd className="text-slate-600">{site.address}</dd></div>
        </dl>
      )}
    </article>
  );
}
