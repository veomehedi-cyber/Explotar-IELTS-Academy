"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, UserRound, Facebook, Instagram, Menu, MessageCircle, Phone, Search, X, Youtube, Mail, MapPin } from "lucide-react";
import { navigation, type NavItem } from "@/data/navigation";
import type { ContactInfo } from "@/lib/content/site-content";
import { BrandLogo } from "@/components/brand-logo";
import { useSignedIn } from "@/lib/hooks/use-signed-in";

const ICONS = { facebook: Facebook, instagram: Instagram, youtube: Youtube } as const;
/** The header shows icons only for Facebook, Instagram and YouTube (the rest are in the footer). */
const headerSocials = (c: ContactInfo) =>
  c.socials.flatMap((s) => {
    const Icon = (ICONS as Record<string, (typeof ICONS)[keyof typeof ICONS] | undefined>)[s.title.trim().toLowerCase()];
    return Icon ? [{ href: s.text, label: s.title, Icon }] : [];
  });
const intl = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return d.startsWith("880") ? `+${d}` : d.startsWith("0") ? `+88${d}` : `+${d}`;
};

const isActive = (path: string, href?: string) =>
  !!href && (href === "/" ? path === "/" : path === href.split("#")[0] || path.startsWith(`${href.split("#")[0]}/`));

type HeaderSite = { phone: string; phoneIntl: string; email: string; addressBn: string; whatsapp: string };
type HeaderSocial = ReturnType<typeof headerSocials>[number];

export function SiteHeader({ contact }: { contact: ContactInfo }) {
  const site: HeaderSite = { phone: contact.phone, phoneIntl: intl(contact.phone), email: contact.email, addressBn: contact.addressBn, whatsapp: contact.whatsapp };
  const socials = headerSocials(contact);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Close the drawer whenever the route changes.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <TopBar site={site} socials={socials} />
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 pt-safe-t backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <nav aria-label="Main" className="mx-auto flex h-16 w-[min(1440px,calc(100%-2rem))] items-center justify-between gap-4 lg:h-[76px] xl:gap-6">
          <Link href="/" className="flex shrink-0 items-center rounded-lg py-1" title="Explotar IELTS Academy – Home">
            <BrandLogo priority sizes="(min-width: 1024px) 156px, 140px" className="h-12 w-auto sm:h-[50px] lg:h-[54px]" />
          </Link>

          <DesktopNav pathname={pathname} />

          <div className="flex items-center xl:hidden">
          <Link href="/search" aria-label="Search the website" className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-800 hover:bg-slate-100">
            <Search size={23} aria-hidden />
          </Link>
          <button
            ref={menuButton}
            type="button"
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-800 hover:bg-slate-100 xl:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(true)}
          >
            <Menu size={26} aria-hidden />
          </button>
          </div>
        </nav>
      </header>
      <MobileDrawer
        site={site}
        open={open}
        pathname={pathname}
        onClose={() => {
          setOpen(false);
          menuButton.current?.focus();
        }}
      />
    </>
  );
}

