"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ADMIN_GROUPS } from "@/lib/admin/entities";

function useActive() {
  const path = usePathname();
  return (href: string) => (href === "/admin" ? path === href : path === href || path.startsWith(`${href}/`));
}

function Links({ onPick }: { onPick?: () => void }) {
  const active = useActive();
  return (
    <div className="space-y-5">
      {ADMIN_GROUPS.map((g) => (
        <div key={g.title || "top"}>
          {g.title && <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-[.14em] text-white/40">{g.title}</p>}
          <ul className="space-y-0.5">
            {g.items.map((i) => (
              <li key={i.href}>
                <Link href={i.href} onClick={onPick} aria-current={active(i.href) ? "page" : undefined}
                  className={`flex min-h-[40px] items-center gap-2 rounded-lg px-3 text-sm font-medium transition ${active(i.href) ? "bg-white text-slate-900 shadow" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
                  <span className="flex-1">{i.label}</span>
                  {i.soon && <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300">Soon</span>}
                  {i.external && <ArrowUpRight size={14} className="opacity-60" aria-hidden />}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Desktop: grouped navy sidebar. Mobile: a menu button that opens the same list. */
export function AdminNav() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  const current = ADMIN_GROUPS.flatMap((g) => g.items).find((i) => (i.href === "/admin" ? path === i.href : path.startsWith(i.href)));
  return (
    <>
      <aside className="hidden lg:block">
        <nav aria-label="Admin" className="sticky top-[92px] max-h-[calc(100vh-108px)] overflow-y-auto rounded-2xl bg-[#0f1b3d] p-3 [scrollbar-width:thin]">
          <Links />
        </nav>
      </aside>
      <div className="lg:hidden">
        <button type="button" onClick={() => setOpen(true)} className="flex min-h-12 w-full items-center gap-3 rounded-xl bg-[#0f1b3d] px-4 font-semibold text-white">
          <Menu size={20} aria-hidden /> <span className="flex-1 text-left">{current?.label ?? "Admin menu"}</span>
          <span className="text-sm text-white/60">Menu</span>
        </button>
        {open && (
          <div className="fixed inset-0 z-[60] flex" role="dialog" aria-modal="true" aria-label="Admin menu">
            <button type="button" className="absolute inset-0 bg-black/50" aria-label="Close menu" onClick={() => setOpen(false)} />
            <nav className="relative h-full w-[min(20rem,85vw)] overflow-y-auto bg-[#0f1b3d] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-bold text-white">Admin panel</p>
                <button type="button" onClick={() => setOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10" aria-label="Close"><X size={20} /></button>
              </div>
              <Links onPick={() => setOpen(false)} />
            </nav>
          </div>
        )}
      </div>
    </>
  );
}
