"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_NAV } from "@/lib/admin/entities";

export function AdminNav() {
  const path = usePathname();
  const active = (href: string) => (href === "/admin" ? path === href : path === href || path.startsWith(`${href}/`));
  return (
    <nav aria-label="Admin" className="-mx-4 flex gap-1.5 overflow-x-auto border-b border-slate-200 px-4 pb-3 sm:mx-0 sm:flex-wrap sm:px-0">
      {ADMIN_NAV.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={active(href) ? "page" : undefined}
          className={`inline-flex min-h-tap shrink-0 items-center rounded-full px-4 text-sm font-semibold transition ${active(href) ? "bg-primary text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
