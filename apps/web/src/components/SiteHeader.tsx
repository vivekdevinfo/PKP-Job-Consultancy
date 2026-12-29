"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

const nav = [
  { href: "/jobs", label: "Find Jobs" },
  { href: "/services", label: "Services" },
  { href: "/#employers", label: "For Employers" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-white focus:p-2">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="PKP Career Connect home"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="text-[15px] font-medium text-slate-700 hover:text-royal-700">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login" className="rounded-lg px-4 py-2 text-[15px] font-semibold text-navy-900 hover:bg-surface">Sign in</Link>
          <Link href="/register" className="rounded-lg bg-royal-700 px-4 py-2 text-[15px] font-semibold text-white hover:bg-royal-800">Register</Link>
        </div>
        <button type="button" className="rounded-lg p-2 md:hidden" aria-expanded={open} aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <Icon name={open ? "close" : "menu"} className="h-6 w-6" />
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-slate-200 bg-white px-4 pb-4 md:hidden">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block py-3 text-base font-medium text-slate-700">
              {n.label}
            </Link>
          ))}
          <div className="mt-2 grid grid-cols-2 gap-3">
            <Link href="/login" className="rounded-lg border border-slate-300 py-2.5 text-center font-semibold">Sign in</Link>
            <Link href="/register" className="rounded-lg bg-royal-700 py-2.5 text-center font-semibold text-white">Register</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
