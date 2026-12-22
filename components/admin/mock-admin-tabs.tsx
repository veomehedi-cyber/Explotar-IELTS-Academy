"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS: [string, string][] = [
  ["/admin/mock-test", "Overview"],
  ["/mock-test", "✏️ Edit in portal"],
  ["/admin/mock-test/results", "Results"],
  ["/admin/practice_sets", "Practice sets & questions"],
  ["/admin/portal_mock_tests", "Mock tests"],
  ["/admin/mock-test/import", "Upload test"],
  ["/admin/portal_tags", "Sources & categories"],
  ["/admin/mock-test/settings", "Portal settings"],
  ["/admin/students", "Students & access"],
  ["/admin/plans", "Plans"],
  ["/admin/branches", "Branches"],
];

/** Sub-navigation for everything that controls the Mock Test portal. */
export function MockAdminTabs() {
  const path = usePathname();
  const on = (href: string) => (href === "/admin/mock-test" ? path === href : path === href || path.startsWith(`${href}/`));
  return (
    <div className="mb-6 rounded-2xl bg-gradient-to-r from-indigo-950 to-violet-900 p-2 text-white">
      <p className="px-3 pb-1.5 pt-1 text-xs font-bold uppercase tracking-[.16em] text-white/60">Mock Test portal · admin control</p>
      <nav aria-label="Mock Test portal" className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
        {TABS.map(([href, label]) => (
          <Link key={href} href={href} aria-current={on(href) ? "page" : undefined}
            className={`inline-flex min-h-tap shrink-0 items-center rounded-xl px-3.5 text-sm font-semibold transition ${on(href) ? "bg-white text-indigo-950" : "text-white/80 hover:bg-white/10 hover:text-white"}`}>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
