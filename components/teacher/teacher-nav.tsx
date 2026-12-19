"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenCheck, CalendarClock, ClipboardList, FolderOpen, LayoutDashboard, MessageSquareText, SlidersHorizontal, Users, UsersRound } from "lucide-react";

export const TEACHER_LINKS = [
  { href: "/teacher", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/teacher/students", label: "Students", Icon: Users },
  { href: "/teacher/classes", label: "Classes", Icon: UsersRound },
  { href: "/teacher/review-requests", label: "Review Requests", Icon: MessageSquareText },
  { href: "/teacher/homework", label: "Homework", Icon: ClipboardList },
  { href: "/teacher/exam-schedules", label: "Mock Test schedules", Icon: CalendarClock },
  { href: "/teacher/speaking-sessions", label: "Speaking sessions", Icon: BookOpenCheck },
  { href: "/teacher/resources", label: "Resources", Icon: FolderOpen },
  { href: "/teacher/preferences", label: "My Preferences", Icon: SlidersHorizontal },
];

export function TeacherNav() {
  const pathname = usePathname();
  const on = (href: string) => (href === "/teacher" ? pathname === href : pathname.startsWith(href));
  return (
    <nav aria-label="Teacher panel" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {TEACHER_LINKS.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={on(href) ? "page" : undefined}
          className={`flex min-h-tap shrink-0 items-center gap-2.5 rounded-xl px-3.5 text-sm font-semibold transition ${on(href) ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"}`}>
          <Icon size={18} aria-hidden /> {label}
        </Link>
      ))}
    </nav>
  );
}
