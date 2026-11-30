"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, MessageCircle, MessagesSquare, Phone } from "lucide-react";
import { site } from "@/lib/site";

/** Pages that have their own bottom bar or need the full screen. */
function hiddenOn(path: string) {
  return (
    path.startsWith("/dashboard") ||
    path.startsWith("/admin") ||
    /^\/mock-test\/[^/]+/.test(path) ||
    path === "/login" || path === "/register" || path === "/forgot-password" || path === "/reset-password"
  );
}

/**
 * Sticky Call / WhatsApp / Counseling / Admission bar on phones.
 * Course pages set data-own-bottom-bar on <body> (their Enroll bar replaces this one; see globals.css).
 */
export function MobileActionBar() {
  const path = usePathname();
  if (hiddenOn(path)) return null;

  const item = "flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 text-[12px] font-semibold leading-tight";
  return (
    <div className="mobile-action-bar lg:hidden">
      {/* Spacer so the bar never covers the end of the page. */}
      <div aria-hidden className="h-[calc(64px+env(safe-area-inset-bottom))]" />
      <nav
        aria-label="Quick actions"
        className="hide-on-keyboard fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-safe-b shadow-[0_-6px_20px_rgba(15,23,42,.08)] backdrop-blur"
      >
        <div className="mx-auto flex h-16 max-w-xl items-stretch gap-1 px-2 py-1">
          <a href={`tel:${site.phoneIntl}`} className={`${item} rounded-xl text-slate-700 active:bg-slate-100`}>
            <Phone size={20} aria-hidden /> Call
          </a>
          <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className={`${item} rounded-xl text-emerald-700 active:bg-emerald-50`}>
            <MessageCircle size={20} aria-hidden /> WhatsApp
          </a>
          <Link href="/#free-counseling" className={`${item} rounded-xl text-slate-700 active:bg-slate-100`}>
            <MessagesSquare size={20} aria-hidden /> Counseling
          </Link>
          <Link href="/admission" className={`${item} rounded-xl bg-primary text-white active:bg-rose-700`}>
            <GraduationCap size={20} aria-hidden /> Admission
          </Link>
        </div>
      </nav>
    </div>
  );
}
