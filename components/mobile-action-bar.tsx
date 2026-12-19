"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Home, UserRound, Wrench } from "lucide-react";
import { useSignedIn } from "@/lib/hooks/use-signed-in";

/** Pages that have their own bottom bar or need the full screen. */
function hiddenOn(path: string) {
  return (
    path.startsWith("/dashboard") ||
    path.startsWith("/mock-test") ||
    path.startsWith("/teacher") ||
    path.startsWith("/admin") ||
    /^\/mock-test\/[^/]+/.test(path) ||
    path === "/login" || path === "/register" || path === "/forgot-password" || path === "/reset-password"
  );
}

/** Bottom tab bar on phones: Home, Courses, Tools, Profile. Course pages swap it for their Enroll bar (see globals.css). */
export function MobileActionBar() {
  const path = usePathname();
  const signedIn = useSignedIn();
  if (hiddenOn(path)) return null;

  const tabs = [
    { href: "/", label: "Home", Icon: Home, active: path === "/" },
    { href: "/courses", label: "Courses", Icon: BookOpen, active: path.startsWith("/courses") || path.startsWith("/offline-batch") || path.startsWith("/online") },
    { href: "/tools", label: "Tools", Icon: Wrench, active: path.startsWith("/tools") },
    { href: signedIn ? "/dashboard" : "/login", label: "Profile", Icon: UserRound, active: false },
  ];
  return (
    <div className="mobile-action-bar lg:hidden">
      {/* Spacer so the bar never covers the end of the page. */}
      <div aria-hidden className="h-[calc(64px+env(safe-area-inset-bottom))]" />
      <nav
        aria-label="Main tabs"
        className="hide-on-keyboard fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-safe-b shadow-[0_-6px_20px_rgba(15,23,42,.08)] backdrop-blur"
      >
        <div className="mx-auto grid h-16 max-w-xl grid-cols-4 px-2 py-1">
          {tabs.map(({ href, label, Icon, active }) => (
            <Link
              key={label}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl text-[12px] font-semibold leading-tight transition active:bg-slate-100 ${active ? "text-primary" : "text-slate-600"}`}
            >
              <span className={`flex h-7 w-12 items-center justify-center rounded-full ${active ? "bg-rose-50" : ""}`}>
                <Icon size={20} aria-hidden strokeWidth={active ? 2.4 : 2} />
              </span>
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