/** Compact on phones (call + WhatsApp only); full contact line and socials from tablet up. */
function TopBar({ site, socials }: { site: HeaderSite; socials: HeaderSocial[] }) {
  return (
    <div className="bg-slate-950 text-white">
      <div className="mx-auto flex h-11 w-[min(1440px,calc(100%-2rem))] items-center justify-between gap-3 text-sm lg:h-9 lg:text-xs">
        <div className="flex min-w-0 items-center gap-x-5">
          <a href={`tel:${site.phoneIntl}`} className="inline-flex min-h-tap items-center gap-1.5 lg:min-h-0">
            <Phone size={14} aria-hidden /> {site.phone}
          </a>
          <a href={`mailto:${site.email}`} className="hidden min-h-tap items-center gap-1.5 md:inline-flex lg:min-h-0">
            <Mail size={14} aria-hidden /> {site.email}
          </a>
          <span className="hidden min-w-0 items-center gap-1.5 truncate font-bangla xl:inline-flex">
            <MapPin size={14} aria-hidden className="shrink-0" /> {site.addressBn}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <a
            href={`https://wa.me/${site.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            className="inline-flex h-11 min-w-tap items-center justify-center gap-1.5 rounded-full px-2 text-emerald-300 lg:h-8"
          >
            <MessageCircle size={17} aria-hidden /> <span className="hidden md:inline">WhatsApp</span>
          </a>
          {socials.map(({ href, label, Icon }) => (
            <a key={label} href={href} aria-label={label} target="_blank" rel="noreferrer" className="hidden h-11 w-11 items-center justify-center rounded-full hover:bg-white/10 md:inline-flex lg:h-8 lg:w-8">
              <Icon size={15} aria-hidden />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

// Desktop nav buttons: same height, soft hover, clear active state and a pressed feel.
const NAV_BTN =
  "relative flex h-10 items-center gap-1 whitespace-nowrap rounded-full px-2.5 2xl:px-3 text-[0.9rem] font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-950 active:scale-[.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";
const NAV_ACTIVE = "bg-rose-50 text-primary hover:bg-rose-50 hover:text-primary";

/** Desktop menu: dropdowns open on hover, click/tap and keyboard focus (not hover only). */
function DesktopNav({ pathname }: { pathname: string }) {
  const signedIn = useSignedIn();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setOpenMenu(null), [pathname]);
  useEffect(() => {
    if (!openMenu) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpenMenu(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenMenu(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openMenu]);

  // When a top-level link matches, don't also highlight a dropdown that happens to contain it.
  const topActive = navigation.some((i) => i.href && isActive(pathname, i.href));

  return (
    <div ref={ref} className="hidden min-w-0 flex-1 items-center gap-0.5 xl:flex">
      {navigation.map((item) =>
        item.items ? (
          <div key={item.label} className="group relative" onMouseLeave={() => setOpenMenu((m) => (m === item.label ? null : m))}>
            <button
              type="button"
              aria-expanded={openMenu === item.label}
              onClick={() => setOpenMenu((m) => (m === item.label ? null : item.label))}
              className={`${NAV_BTN} ${(!topActive && item.items.some((s) => isActive(pathname, s.href))) || openMenu === item.label ? NAV_ACTIVE : ""}`}
            >
              {item.label}
              <ChevronDown size={14} aria-hidden className={`opacity-60 transition duration-200 group-hover:rotate-180 ${openMenu === item.label ? "rotate-180" : ""}`} />
            </button>
            <div
              className={`absolute left-0 top-full z-10 min-w-60 pt-2 transition duration-150 ${
                openMenu === item.label ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100"
              }`}
            >
              <div className="rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(15,23,42,.25)]">
                {item.items.map((sub) => (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    aria-current={isActive(pathname, sub.href) ? "page" : undefined}
                    className="flex min-h-[42px] items-center rounded-xl px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-rose-50 hover:text-primary aria-[current=page]:bg-rose-50 aria-[current=page]:text-primary"
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <Link
            key={item.label}
            href={item.href!}
            aria-current={isActive(pathname, item.href) ? "page" : undefined}
            className={`${NAV_BTN} ${item.href === "/" ? "hidden" : ""} ${isActive(pathname, item.href) ? NAV_ACTIVE : ""}`}
          >
            {item.label}
          </Link>
        )
      )}
      <span className="flex-1" aria-hidden />
      <span className="mx-1 h-6 w-px bg-slate-200" aria-hidden />
      <Link href="/search" aria-label="Search the website" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 active:scale-95">
        <Search size={18} aria-hidden />
      </Link>
      <Link href={signedIn ? "/dashboard" : "/login"}
        className="ml-1 inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-800 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white active:scale-[.97]">
        <UserRound size={16} aria-hidden /> {signedIn ? "Dashboard" : "Login"}
      </Link>
      <Link href="/admission"
        className="ml-1.5 inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-primary to-rose-600 px-5 text-sm font-semibold text-white shadow-[0_6px_16px_-6px_rgba(220,20,60,.7)] transition hover:brightness-110 active:scale-[.97]">
        Admission <ArrowRight size={15} aria-hidden />
      </Link>
    </div>
  );
}

/** Full-height slide-in menu for phones and tablets. */
function MobileDrawer({ site, open, pathname, onClose }: { site: HeaderSite; open: boolean; pathname: string; onClose: () => void }) {
  const signedIn = useSignedIn();
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  // Start with the section that contains the current page expanded.
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (open) setExpanded(navigation.find((n) => n.items?.some((s) => isActive(pathname, s.href)))?.label ?? null);
  }, [open, pathname]);

  // Scroll lock + Escape + focus handling while open.
  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    },
    [onClose]
  );
  useEffect(() => {
    if (!open) return;
    document.body.classList.add("scroll-locked");
    document.addEventListener("keydown", onKey);
    const t = setTimeout(() => closeBtn.current?.focus(), 50);
    return () => {
      document.body.classList.remove("scroll-locked");
      document.removeEventListener("keydown", onKey);
      clearTimeout(t);
    };
  }, [open, onKey]);

  return (
    <div className={`fixed inset-0 z-[70] xl:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-slate-950/50 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <div
        id="mobile-menu"
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`absolute inset-y-0 right-0 flex w-[min(88vw,380px)] flex-col bg-white shadow-2xl transition-[transform,visibility] duration-300 ease-out ${
          open ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 pl-5 pr-3 pt-safe-t">
          <span className="font-bold text-slate-900">Menu</span>
          <button
            ref={closeBtn}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100"
          >
            <X size={24} aria-hidden />
          </button>
        </div>

        <nav aria-label="Mobile" className="flex-1 overflow-y-auto overscroll-contain px-3 py-3" onClick={(e) => (e.target as HTMLElement).closest("a") && onClose()}>
          <ul className="space-y-1">
            {navigation.map((item) => (
              <li key={item.label}>{item.items ? <DrawerSection item={item} pathname={pathname} expanded={expanded === item.label} onToggle={() => setExpanded((e) => (e === item.label ? null : item.label))} /> : <DrawerLink href={item.href!} pathname={pathname} big>{item.label}</DrawerLink>}</li>
            ))}
          </ul>
        </nav>

        <div className="shrink-0 space-y-3 border-t border-slate-100 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <div className="grid grid-cols-2 gap-3" onClick={(e) => (e.target as HTMLElement).closest("a") && onClose()}>
            <Link href={signedIn ? "/dashboard" : "/login"} className="inline-flex min-h-12 items-center justify-center rounded-full border border-slate-300 font-semibold">
              {signedIn ? "Dashboard" : "Login"}
            </Link>
            <Link href="/admission" className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary font-semibold text-white">
              Admission
            </Link>
          </div>
          <div className="flex items-center justify-center gap-2 text-sm text-slate-600">
            <a href={`tel:${site.phoneIntl}`} className="inline-flex min-h-tap items-center gap-1.5 px-2 font-semibold"><Phone size={16} aria-hidden /> {site.phone}</a>
            <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex min-h-tap items-center gap-1.5 px-2 font-semibold text-emerald-700"><MessageCircle size={16} aria-hidden /> WhatsApp</a>
          </div>
        </div>
      </div>
    </div>
  );
}

function DrawerSection({ item, pathname, expanded, onToggle }: { item: NavItem; pathname: string; expanded: boolean; onToggle: () => void }) {
  const id = `drawer-${item.label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={onToggle}
        className="flex min-h-[52px] w-full items-center justify-between rounded-xl px-3 text-left text-base font-semibold text-slate-900 hover:bg-slate-50"
      >
        {item.label}
        <ChevronDown size={20} aria-hidden className={`text-slate-500 transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>
      <div id={id} hidden={!expanded} className="pb-2 pl-3">
        <ul className="border-l-2 border-rose-100 pl-2">
          {item.items!.map((s) => (
            <li key={s.href}><DrawerLink href={s.href} pathname={pathname}>{s.label}</DrawerLink></li>
          ))}
        </ul>
      </div>
    </>
  );
}

function DrawerLink({ href, pathname, big, children }: { href: string; pathname: string; big?: boolean; children: React.ReactNode }) {
  const active = isActive(pathname, href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-[48px] items-center rounded-xl px-3 ${big ? "min-h-[52px] text-base font-semibold text-slate-900" : "text-[15px] text-slate-700"} ${
        active ? "bg-rose-50 text-primary" : "hover:bg-slate-50"
      }`}
    >
      {children}
    </Link>
  );
}
