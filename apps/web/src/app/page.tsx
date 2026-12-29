import Link from "next/link";
import { Icon } from "@/components/Icon";
import { JobSearchBar } from "@/components/JobSearchBar";
import { ServiceCard } from "@/components/ServiceCard";
import { services, site } from "@/lib/site";

const seekerSteps = ["Register", "Build your profile", "Explore opportunities", "Prepare for interviews", "Connect with employers"];
const employerSteps = ["Register your company", "Submit hiring requirements", "Review candidates", "Schedule interviews", "Hire talent"];
const reasons = [
  { title: "Personalized career support", body: "Advice shaped around your experience, goals and stage of career." },
  { title: "Experienced recruitment professionals", body: "PKP recruiters screen roles and candidates before introductions." },
  { title: "Resume and interview assistance", body: "Practical help to present yourself well on paper and in person." },
  { title: "Dedicated hiring solutions", body: "Permanent, contract, bulk and campus hiring for employers." },
  { title: "Transparent service pricing", body: "Clear deliverables, turnaround times and refund terms, shown upfront." },
  { title: "Career development guidance", body: "Roadmaps for growth, transitions and returning after a break." },
];

function SectionHeading({ eyebrow, title, body }: { eyebrow: string; title: string; body?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-emerald-brand">{eyebrow}</p>
      <h2 className="mt-2 text-[26px] font-bold leading-tight sm:text-4xl">{title}</h2>
      {body && <p className="mt-3 text-slate-600">{body}</p>}
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      {/* 1. Hero */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(29,78,216,0.45),transparent_55%),radial-gradient(circle_at_10%_90%,rgba(4,120,87,0.35),transparent_50%)]" />
        <div className="relative mx-auto max-w-[1200px] px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-300">Connecting Talent with Opportunity.</p>
          <h1 className="mt-3 max-w-3xl text-[32px] font-extrabold leading-tight sm:text-5xl">
            Your Next Career Opportunity Starts Here.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-200">
            From finding the right job to preparing for interviews and building your professional future,
            PKP Career Connect supports every step of your career journey.
          </p>
          <div className="mt-8 max-w-3xl"><JobSearchBar /></div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/jobs" className="rounded-lg bg-white px-5 py-3 font-semibold text-navy-900 hover:bg-slate-100">Explore Jobs</Link>
            <Link href="/register?role=CANDIDATE" className="rounded-lg border border-white/40 px-5 py-3 font-semibold hover:bg-white/10">Build Resume</Link>
            <Link href="/register?role=EMPLOYER" className="rounded-lg bg-emerald-brand px-5 py-3 font-semibold hover:bg-emerald-brand-dark">Hire Talent</Link>
          </div>
        </div>
      </section>

      {/* 2. Services */}
      <section className="bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <SectionHeading eyebrow="Our services" title="Support for every step of your career" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => <ServiceCard key={s.slug} service={s} />)}
          </div>
        </div>
      </section>

      {/* 3. How PKP works */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <SectionHeading eyebrow="How PKP works" title="A clear path for job seekers and employers" />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[{ title: "For job seekers", steps: seekerSteps, cta: "/register?role=CANDIDATE", label: "Create your profile" },
              { title: "For employers", steps: employerSteps, cta: "/register?role=EMPLOYER", label: "Register your company" }].map((col) => (
              <div key={col.title} className="rounded-(--radius-card) border border-slate-200 p-6 sm:p-8">
                <h3 className="text-xl font-bold">{col.title}</h3>
                <ol className="mt-5 space-y-4">
                  {col.steps.map((step, i) => (
                    <li key={step} className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-royal-50 text-sm font-bold text-royal-700">{i + 1}</span>
                      <span className="font-medium">{step}</span>
                    </li>
                  ))}
                </ol>
                <Link href={col.cta} className="mt-6 inline-flex items-center gap-1 font-semibold text-royal-700">
                  {col.label} <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured jobs: only approved, active jobs. Until employers publish, show an honest empty state. */}
      <section className="bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <SectionHeading eyebrow="Featured jobs" title="Verified openings" />
          <div className="mx-auto mt-10 max-w-xl rounded-(--radius-card) border border-dashed border-slate-300 bg-white p-8 text-center">
            <Icon name="shield" className="mx-auto h-8 w-8 text-emerald-brand" />
            <p className="mt-3 font-semibold">Openings from verified employers will appear here.</p>
            <p className="mt-1 text-sm text-slate-600">Every job is reviewed by PKP before it is published.</p>
            <Link href="/register?role=CANDIDATE" className="mt-5 inline-block rounded-lg bg-royal-700 px-5 py-2.5 font-semibold text-white hover:bg-royal-800">
              Create a profile to get notified
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Why choose PKP */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <SectionHeading eyebrow="Why choose PKP" title="Career support built on trust" />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map((r) => (
              <li key={r.title} className="flex gap-3 rounded-(--radius-card) border border-slate-200 p-5">
                <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-emerald-brand" />
                <div>
                  <h3 className="font-bold">{r.title}</h3>
                  <p className="mt-1 text-[15px] text-slate-600">{r.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. Career services */}
      <section className="bg-royal-50 py-16 sm:py-20">
        <div className="mx-auto grid max-w-[1200px] items-center gap-8 px-4 sm:px-6 md:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-brand">Career services</p>
            <h2 className="mt-2 text-[26px] font-bold leading-tight sm:text-4xl">Stand out with a stronger resume and sharper interviews</h2>
            <p className="mt-3 text-slate-600">
              Resume writing, mock interviews and one-to-one counselling, with deliverables and prices shown before you book.
              These are optional paid services and do not guarantee a job offer.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Link href="/services#resume-building" className="rounded-lg bg-royal-700 px-5 py-3 font-semibold text-white hover:bg-royal-800">Resume services</Link>
            <Link href="/services#interview-preparation" className="rounded-lg border border-royal-700 px-5 py-3 font-semibold text-royal-700 hover:bg-white">Interview coaching</Link>
            <Link href="/services#career-counselling" className="rounded-lg border border-royal-700 px-5 py-3 font-semibold text-royal-700 hover:bg-white">Book counselling</Link>
          </div>
        </div>
      </section>

      {/* 7. Corporate hiring */}
      <section id="employers" className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="rounded-2xl bg-navy-900 p-8 text-white sm:p-12">
            <h2 className="text-[26px] font-bold leading-tight sm:text-4xl">Hiring? Tell us what you need.</h2>
            <p className="mt-3 max-w-2xl text-slate-200">
              Permanent and contract staffing, IT and non-IT recruitment, bulk and campus hiring. Share your requirements and a PKP
              recruitment specialist will follow up.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/register?role=EMPLOYER" className="rounded-lg bg-emerald-brand px-5 py-3 font-semibold hover:bg-emerald-brand-dark">Register your company</Link>
              <Link href="#contact" className="rounded-lg border border-white/40 px-5 py-3 font-semibold hover:bg-white/10">Request a consultation</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Testimonials: rendered only from genuine, consented, admin-approved entries. None exist yet. */}

      {/* 9. Career resources */}
      <section className="bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <SectionHeading eyebrow="Career resources" title="Guides, articles and webinars" body="Our first guides are being written. Register to hear when they are published." />
        </div>
      </section>

      {/* 10. Contact */}
      <section id="contact" className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-4 sm:px-6 md:grid-cols-2">
          <div>
            <h2 className="text-[26px] font-bold sm:text-4xl">Talk to PKP</h2>
            <p className="mt-3 text-slate-600">Questions about a service, a hiring requirement or a college partnership? Reach us here.</p>
            <dl className="mt-6 space-y-3 text-[15px]">
              <div><dt className="font-semibold">Email</dt><dd className="text-slate-600">{site.email}</dd></div>
              <div><dt className="font-semibold">Phone</dt><dd className="text-slate-600">{site.phone}</dd></div>
              <div><dt className="font-semibold">WhatsApp</dt><dd className="text-slate-600">{site.whatsapp}</dd></div>
              <div><dt className="font-semibold">Office</dt><dd className="text-slate-600">{site.address}</dd></div>
            </dl>
          </div>
          <div className="rounded-(--radius-card) border border-slate-200 bg-surface p-6 text-[15px] text-slate-600">
            The contact and consultation form arrives in sprint 5, with enquiries flowing into the PKP lead tracker.
          </div>
        </div>
      </section>
    </>
  );
}
