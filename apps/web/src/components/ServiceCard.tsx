import Link from "next/link";
import type { Service } from "@/lib/site";
import { Icon } from "./Icon";

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Link href={`/services#${service.slug}`}
      className="group flex h-full flex-col rounded-(--radius-card) border border-slate-200 bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-royal-700/40 hover:shadow-md">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal-700">
        <Icon name={service.icon} className="h-6 w-6" />
      </span>
      <h3 className="mt-4 text-lg font-bold">{service.name}</h3>
      <p className="mt-2 flex-1 text-[15px] text-slate-600">{service.summary}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-royal-700">
        Learn more <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
