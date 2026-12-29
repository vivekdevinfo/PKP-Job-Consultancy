import Link from "next/link";
import { legalPages, services, site } from "@/lib/site";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="bg-navy-900 text-slate-300">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div>
          <Logo inverted />
          <p className="mt-4 text-sm">{site.tagline}</p>
          <p className="mt-4 text-xs text-slate-400">
            PKP does not charge job seekers for job placement and does not guarantee employment.
            Paid career services are optional and separate from employer-funded placement.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Services</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {services.map((s) => (
              <li key={s.slug}><Link href={`/services#${s.slug}`} className="hover:text-white">{s.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Legal</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {Object.entries(legalPages).map(([slug, title]) => (
              <li key={slug}><Link href={`/legal/${slug}`} className="hover:text-white">{title}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Contact</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>Email: {site.email}</li>
            <li>Phone: {site.phone}</li>
            <li>WhatsApp: {site.whatsapp}</li>
            <li>{site.address}</li>
          </ul>
          <ul className="mt-4 flex gap-4 text-sm">
            {site.social.map((s) => (
              <li key={s.label}><a href={s.href} className="hover:text-white">{s.label}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-800">
        <p className="mx-auto max-w-[1200px] px-4 py-5 text-xs text-slate-400 sm:px-6">
          {site.legalName} · GSTIN {site.gstin}
        </p>
      </div>
    </footer>
  );
}
