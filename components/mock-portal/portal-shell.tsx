"use client";

import { PortalTextProvider, T } from "./portal-text";
import type { PortalTexts } from "@/lib/portal/texts";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  Bell, BookOpen, ChevronDown, ClipboardCheck, Home, LayoutGrid, LineChart, LogOut, Minus, Moon, Plus,
  Pencil, Shield, Sun, UserRound, Users,
} from "lucide-react";
import { setPortalEditMode } from "@/app/mock-test/edit-mode-actions";
import { markAllNotificationsRead, saveUiScale } from "@/app/mock-test/actions";
import { PORTAL_MAIN, STUDY_TOOLS } from "@/lib/portal/nav";

export type PortalNotification = { id: string; title: string; body: string | null; link: string | null; read_at: string | null; created_at: string };

type Props = {
  name: string;
  role: "student" | "teacher" | "admin";
  scale: number;
  unread: number;
  notifications: PortalNotification[];
  /** Sections the admin has switched on (key = path segment, e.g. "practice"). */
  enabled: Record<string, boolean>;
  notice?: string;
  /** Admins: whether Add / Edit controls are shown across the portal. */
  editMode?: boolean;
  /** Wording the admin changed (original text → new text). */
  texts?: PortalTexts;
  children: React.ReactNode;
};

const SKILL_BARS = ["bg-sky-500", "bg-emerald-500", "bg-orange-500", "bg-pink-500"];

/** Closes a popover when clicking outside it or pressing Escape. */
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open, close]);
  return ref;
}

const dayLabel = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  const key = (x: Date) => x.toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  if (key(d) === key(today)) return "Today";
  if (key(d) === key(new Date(today.getTime() - 864e5))) return "Yesterday";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" });
};

