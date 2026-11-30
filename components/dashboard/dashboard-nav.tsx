"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardCheck, LayoutDashboard, LogOut, Shield, UserRound } from "lucide-react";

const LINKS = [
  { href: "/dashboard", label: "Overview", Icon: LayoutDashboard },
  { href: "/dashboard/courses", label: "My courses", Icon: BookOpen },
  { href: "/dashboard/mock-tests", label: "Mock tests", Icon: ClipboardCheck },
  { href: "/dashboard/profile", label: "Profile", Icon: UserRound },
];

export function DashboardNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  const item = "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition";

  return (
    <nav aria-label="Dashboard" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
      {LINKS.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(href) ? "page" : undefined}
          className={`${item} ${isActive(href) ? "bg-rose-50 text-primary" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
        >
          <Icon size={18} aria-hidden />
          {label}
        </Link>
      ))}
      {isAdmin && (
        <Link href="/admin" className={`${item} text-slate-600 hover:bg-slate-100 hover:text-slate-900`}>
          <Shield size={18} aria-hidden />
          Admin panel
        </Link>
      )}
      <form action="/auth/signout" method="post" className="lg:mt-4 lg:border-t lg:pt-4">
        <button type="submit" className={`${item} w-full text-slate-600 hover:bg-slate-100 hover:text-slate-900`}>
          <LogOut size={18} aria-hidden />
          Sign out
        </button>
      </form>
    </nav>
  );
}
