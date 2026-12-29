import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { services } from "@/lib/site";

export const metadata: Metadata = {
  title: "Our Services",
  description: "Job placement, resume building, interview preparation, career counselling, corporate hiring and mentorship.",
};

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
      <h1 className="text-[32px] font-bold sm:text-5xl">Our services</h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        Job placement is free for job seekers. Career services are optional and paid, with deliverables, turnaround and refund
        terms shown before you book. No service guarantees a job offer.
      </p>
      <div className="mt-10 space-y-6">
        {services.map((s) => (
          <section key={s.slug} id={s.slug} className="scroll-mt-24 rounded-(--radius-card) border border-slate-200 p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-700">
                <Icon name={s.icon} className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-2xl font-bold">{s.name}</h2>
                <p className="mt-2 text-slate-600">{s.summary}</p>
                <p className="mt-3 text-sm text-slate-500">Packages and pricing: [to be confirmed by PKP]</p>
              </div>
            </div>
          </section>
        ))}
      </div>
      <p className="mt-10"><Link href="/#contact" className="font-semibold text-royal-700 hover:underline">Ask us about a service</Link></p>
    </div>
  );
}