export function PortalShell({ name, role, scale: initialScale, unread, notifications, enabled, notice, editMode = false, texts = {}, children }: Props) {
  const [editPending, startEdit] = useTransition();
  // A full reload so every server-rendered section picks up the new mode at once.
  const toggleEdit = (on: boolean) => startEdit(async () => { await setPortalEditMode(on); window.location.reload(); });
  const open = (href: string) => {
    const key = href.split("/")[2];
    return !key || enabled[key] !== false;
  };
  const tools = STUDY_TOOLS.filter((t) => open(t.href));
  const pathname = usePathname();
  const [menu, setMenu] = useState<"" | "tools" | "bell" | "account">("");
  const close = () => setMenu("");
  const toolsRef = useDismiss(menu === "tools", close);
  const bellRef = useDismiss(menu === "bell", close);
  const accountRef = useDismiss(menu === "account", close);
  const [scale, setScale] = useState(initialScale);
  const [dark, setDark] = useState(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    try { setDark(localStorage.getItem("portal-dark") === "1"); } catch { /* storage blocked */ }
  }, []);
  useEffect(() => close(), [pathname]);

  const toggleDark = () => {
    setDark((d) => {
      try { localStorage.setItem("portal-dark", d ? "0" : "1"); } catch { /* storage blocked */ }
      return !d;
    });
  };
  const changeScale = (next: number) => {
    const v = Math.min(130, Math.max(80, next));
    setScale(v);
    startTransition(() => { void saveUiScale(v); });
  };

  const active = (href: string) => (href === "/mock-test" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
  const toolsActive = tools.some((t) => active(t.href));
  const link = (on: boolean) =>
    `pen-corner inline-flex min-h-tap items-center rounded-full px-3.5 text-sm font-semibold transition ${on ? "bg-white text-indigo-950" : "text-white/80 hover:bg-white/10 hover:text-white"}`;
  const pop = "absolute right-0 top-full z-50 mt-2 rounded-2xl border border-slate-200 bg-white p-2 text-slate-800 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

  let lastDay = "";

  return (
    <PortalTextProvider texts={texts} edit={role === "admin" && editMode}>
    <div className={dark ? "dark" : ""}>
      <div className="min-h-[70vh] bg-slate-100 pb-24 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 lg:pb-10">
        {/* Portal header */}
        <div className="sticky top-16 z-40 bg-gradient-to-r from-indigo-950 via-indigo-900 to-violet-900 text-white shadow-lg lg:top-[76px]">
          <div className="container-page flex min-h-[60px] items-center gap-2">
            <Link href="/mock-test" className="pen-corner mr-2 flex items-center gap-2 font-bold" aria-label="Portal dashboard">
              <span className="flex h-8 items-end gap-0.5" aria-hidden>
                {SKILL_BARS.map((c, i) => <span key={c} className={`w-1.5 rounded-sm ${c}`} style={{ height: `${14 + i * 4}px` }} />)}
              </span>
              <span className="hidden sm:inline"><T>IELTS Mock Test</T></span>
            </Link>

            <nav aria-label="Portal" className="hidden items-center gap-1 lg:flex">
              {PORTAL_MAIN.slice(0, 3).filter((l) => open(l.href)).map((l) => <Link key={l.href} href={l.href} className={link(active(l.href))}><T>{l.label}</T></Link>)}
              {tools.length > 0 && <div className="relative" ref={toolsRef}>
                <button type="button" className={link(toolsActive)} aria-expanded={menu === "tools"} onClick={() => setMenu(menu === "tools" ? "" : "tools")}>
                  <T>Study Tools</T> <ChevronDown size={15} className="ml-1" aria-hidden />
                </button>
                {menu === "tools" && (
                  <div className={`${pop} left-0 right-auto w-80`}>
                    {tools.map((t) => (
                      <Link key={t.href} href={t.href} className="block rounded-xl px-3 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                        <span className="block font-semibold"><T>{t.label}</T></span>
                        <span className="block text-sm text-slate-500 dark:text-slate-400"><T>{t.sub}</T></span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>}
              {open("/mock-test/progress") && <Link href="/mock-test/progress" className={link(active("/mock-test/progress"))}><T>My Progress</T></Link>}
            </nav>

            <div className="ml-auto flex items-center gap-1">
              {/* Screen size */}
              <div className="hidden items-center rounded-full bg-white/10 sm:flex" role="group" aria-label="Screen size">
                <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-40" onClick={() => changeScale(scale - 10)} disabled={scale <= 80} aria-label="Smaller"><Minus size={15} /></button>
                <button type="button" className="min-w-[3.25rem] text-xs font-bold" onClick={() => changeScale(100)} title="Reset to 100%">{scale}%</button>
                <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-40" onClick={() => changeScale(scale + 10)} disabled={scale >= 130} aria-label="Bigger"><Plus size={15} /></button>
              </div>

              <button type="button" onClick={toggleDark} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10" aria-label={dark ? "Light mode" : "Dark mode"}>
                {dark ? <Sun size={19} /> : <Moon size={19} />}
              </button>

              {/* Notifications */}
              <div className="relative" ref={bellRef}>
                <button type="button" onClick={() => setMenu(menu === "bell" ? "" : "bell")} aria-expanded={menu === "bell"}
                  className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
                  <Bell size={19} />
                  {unread > 0 && <span className="absolute right-1.5 top-1.5 min-w-[18px] rounded-full bg-rose-500 px-1 text-center text-[11px] font-bold leading-[18px]">{unread > 9 ? "9+" : unread}</span>}
                </button>
                {menu === "bell" && (
                  <div className={`${pop} w-[min(22rem,calc(100vw-2rem))]`}>
                    <div className="flex items-center justify-between px-2 py-1.5">
                      <p className="font-bold"><T>Notifications</T></p>
                      {unread > 0 && (
                        <form action={markAllNotificationsRead}><button className="text-sm font-semibold text-primary"><T>Mark all as read</T></button></form>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <p className="px-3 py-8 text-center text-sm text-slate-500"><T>No notifications yet.</T></p>
                    ) : (
                      <ul className="max-h-96 overflow-y-auto">
                        {notifications.map((n) => {
                          const day = dayLabel(n.created_at);
                          const head = day !== lastDay ? day : null;
                          lastDay = day;
                          return (
                            <li key={n.id}>
                              {head && <p className="px-3 pb-1 pt-3 text-xs font-bold uppercase tracking-wide text-slate-400">{head}</p>}
                              <Link href={n.link || "/mock-test/notifications"} className="flex gap-2 rounded-xl px-3 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                                {!n.read_at && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                                <span className="min-w-0">
                                  <span className="block text-sm font-semibold">{n.title}</span>
                                  {n.body && <span className="block truncate text-sm text-slate-500 dark:text-slate-400">{n.body}</span>}
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* Account */}
              <div className="relative" ref={accountRef}>
                <button type="button" onClick={() => setMenu(menu === "account" ? "" : "account")} aria-expanded={menu === "account"}
                  className="flex h-11 items-center gap-2 rounded-full pl-1 pr-2 hover:bg-white/10" aria-label="Account menu">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-500 font-bold">{name.charAt(0).toUpperCase()}</span>
                  <ChevronDown size={15} className="hidden sm:block" aria-hidden />
                </button>
                {menu === "account" && (
                  <div className={`${pop} w-64`}>
                    <p className="truncate px-3 pb-2 pt-1.5 font-bold">{name}</p>
                    <Link href="/dashboard/profile" className="flex min-h-tap items-center gap-2 rounded-xl px-3 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"><UserRound size={17} /> <T>Profile</T></Link>
                    {(role === "teacher" || role === "admin") && (
                      <Link href="/teacher" className="flex min-h-tap items-center gap-2 rounded-xl px-3 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"><Users size={17} /> <T>Teacher panel</T></Link>
                    )}
                    {role === "admin" && (
                      <Link href="/admin" className="flex min-h-tap items-center gap-2 rounded-xl px-3 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"><Shield size={17} /> Admin panel</Link>
                    )}
                    <div className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold sm:hidden">
                      <T>Screen size</T>
                      <span className="flex items-center gap-1">
                        <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800" onClick={() => changeScale(scale - 10)} aria-label="Smaller"><Minus size={15} /></button>
                        <span className="w-12 text-center">{scale}%</span>
                        <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800" onClick={() => changeScale(scale + 10)} aria-label="Bigger"><Plus size={15} /></button>
                      </span>
                    </div>
                    <form action="/auth/signout" method="post" className="mt-1 border-t border-slate-200 pt-1 dark:border-slate-700">
                      <button className="flex min-h-tap w-full items-center gap-2 rounded-xl px-3 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"><LogOut size={17} /> <T>Log out</T></button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {role === "admin" && (editMode ? (
          <div className="border-b border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-violet-50 text-indigo-950 dark:border-indigo-900 dark:from-indigo-950 dark:via-slate-900 dark:to-violet-950 dark:text-indigo-100">
            <div className="container-page flex flex-wrap items-center gap-x-3 gap-y-2 py-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white"><Pencil size={12} aria-hidden /> Edit mode</span>
              <span className="flex-1 sm:hidden" />
              <p className="hidden min-w-0 flex-1 text-sm sm:block">Click a pen to change that text. You also see upload controls and draft tests. Students don&apos;t see any of this.</p>
              <Link href="/admin/mock-test" className="inline-flex min-h-9 items-center rounded-full border border-indigo-300 bg-white px-3 text-sm font-semibold hover:border-indigo-500 dark:border-indigo-700 dark:bg-slate-900">Admin<span className="hidden sm:inline">&nbsp;panel</span></Link>
              <button type="button" disabled={editPending} onClick={() => toggleEdit(false)} className="inline-flex min-h-9 items-center rounded-full bg-indigo-950 px-3.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60 dark:bg-white dark:text-indigo-950"><span className="hidden sm:inline">See as student</span><span className="sm:hidden">Student view</span></button>
            </div>
          </div>
        ) : (
          <div className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="container-page flex items-center justify-end gap-2 py-1.5 text-sm text-slate-500">
              Viewing as a student.
              <button type="button" disabled={editPending} onClick={() => toggleEdit(true)} className="inline-flex min-h-8 items-center gap-1 rounded-full bg-indigo-600 px-3 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"><Pencil size={12} aria-hidden /> Turn on edit mode</button>
            </div>
          </div>
        ))}

        {notice && (
          <div className="border-b border-amber-200 bg-amber-50 text-amber-900">
            <p className="container-page py-2.5 text-sm font-medium">📢 <T>{notice}</T></p>
          </div>
        )}
        <div className="container-page py-6 sm:py-8" style={{ zoom: scale / 100 }}>{children}</div>

        {/* Mobile bottom bar */}
        <nav aria-label="Portal" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white/95 pb-safe-b backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
          {[
            { href: "/mock-test", label: "Home", Icon: Home },
            { href: "/mock-test/practice", label: "Practice", Icon: BookOpen },
            { href: "/mock-test/mock-tests", label: "Mock Tests", Icon: ClipboardCheck },
            { href: "/mock-test/tools", label: "Study Tools", Icon: LayoutGrid },
            { href: "/mock-test/progress", label: "Progress", Icon: LineChart },
          ].filter((x) => x.href === "/mock-test" || (x.href === "/mock-test/tools" ? tools.length > 0 : open(x.href))).map(({ href, label, Icon }) => {
            const on = href === "/mock-test/tools" ? toolsActive || active(href) : active(href);
            return (
              <Link key={href} href={href} aria-current={on ? "page" : undefined}
                className={`pen-corner flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${on ? "text-indigo-700 dark:text-indigo-300" : "text-slate-500 dark:text-slate-400"}`}>
                <Icon size={21} aria-hidden /> <T>{label}</T>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
    </PortalTextProvider>
  );
}
