"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardCheck, Home, LayoutDashboard, Library, LogOut, Shield, UserRound } from "lucide-react";

const LINKS = [
  { href: "/dashboard", label: "My dashboard", short: "Profile", Icon: LayoutDashboard },
  { href: "/dashboard/courses", label: "My courses", short: "Courses", Icon: BookOpen },
  { href: "/dashboard/mock-tests", label: "Mock tests", short: "Tests", Icon: ClipboardCheck },
  { href: "/dashboard/practice", label: "Practice library", short: "Practice", Icon: Library },
  { href: "/dashboard/profile", label: "Edit profile", short: "Edit", Icon: UserRound },
];

function useActive() {
  const pathname = usePathname();
  return (href: string) => (href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
}

/** Desktop: sidebar links. */
export function DashboardNav({ isAdmin }: { isAdmin: boolean }) {
  const isActive = useActive();
  const item = "flex min-h-tap items-center gap-2.5 rounded-xl px-3.5 text-sm font-semibold transition";
  return (
    <nav aria-label="Dashboard" className="hidden flex-col gap-1 lg:flex">
      {LINKS.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
          className={`${item} ${isActive(href) ? "bg-rose-50 text-primary" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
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
      <form action="/auth/signout" method="post" className="mt-4 border-t pt-4">
        <button type="submit" className={`${item} w-full text-slate-600 hover:bg-slate-100 hover:text-slate-900`}>
          <LogOut size={18} aria-hidden />
          Sign out
        </button>
      </form>
    </nav>
  );
}

/** Phone tab bar: Home is the website, Profile is this dashboard. */
const TABS = [
  { href: "/", short: "Home", Icon: Home, match: [] as string[] },
  { href: "/dashboard/courses", short: "Courses", Icon: BookOpen, match: ["/dashboard/courses"] },
  { href: "/dashboard/practice", short: "Practice", Icon: Library, match: ["/dashboard/practice", "/dashboard/mock-tests"] },
  { href: "/dashboard", short: "Profile", Icon: UserRound, match: ["/dashboard", "/dashboard/profile"] },
];

/** Phones and tablets: app-style tab bar fixed to the bottom of the screen. */
export function DashboardTabs() {
  const pathname = usePathname();
  return (
    <>
      <div aria-hidden className="h-[calc(64px+env(safe-area-inset-bottom))] lg:hidden" />
      <nav aria-label="Dashboard" className="hide-on-keyboard fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-safe-b backdrop-blur lg:hidden">
        <ul className="mx-auto grid h-16 max-w-xl grid-cols-4">
          {TABS.map(({ href, short, Icon, match }) => {
            const active = match.includes(pathname);
            return (
              <li key={href}>
                <Link href={href} aria-current={active ? "page" : undefined}
                  className={`flex h-full flex-col items-center justify-center gap-1 text-xs font-semibold ${active ? "text-primary" : "text-slate-600"}`}>
                  <span className={`flex h-7 w-12 items-center justify-center rounded-full ${active ? "bg-rose-100" : ""}`}>
                    <Icon size={20} aria-hidden />
                  </span>
                  {short}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

/** Small sign-out / admin buttons shown next to the name on phones. */
export function DashboardQuickActions({ isAdmin }: { isAdmin: boolean }) {
  return (
    <div className="flex items-center gap-1 lg:hidden">
      {isAdmin && (
        <Link href="/admin" aria-label="Admin panel" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100">
          <Shield size={20} aria-hidden />
        </Link>
      )}
      <form action="/auth/signout" method="post">
        <button type="submit" aria-label="Sign out" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100">
          <LogOut size={20} aria-hidden />
        </button>
      </form>
    </div>
  );
}
