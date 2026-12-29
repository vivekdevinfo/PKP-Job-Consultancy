import { Icon } from "./Icon";

/** A plain GET form, so search works without JavaScript and results are shareable URLs. */
export function JobSearchBar({ defaultQ = "", defaultLocation = "" }: { defaultQ?: string; defaultLocation?: string }) {
  return (
    <form action="/jobs" method="get" role="search" aria-label="Search jobs"
      className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-slate-200 sm:flex-row sm:items-center">
      <label className="flex flex-1 items-center gap-2 rounded-xl px-3 py-2.5 focus-within:bg-surface">
        <Icon name="search" className="h-5 w-5 text-slate-500" />
        <span className="sr-only">Job title, skill or company</span>
        <input name="q" defaultValue={defaultQ} placeholder="Job title, skill or company"
          className="w-full bg-transparent text-base text-navy-900 placeholder:text-slate-500 focus:outline-none" />
      </label>
      <span className="hidden h-8 w-px bg-slate-200 sm:block" aria-hidden="true" />
      <label className="flex flex-1 items-center gap-2 rounded-xl px-3 py-2.5 focus-within:bg-surface">
        <Icon name="pin" className="h-5 w-5 text-slate-500" />
        <span className="sr-only">Location</span>
        <input name="location" defaultValue={defaultLocation} placeholder="City or remote"
          className="w-full bg-transparent text-base text-navy-900 placeholder:text-slate-500 focus:outline-none" />
      </label>
      <button type="submit" className="rounded-xl bg-royal-700 px-6 py-3 font-semibold text-white hover:bg-royal-800">
        Search jobs
      </button>
    </form>
  );
}
