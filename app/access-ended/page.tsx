import Link from "next/link";
import { Lock, Phone } from "lucide-react";
import { getContactInfo, phoneIntl } from "@/lib/content/site-content";
import { getSessionUser } from "@/lib/auth/session";
import { accessLabel } from "@/lib/portal/access";

export const metadata = { title: "Access ended | Explotar IELTS Academy", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AccessEnded() {
  const [session, contact] = await Promise.all([getSessionUser(), getContactInfo()]);
  const p = session?.profile;
  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-soft sm:p-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-primary"><Lock size={26} aria-hidden /></span>
        <h1 className="mt-4 text-2xl font-bold">Your portal access has ended</h1>
        {p && <p className="mt-2 font-semibold text-slate-600">{accessLabel(p.status, p.access_expires_at)}</p>}
        <p className="mt-3 text-slate-600">Please contact the academy to renew your plan. Your results and progress are saved.</p>
        <p className="mt-2 font-bangla text-slate-600">পোর্টাল চালু করতে একাডেমির সাথে যোগাযোগ করুন।</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={`tel:${phoneIntl(contact.phone)}`} className="inline-flex min-h-tap items-center gap-2 rounded-full bg-primary px-6 font-semibold text-white"><Phone size={17} aria-hidden /> {contact.phone}</a>
          <Link href="/" className="inline-flex min-h-tap items-center rounded-full border border-slate-300 px-6 font-semibold">Home</Link>
        </div>
      </div>
    </div>
  );
}
